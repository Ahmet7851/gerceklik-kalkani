import React, { useState, useCallback, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { HowItWorks } from './components/HowItWorks';
import { AnalysisForm } from './components/AnalysisForm';
import { Footer } from './components/Footer';
import { AnalysisHistory } from './components/AnalysisHistory';
import { ReportView } from './components/ReportView';
import { NotFound } from './components/NotFound';
import { StreamingResult } from './components/StreamingResult';
import { analyzeContentStream } from './services/geminiService';
import { useLocalStorage } from './hooks/useLocalStorage';
import { submitFeedback } from './services/feedbackService';
import { ChatbotFab } from './components/ChatbotFab';
import { Chatbot } from './components/Chatbot';
import { TrendsDashboard } from './components/TrendsDashboard';
import { XMarkIcon } from './components/icons/XMarkIcon';
import type { AnalysisRecord, AnalysisInput, AnalysisType, AnalysisResult } from './types';

type ActiveTab = 'text' | 'url' | 'image' | 'video';

// LocalStorage is usually limited to 5MB. We set a safe limit to prevent QuotaExceededError.
const MAX_STORAGE_BYTES = 3 * 1024 * 1024; // 3MB Limit

const App: React.FC = () => {
    const [activeTab, setActiveTab] = useState<ActiveTab>('text');
    const [analysisType, setAnalysisType] = useState<AnalysisType>('fact_check');
    const [checkForVisualAuthenticity, setCheckForVisualAuthenticity] = useState<boolean>(false);
    const [newsText, setNewsText] = useState<string>('');
    const [url, setUrl] = useState<string>('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imageBase64, setImageBase64] = useState<string | null>(null);
    const [imageMimeType, setImageMimeType] = useState<string | null>(null);
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [videoBase64, setVideoBase64] = useState<string | null>(null);
    const [videoMimeType, setVideoMimeType] = useState<string | null>(null);
    
    const [history, setHistory] = useLocalStorage<AnalysisRecord[]>('analysisHistory', []);
    
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [streamingText, setStreamingText] = useState<string>('');
    const [error, setError] = useState<string | null>(null);

    const [viewingReportId, setViewingReportId] = useState<string | null>(null);
    const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
    const [chatInitialContext, setChatInitialContext] = useState<string | null>(null);
    const [isTrendsOpen, setIsTrendsOpen] = useState<boolean>(false);

    useEffect(() => {
        const handleHashChange = () => {
            const hash = window.location.hash;
            const match = hash.match(/^#\/rapor\/([a-zA-Z0-9-]+)\/?$/);
            if (match) {
                setViewingReportId(match[1]);
            } else {
                setViewingReportId(null);
            }
        };

        window.addEventListener('hashchange', handleHashChange);
        handleHashChange();

        return () => {
            window.removeEventListener('hashchange', handleHashChange);
        };
    }, []);

    // Helper to estimate size
    const getHistorySize = (records: AnalysisRecord[]) => {
        try {
            return JSON.stringify(records).length;
        } catch (e) {
            return 0;
        }
    };

    // Helper to strip media from a record to save space
    const stripMedia = (record: AnalysisRecord): AnalysisRecord => {
        const cloned = JSON.parse(JSON.stringify(record));
        if (cloned.input.image) cloned.input.image.data = "";
        if (cloned.input.video) cloned.input.video.data = "";
        return cloned;
    };

    const handleAnalyze = useCallback(async () => {
        let inputData: Omit<AnalysisInput, 'analysisType'>;

        switch(activeTab) {
            case 'url':
                if (!url.trim()) {
                    setError('Lütfen analiz edilecek bir URL girin.');
                    return;
                }
                inputData = { type: 'url', value: url.trim() };
                break;
            case 'image':
                 if (!newsText.trim() || !imageBase64 || !imageMimeType) {
                    setError('Lütfen analiz edilecek bir haber metni ve bir görsel sağlayın.');
                    return;
                }
                inputData = { 
                    type: 'image', 
                    value: newsText.trim(),
                    checkForAuthenticity: checkForVisualAuthenticity,
                    image: { data: imageBase64, mimeType: imageMimeType, fileName: imageFile?.name || 'image.png' }
                };
                break;
            case 'video':
                 if (!newsText.trim() || !videoBase64 || !videoMimeType) {
                    setError('Lütfen analiz edilecek bir video ve bir istem (soru) sağlayın.');
                    return;
                }
                inputData = { 
                    type: 'video', 
                    value: newsText.trim(),
                    video: { data: videoBase64, mimeType: videoMimeType, fileName: videoFile?.name || 'video.mp4' }
                };
                break;
            case 'text':
            default:
                 if (!newsText.trim()) {
                    setError('Lütfen analiz edilecek bir haber metni girin.');
                    return;
                }
                inputData = { type: 'text', value: newsText.trim() };
                break;
        }

        const fullInput: AnalysisInput = { ...inputData, analysisType };

        setIsLoading(true);
        setStreamingText('');
        setError(null);
        
        try {
            const onChunk = (chunk: string) => {
                setStreamingText(prev => prev + chunk);
            };

            const result = await analyzeContentStream(fullInput, onChunk);
            
            const newRecord: AnalysisRecord = {
                id: uuidv4(),
                timestamp: new Date().toISOString(),
                input: JSON.parse(JSON.stringify(fullInput)), 
                result: result,
            };

            // --- SMART STORAGE MANAGEMENT ---
            let historyToSave = [newRecord, ...history];
            let currentSize = getHistorySize(historyToSave);

            // 1. If size is too big, try stripping media from OLDER records first
            if (currentSize > MAX_STORAGE_BYTES) {
                console.warn("Storage limit approaching. Stripping media from old records.");
                historyToSave = historyToSave.map((item, index) => {
                    // Skip the first item (the new one) initially if possible
                    if (index === 0) return item;
                    return stripMedia(item);
                });
                currentSize = getHistorySize(historyToSave);
            }

            // 2. If still too big, strip media from the NEW record as well
            if (currentSize > MAX_STORAGE_BYTES) {
                 console.warn("Storage limit critical. Stripping media from new record.");
                 historyToSave[0] = stripMedia(historyToSave[0]);
                 currentSize = getHistorySize(historyToSave);
            }

            // 3. If STILL too big, start deleting oldest records
            while (currentSize > MAX_STORAGE_BYTES && historyToSave.length > 1) {
                console.warn("Storage full. Deleting oldest record.");
                historyToSave.pop(); // Remove last (oldest) item
                currentSize = getHistorySize(historyToSave);
            }
            
            // Final check: If even the single stripped record is too big (very unlikely for text), alert user
            if (currentSize > MAX_STORAGE_BYTES) {
                 throw new Error("Rapor kaydedilemedi: Depolama alanı dolu ve yer açılamadı.");
            }

            setHistory(historyToSave);
            window.location.hash = `#/rapor/${newRecord.id}`;

        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : 'Analiz sırasında beklenmedik bir hata oluştu.');
        } finally {
            setIsLoading(false);
            setStreamingText('');
        }
    }, [activeTab, analysisType, checkForVisualAuthenticity, newsText, url, imageBase64, imageMimeType, imageFile, videoBase64, videoMimeType, videoFile, history, setHistory]);

    const handleClear = () => {
        setNewsText('');
        setUrl('');
        setImageFile(null);
        setImageBase64(null);
        setImageMimeType(null);
        setVideoFile(null);
        setVideoBase64(null);
        setVideoMimeType(null);
        setError(null);
        setIsLoading(false);
        setStreamingText('');
        setCheckForVisualAuthenticity(false);
    };

    const handleBackToMain = () => {
        window.location.hash = '';
    }

    const handleClearHistory = () => {
        setHistory([]);
        handleBackToMain(); 
    };

    const handleDeleteItem = (idToDelete: string) => {
        setHistory(history.filter(item => item.id !== idToDelete));
        if (viewingReportId === idToDelete) {
            handleBackToMain();
        }
    };

    const handleFeedback = (recordId: string, feedback: 'correct' | 'incorrect') => {
        const updatedHistory = history.map(item => {
            if (item.id === recordId) {
                const updatedItem: AnalysisRecord = { ...item, feedback };
                return updatedItem;
            }
            return item;
        });
        setHistory(updatedHistory);

        const record = history.find(item => item.id === recordId);
        if (record) {
             const updatedRecordWithFeedback = { ...record, feedback };
            submitFeedback(updatedRecordWithFeedback, feedback);
        }
    };

    const handleDiscussInChat = (context: string) => {
        setChatInitialContext(context);
        setIsChatOpen(true);
    };

    const handleSaveAnalysisFromChat = (recordData: { input: AnalysisInput; result: AnalysisResult }) => {
        const newRecord: AnalysisRecord = {
            id: uuidv4(),
            timestamp: new Date().toISOString(),
            ...recordData,
        };
        // Apply simpler limit check for chat saves
        const historyToSave = [newRecord, ...history];
        if (getHistorySize(historyToSave) > MAX_STORAGE_BYTES) {
            // Simple strip for chat saves
             setHistory([stripMedia(newRecord), ...history.map(stripMedia)].slice(0, 50)); 
        } else {
             setHistory(historyToSave);
        }
    };

    const handleAnalyzeNews = (text: string, newsUrl?: string) => {
        setIsTrendsOpen(false);
        handleClear();
        if (newsUrl) {
            setActiveTab('url');
            setUrl(newsUrl);
        } else {
            setActiveTab('text');
            setNewsText(text);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    
    const isAnalyzeDisabled = 
        (activeTab === 'text' && !newsText.trim()) || 
        (activeTab === 'url' && !url.trim()) ||
        (activeTab === 'image' && (!newsText.trim() || !imageFile)) ||
        (activeTab === 'video' && (!newsText.trim() || !videoFile));


    if (viewingReportId) {
        // Force a re-render or check if history is loaded? 
        // useLocalStorage initializes state synchronously if in localStorage, 
        // so history.find should work immediately on mount.
        const record = history.find(item => item.id === viewingReportId);
        if (record) {
            return <ReportView record={record} onBack={handleBackToMain} onFeedback={handleFeedback} onDiscussInChat={handleDiscussInChat} />;
        } else {
            return <NotFound onBack={handleBackToMain} />;
        }
    }

    return (
        <div className="flex flex-col min-h-screen text-gray-900 dark:text-gray-100 selection:bg-blue-500/20">
            <Header onOpenTrends={() => setIsTrendsOpen(true)} />
            <main className="flex-grow container mx-auto px-4 py-8 md:py-16">
                 <>
                    <Hero />
                    <div className="max-w-3xl mx-auto">
                        <div className="bg-white/5 dark:bg-gray-800/20 backdrop-blur-xl rounded-2xl shadow-2xl shadow-blue-500/5 border border-white/10 overflow-hidden">
                           <div className="p-6 md:p-8">
                               <AnalysisForm
                                    activeTab={activeTab}
                                    setActiveTab={setActiveTab}
                                    analysisType={analysisType}
                                    setAnalysisType={setAnalysisType}
                                    checkForVisualAuthenticity={checkForVisualAuthenticity}
                                    setCheckForVisualAuthenticity={setCheckForVisualAuthenticity}
                                    newsText={newsText}
                                    setNewsText={setNewsText}
                                    url={url}
                                    setUrl={setUrl}
                                    imageFile={imageFile}
                                    setImageFile={setImageFile}
                                    setImageBase64={setImageBase64}
                                    setImageMimeType={setImageMimeType}
                                    videoFile={videoFile}
                                    setVideoFile={setVideoFile}
                                    setVideoBase64={setVideoBase64}
                                    setVideoMimeType={setVideoMimeType}
                                    onAnalyze={handleAnalyze}
                                    onClear={handleClear}
                                    isLoading={isLoading}
                                    isAnalyzeDisabled={isAnalyzeDisabled}
                               />
                           </div>
                            
                            {error && !isLoading && (
                                <div className="p-4 md:p-6 bg-red-900/30 border-t border-red-500/20">
                                    <div className="text-red-300">
                                        <p className="font-bold">Bir Hata Oluştu</p>
                                        <p className="text-sm">{error}</p>
                                    </div>
                                </div>
                            )}

                            {isLoading && <StreamingResult text={streamingText} />}
                        </div>
                    </div>

                    <AnalysisHistory 
                        history={history} 
                        onClearHistory={handleClearHistory}
                        onDeleteItem={handleDeleteItem}
                    />
                    
                    <HowItWorks />
                </>
            </main>
            <Footer />
            <ChatbotFab onClick={() => setIsChatOpen(true)} isVisible={!isChatOpen} />
            <Chatbot 
                isOpen={isChatOpen} 
                onClose={() => setIsChatOpen(false)}
                onSaveAnalysis={handleSaveAnalysisFromChat}
                initialContext={chatInitialContext}
                onClearContext={() => setChatInitialContext(null)}
            />

             {/* Trends Modal */}
             {isTrendsOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in" onClick={() => setIsTrendsOpen(false)}>
                    <div 
                        className="bg-gray-900 border border-white/10 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl relative overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="absolute top-4 right-4 z-10">
                            <button 
                                onClick={() => setIsTrendsOpen(false)}
                                className="p-2 rounded-full bg-black/40 text-gray-400 hover:text-white hover:bg-black/60 transition-colors"
                            >
                                <XMarkIcon />
                            </button>
                        </div>
                        <div className="overflow-y-auto p-6 md:p-8">
                            <TrendsDashboard history={history} onAnalyzeNews={handleAnalyzeNews} />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default App;