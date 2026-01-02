
import React, { useState, useEffect, useRef } from 'react';
import type { AnalysisRecord, AnalysisResult, FactCheckAnalysisResult, TimelineEvent } from '../types';
import { ResultDisplay } from './ResultDisplay';
import { StandardResultDisplay } from './StandardResultDisplay';
import { Header } from './Header';
import { Footer } from './Footer';
import { Feedback } from './Feedback';
import { SparklesIcon } from './icons/SparklesIcon';
import { analyzeSectionInDepthStream, generateTimeline, generateGlobalPerspective } from '../services/geminiService';
import { StreamingResult } from './StreamingResult';
import { ChatBubbleLeftRightIcon } from './icons/ChatBubbleLeftRightIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { PhotoIcon } from './icons/PhotoIcon';
import { ClockIcon } from './icons/ClockIcon';
import { LanguageIcon } from './icons/LanguageIcon';

interface ReportViewProps {
    record: AnalysisRecord;
    onBack: () => void;
    onFeedback: (recordId: string, feedback: 'correct' | 'incorrect') => void;
    onDiscussInChat: (context: string) => void;
}

const escapeRegex = (str: string) => {
    if (!str) return '';
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const HighlightedText: React.FC<{
    text: string;
    indicators: string[];
    hoveredIndicator: string | null;
}> = ({ text, indicators, hoveredIndicator }) => {
    const validIndicators = indicators.filter(Boolean);

    if (!validIndicators || validIndicators.length === 0) {
        return <p className="text-gray-300 whitespace-pre-wrap">{text}</p>;
    }
    
    const regex = new RegExp(`(${validIndicators.map(escapeRegex).join('|')})`, 'gi');
    const parts = text.split(regex);

    return (
        <p className="text-gray-300 whitespace-pre-wrap leading-relaxed">
            {parts.map((part, index) => {
                if (!part) return null;
                const isIndicator = validIndicators.some(indicator => indicator.toLowerCase() === part.toLowerCase());
                if (isIndicator) {
                    const isHovered = hoveredIndicator && hoveredIndicator.toLowerCase() === part.toLowerCase();
                    return (
                        <mark 
                            key={index} 
                            className={`px-1 rounded-md transition-all duration-200 ${isHovered 
                                ? 'bg-yellow-400 text-black font-semibold' 
                                : 'bg-blue-500/20 text-blue-200'}`
                            }
                        >
                            {part}
                        </mark>
                    );
                }
                return <span key={index}>{part}</span>;
            })}
        </p>
    );
};

const getIndicatorsFromResult = (result: AnalysisResult): string[] => {
    if ('claims' in result) {
        return (result as FactCheckAnalysisResult).claims.map(c => c.claim);
    }
    return [];
};

interface InputDisplayProps {
    input: AnalysisRecord['input'],
    indicators: string[],
    hoveredIndicator: string | null,
    onTextSelect: (text: string, event: React.MouseEvent<HTMLDivElement>) => void,
    onClearSelection: () => void;
    isInteractive: boolean;
}

const InputDisplay: React.FC<InputDisplayProps> = ({ input, indicators, hoveredIndicator, onTextSelect, onClearSelection, isInteractive }) => {
    const { type, value, image, video } = input;
    
    const handleMouseUp = (event: React.MouseEvent<HTMLDivElement>) => {
        if (!isInteractive) return;
        const selection = window.getSelection();
        if (selection && !selection.isCollapsed && selection.toString().trim().length > 10) {
            const selectedText = selection.toString().trim();
            onTextSelect(selectedText, event);
        } else {
            onClearSelection();
        }
    };
    
    let content;
    switch(type) {
        case 'url':
            content = (
                <a href={value} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline break-all">
                    {value}
                </a>
            );
            break;
        case 'image':
            const hasImageData = image?.data && image.data.length > 0;
            const imageUrl = hasImageData ? `data:${image?.mimeType};base64,${image?.data}` : null;
            content = (
                <div className="space-y-4">
                    {imageUrl ? (
                        <img src={imageUrl} alt="Analiz edilen görsel" className="max-w-full max-h-96 object-contain rounded-lg mx-auto" />
                    ) : (
                        <div className="flex flex-col items-center justify-center p-6 bg-blue-900/10 rounded-lg border border-blue-500/20 border-dashed text-center">
                             <div className="p-2 bg-blue-500/20 rounded-full mb-2 text-blue-300 mx-auto w-fit">
                                <PhotoIcon />
                             </div>
                             <p className="text-sm font-semibold text-gray-300">Görsel Depolama Alanından Tasarruf Edildi</p>
                             <p className="text-xs text-gray-400 mt-1">
                                 Analiz raporunun kaybolmaması için görsel verisi otomatik olarak temizlendi.<br/>
                                 Aşağıda metin analizini inceleyebilirsiniz.
                             </p>
                        </div>
                    )}
                    <div onMouseUp={handleMouseUp} style={{ cursor: isInteractive ? 'text' : 'default' }}>
                        <HighlightedText text={value} indicators={indicators} hoveredIndicator={hoveredIndicator} />
                    </div>
                </div>
            );
            break;
        case 'video':
             const hasVideoData = video?.data && video.data.length > 0;
            const videoUrl = hasVideoData ? `data:${video?.mimeType};base64,${video?.data}` : null;
            content = (
                 <div className="space-y-4">
                    {videoUrl ? (
                         <video src={videoUrl} controls className="w-full rounded-lg mx-auto bg-black" />
                    ) : (
                        <div className="flex flex-col items-center justify-center p-6 bg-blue-900/10 rounded-lg border border-blue-500/20 border-dashed text-center">
                             <p className="text-sm font-semibold text-gray-300">Video Dosyası Arşivlenmedi</p>
                             <p className="text-xs text-gray-400 mt-1">
                                 Depolama kotasını aşmamak için video verisi temizlendi, ancak analiz sonuçları güvenle saklandı.
                             </p>
                        </div>
                    )}
                    <div>
                        <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Analiz Sorusu</h4>
                        <p className="text-gray-300 mt-1 italic">&ldquo;{value}&rdquo;</p>
                    </div>
                </div>
            );
            break;
        case 'text':
        default:
            content = (
                <div onMouseUp={handleMouseUp} style={{ cursor: isInteractive ? 'text' : 'default' }}>
                    <HighlightedText text={value} indicators={indicators} hoveredIndicator={hoveredIndicator} />
                </div>
            );
            break;
    }

    return (
        <div className="bg-gray-800/20 border border-white/10 rounded-xl p-4 md:p-6">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Orijinal Girdi</h3>
            <div className="text-base">{content}</div>
        </div>
    );
}

// --- NEW COMPONENTS FOR ADVANCED FEATURES ---

const TimelineView: React.FC<{ events: TimelineEvent[] }> = ({ events }) => (
    <div className="relative pl-8 space-y-8 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-white/10">
        {events.map((item, idx) => (
            <div key={idx} className="relative">
                <span className="absolute -left-[29px] top-1.5 w-3 h-3 rounded-full bg-blue-500 border-4 border-gray-900 shadow-lg"></span>
                <p className="text-sm font-bold text-blue-400 mb-1">{item.date}</p>
                <p className="text-gray-300">{item.event}</p>
            </div>
        ))}
    </div>
);

export const ReportView: React.FC<ReportViewProps> = ({ record, onBack, onFeedback, onDiscussInChat }) => {
    const [hoveredIndicator, setHoveredIndicator] = useState<string | null>(null);
    const [selectedText, setSelectedText] = useState<string | null>(null);
    const [popupPosition, setPopupPosition] = useState<{ top: number, left: number } | null>(null);
    
    // Deep Dive State
    const [isDeepDiveModalOpen, setIsDeepDiveModalOpen] = useState(false);
    const [deepDiveResult, setDeepDiveResult] = useState<string>('');
    const [isDeepDiveLoading, setIsDeepDiveLoading] = useState(false);

    // New Features State
    const [isTimelineLoading, setIsTimelineLoading] = useState(false);
    const [timelineData, setTimelineData] = useState<TimelineEvent[] | null>(null);
    
    const [isGlobalCheckLoading, setIsGlobalCheckLoading] = useState(false);
    const [globalCheckText, setGlobalCheckText] = useState<string | null>(null);

    const isFactCheckReport = record.input.analysisType === 'fact_check' && record.input.type !== 'video';
    const isDeepDiveEnabled = record.input.type !== 'video'; // Deep Dive tüm analiz türlerinde aktif (video hariç)
    const indicators = isFactCheckReport ? getIndicatorsFromResult(record.result) : [];
    const positioningParentRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = () => {
             if (selectedText && !isDeepDiveModalOpen) {
                 setSelectedText(null);
                 setPopupPosition(null);
             }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [selectedText, isDeepDiveModalOpen]);

    const handleTextSelect = (text: string, event: React.MouseEvent<HTMLDivElement>) => {
        if (!positioningParentRef.current) return;
        const parentRect = positioningParentRef.current.getBoundingClientRect();
        
        setSelectedText(text);
        setPopupPosition({
            top: event.clientY - parentRect.top + window.scrollY + 10,
            left: event.clientX - parentRect.left + window.scrollX,
        });
    };
    
    const handleClearSelection = () => {
        setSelectedText(null);
        setPopupPosition(null);
    }

    const handleDeepDive = async () => {
        if (!selectedText) return;
        setIsDeepDiveModalOpen(true);
        setIsDeepDiveLoading(true);
        setDeepDiveResult('');
        setPopupPosition(null);

        try {
            await analyzeSectionInDepthStream(
                record.input.value,
                selectedText,
                (chunk) => {
                    setDeepDiveResult(prev => prev + chunk);
                }
            );
        } catch (error) {
            setDeepDiveResult("Derinlemesine analiz sırasında bir hata oluştu.");
        } finally {
            setIsDeepDiveLoading(false);
        }
    };
    
    const handleGenerateTimeline = async () => {
        if (timelineData) return;
        setIsTimelineLoading(true);
        try {
            const data = await generateTimeline(record.input.value);
            setTimelineData(data);
        } catch (e) {
            console.error(e);
        } finally {
            setIsTimelineLoading(false);
        }
    };

    const handleGlobalCheck = async () => {
        if (globalCheckText) return;
        setIsGlobalCheckLoading(true);
        setGlobalCheckText('');
        try {
            await generateGlobalPerspective(record.input.value, (chunk) => setGlobalCheckText(prev => (prev || '') + chunk));
        } catch(e) { console.error(e); } 
        finally { setIsGlobalCheckLoading(false); }
    };

    const getAnalysisTitle = (type: AnalysisRecord['input']['analysisType'], inputType: AnalysisRecord['input']['type']) => {
        if (inputType === 'video') return "Video Analizi Raporu";
        switch (type) {
            case 'fact_check': return "Kanıt Odaklı Doğruluk Analizi Raporu";
            case 'bias': return "Taraflılık Analizi Raporu";
            case 'propaganda': return "Propaganda Tespiti Raporu";
            default: return "Analiz Raporu";
        }
    };

    const handleDiscussClick = () => {
        const context = `Değerlendirme: ${record.result.overall_assessment}. Özet: "${record.result.summary}"`;
        onDiscussInChat(context);
    }

    const handleDownload = () => {
        const title = getAnalysisTitle(record.input.analysisType, record.input.type);
        const date = new Date(record.timestamp).toLocaleString('tr-TR');
        let content = `# ${title}\n`;
        content += `**Tarih:** ${date}\n`;
        content += `**Genel Değerlendirme:** ${record.result.overall_assessment}\n\n`;
        content += `## Özet\n${record.result.summary}\n\n`;

        if ('claims' in record.result) {
            content += `## İddialar ve Kanıtlar\n`;
            record.result.claims.forEach((claim, idx) => {
                content += `### İddia ${idx + 1}: ${claim.status}\n`;
                content += `> "${claim.claim}"\n\n`;
                if (claim.evidence && claim.evidence.length > 0) {
                    content += `**Kanıtlar:**\n`;
                    claim.evidence.forEach(source => {
                        content += `- [${source.title || source.uri}](${source.uri})\n`;
                    });
                }
                content += `\n`;
            });
            if (record.result.visual_analysis) {
                 content += `## Görsel Analizi\n${record.result.visual_analysis}\n\n`;
            }
        }
        
        content += `\n---\n*Gerçeklik Kalkanı tarafından oluşturulmuştur.*`;

        const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `analiz-raporu-${record.id.substring(0, 8)}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
         <div className="flex flex-col min-h-screen text-gray-900 dark:text-gray-100 selection:bg-blue-500/20">
            <Header />
            <main className="flex-grow container mx-auto px-4 py-8 md:py-16">
                <div className="max-w-3xl mx-auto space-y-8">
                    {/* Header Section */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                        <div>
                            <button 
                                onClick={onBack}
                                className="text-sm font-semibold text-blue-400 hover:text-blue-300 transition-colors"
                            >
                                &larr; Yeni Analiz Yap
                            </button>
                            <h1 className="text-3xl font-bold text-gray-100 mt-2">{getAnalysisTitle(record.input.analysisType, record.input.type)}</h1>
                            <p className="text-sm text-gray-500 mt-1">
                                Oluşturulma Tarihi: {new Date(record.timestamp).toLocaleString('tr-TR')}
                            </p>
                        </div>
                        <button
                            onClick={handleDownload}
                            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm font-semibold text-gray-300 transition-colors"
                        >
                            <DownloadIcon />
                            Raporu İndir
                        </button>
                    </div>

                    {/* Advanced Tools Toolbar - SIMPLIFIED */}
                    <div className="grid grid-cols-2 gap-3">
                        <button 
                            onClick={handleGenerateTimeline}
                            className={`flex flex-col items-center justify-center p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all group ${timelineData ? 'border-blue-500/50 bg-blue-500/10' : ''}`}
                        >
                            <div className="text-blue-400 mb-2 group-hover:scale-110 transition-transform"><ClockIcon /></div>
                            <span className="text-xs font-semibold text-gray-300">Zaman Çizelgesi</span>
                        </button>
                        <button 
                            onClick={handleGlobalCheck}
                            className={`flex flex-col items-center justify-center p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all group ${globalCheckText ? 'border-green-500/50 bg-green-500/10' : ''}`}
                        >
                            <div className="text-green-400 mb-2 group-hover:scale-110 transition-transform"><LanguageIcon /></div>
                            <span className="text-xs font-semibold text-gray-300">Global Bakış</span>
                        </button>
                    </div>

                    {/* Dynamic Tool Content Sections */}
                    {isTimelineLoading && <StreamingResult text="Olay zaman çizelgesi çıkarılıyor..." />}
                    {timelineData && (
                        <div className="animate-fade-in p-6 bg-white/5 border border-white/10 rounded-xl">
                            <h3 className="text-lg font-bold text-gray-100 flex items-center gap-2 mb-6">
                                <ClockIcon /> Olay Zaman Çizelgesi
                            </h3>
                            <TimelineView events={timelineData} />
                        </div>
                    )}

                    {isGlobalCheckLoading && <StreamingResult text="Dünya basını taranıyor..." />}
                    {globalCheckText && (
                        <div className="animate-fade-in p-6 bg-green-900/10 border border-green-500/20 rounded-xl">
                            <h3 className="text-lg font-bold text-green-300 flex items-center gap-2 mb-4">
                                <LanguageIcon /> Global Basın Taraması
                            </h3>
                            <div className="text-gray-300 leading-relaxed space-y-2">
                                <StreamingResult text={globalCheckText} /> 
                            </div>
                        </div>
                    )}


                    {/* Original Input Display */}
                    <div className="relative" ref={positioningParentRef}>
                        <InputDisplay 
                            input={record.input} 
                            indicators={indicators}
                            hoveredIndicator={hoveredIndicator}
                            onTextSelect={handleTextSelect}
                            onClearSelection={handleClearSelection}
                            isInteractive={isDeepDiveEnabled}
                        />
                        {selectedText && popupPosition && isDeepDiveEnabled && (
                             <div 
                                className="absolute z-10 -translate-x-1/2 animate-fade-in-up"
                                style={{ top: popupPosition.top, left: popupPosition.left }}
                                onMouseDown={(e) => e.stopPropagation()}
                             >
                                <button onClick={handleDeepDive} className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg shadow-lg hover:bg-blue-700 transition-all">
                                    <SparklesIcon />
                                    Derinlemesine İncele
                                </button>
                             </div>
                        )}
                    </div>

                    {/* Result Display - Deep Dive için seçilebilir */}
                    <div 
                        className="bg-white/5 border border-white/10 rounded-xl p-6 md:p-8"
                        onMouseUp={isDeepDiveEnabled ? (e) => {
                            const selection = window.getSelection();
                            if (selection && !selection.isCollapsed && selection.toString().trim().length > 10) {
                                handleTextSelect(selection.toString().trim(), e as unknown as React.MouseEvent<HTMLDivElement>);
                            }
                        } : undefined}
                        style={{ cursor: isDeepDiveEnabled ? 'text' : 'default' }}
                    >
                        {isFactCheckReport ? (
                            <ResultDisplay result={record.result as FactCheckAnalysisResult} onHoverIndicator={setHoveredIndicator} />
                        ) : (
                            <StandardResultDisplay result={record.result} />
                        )}
                    </div>

                    {/* Feedback & Chat */}
                    <div className="flex flex-col sm:flex-row gap-4">
                        <Feedback record={record} onFeedback={onFeedback} />
                        <button onClick={handleDiscussClick} className="flex-1 text-center p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors">
                            <h3 className="font-semibold text-gray-200 flex items-center justify-center gap-2">
                                <ChatBubbleLeftRightIcon />
                                Asistanla Tartış
                            </h3>
                            <p className="text-sm text-gray-400 mt-1">Bu rapor hakkında daha fazla soru sorun.</p>
                        </button>
                    </div>

                </div>
            </main>
            <Footer />

            {/* DEEP DIVE MODAL */}
            {isDeepDiveModalOpen && (
                 <div 
                    className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
                    onClick={() => setIsDeepDiveModalOpen(false)}
                 >
                    <div 
                        className="bg-gray-900 border border-white/10 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="p-6 border-b border-white/10">
                            <h2 className="text-xl font-bold text-gray-100 flex items-center gap-2"><SparklesIcon /> Derinlemesine Analiz</h2>
                            <p className="text-sm text-gray-400 mt-2 italic bg-white/5 p-3 rounded-md">
                                &ldquo;{selectedText}&rdquo;
                            </p>
                        </div>
                        <div className="overflow-y-auto flex-grow">
                             {isDeepDiveLoading ? (
                                <StreamingResult text={deepDiveResult} />
                             ) : (
                                <div className="p-6 text-gray-300 leading-relaxed whitespace-pre-wrap">{deepDiveResult}</div>
                             )}
                        </div>
                        <div className="p-4 border-t border-white/10 text-right">
                             <button 
                                onClick={() => setIsDeepDiveModalOpen(false)} 
                                className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                Kapat
                            </button>
                        </div>
                    </div>
                 </div>
            )}
        </div>
    );
};
