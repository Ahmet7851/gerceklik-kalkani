import React, { useState } from 'react';
import { DocumentTextIcon } from './icons/DocumentTextIcon';
import { LinkIcon } from './icons/LinkIcon';
import { PhotoIcon } from './icons/PhotoIcon';
import { HistoryIcon } from './icons/HistoryIcon';
import { TrashIcon } from './icons/TrashIcon';
import { ShareIcon } from './icons/ShareIcon';
import { VideoCameraIcon } from './icons/VideoCameraIcon';
import type { AnalysisRecord, AnalysisResult, AnalysisType, FactCheckAnalysisResult, StandardAnalysisResult } from '../types';

interface AnalysisHistoryProps {
    history: AnalysisRecord[];
    onClearHistory: () => void;
    onDeleteItem: (id: string) => void;
}

const getResultBadge = (result: AnalysisResult) => {
    const assessment = result.overall_assessment;
    
    // FactCheck specific assessments
    if ('claims' in result) {
         switch (assessment) {
            case 'Yüksek Olasılıkla Yanlış Bilgi':
                return <span className="px-2 py-1 text-xs font-medium text-red-300 bg-red-500/20 rounded-md">Yanlış Bilgi</span>;
            case 'Yüksek Olasılıkla Gerçek':
                return <span className="px-2 py-1 text-xs font-medium text-green-300 bg-green-500/20 rounded-md">Gerçek</span>;
            case 'Karışık/Belirsiz':
                return <span className="px-2 py-1 text-xs font-medium text-yellow-300 bg-yellow-500/20 rounded-md">Belirsiz</span>;
            case 'Görüş/Analiz':
                return <span className="px-2 py-1 text-xs font-medium text-sky-300 bg-sky-500/20 rounded-md">Görüş</span>;
            default:
                return null;
        }
    }

    if (assessment === 'Video Analizi Sonucu') {
        return <span className="px-2 py-1 text-xs font-medium text-indigo-300 bg-indigo-500/20 rounded-md">Video</span>;
    }
    
    // Standard/Other assessments
    if (assessment.toLowerCase().includes('taraflı')) {
        return <span className="px-2 py-1 text-xs font-medium text-orange-300 bg-orange-500/20 rounded-md">Taraflı</span>;
    }
    if (assessment.toLowerCase().includes('propaganda')) {
         return <span className="px-2 py-1 text-xs font-medium text-purple-300 bg-purple-500/20 rounded-md">Propaganda</span>;
    }

    return <span className="px-2 py-1 text-xs font-medium text-gray-300 bg-gray-500/20 rounded-md">Analiz</span>;
};


const getInputIcon = (type: AnalysisRecord['input']['type']) => {
    switch (type) {
        case 'text':
            return <DocumentTextIcon />;
        case 'url':
            return <LinkIcon />;
        case 'image':
            return <PhotoIcon />;
        case 'video':
            return <VideoCameraIcon />;
    }
};

const getSummary = (input: AnalysisRecord['input']) => {
    let summary = input.value;
    if (input.type === 'image' && input.image?.fileName) {
        summary = `${input.image.fileName} + Metin`;
    }
    if (input.type === 'video' && input.video?.fileName) {
        summary = `${input.video.fileName} - Soru: ${input.value}`;
    }
    return summary.length > 80 ? `${summary.substring(0, 80)}...` : summary;
};

const getAnalysisTypeLabel = (type: AnalysisType) => {
    switch (type) {
        case 'fact_check': return 'Doğruluk';
        case 'bias': return 'Taraflılık';
        case 'propaganda': return 'Propaganda';
    }
};


const HistoryItem: React.FC<{ record: AnalysisRecord; onDelete: (id: string) => void; }> = ({ record, onDelete }) => {
    const [copied, setCopied] = useState(false);

    const handleShare = (e: React.MouseEvent) => {
        e.stopPropagation(); 
        const reportUrl = `${window.location.origin}${window.location.pathname}#/rapor/${record.id}`;
        navigator.clipboard.writeText(reportUrl).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        onDelete(record.id);
    };
    
    const navigateToReport = () => {
        window.location.hash = `#/rapor/${record.id}`;
    };

    return (
        <li className="relative group">
            <button
                onClick={navigateToReport}
                className="w-full flex items-center gap-4 p-4 text-left hover:bg-white/5 transition-colors rounded-lg"
            >
                <div className="text-gray-400 flex-shrink-0">{getInputIcon(record.input.type)}</div>
                <div className="flex-grow min-w-0">
                    <p className="font-semibold text-gray-200 truncate">{getSummary(record.input)}</p>
                    <div className="flex items-center gap-2">
                        {record.input.type !== 'video' && <span className="text-xs font-semibold text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded">{getAnalysisTypeLabel(record.input.analysisType)}</span>}
                        <p className="text-xs text-gray-500">
                            {new Date(record.timestamp).toLocaleString('tr-TR')}
                        </p>
                    </div>
                </div>
                <div className="flex-shrink-0">
                    {getResultBadge(record.result)}
                </div>
            </button>
            <div className="absolute top-1/2 -translate-y-1/2 right-4 flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                <button
                    onClick={handleShare}
                    className="p-2 rounded-full bg-white/10 text-gray-300 hover:bg-white/20 hover:text-white"
                    title="Rapor linkini kopyala"
                >
                    {copied ? <span className="text-xs px-1">Kopyalandı!</span> : <ShareIcon />}
                </button>
                 <button
                    onClick={handleDelete}
                    className="p-2 rounded-full bg-white/10 text-gray-300 hover:bg-red-500/20 hover:text-red-300"
                    title="Bu analizi sil"
                >
                    <TrashIcon />
                </button>
            </div>
        </li>
    );
};


export const AnalysisHistory: React.FC<AnalysisHistoryProps> = ({ history, onClearHistory, onDeleteItem }) => {
    return (
        <div className="max-w-3xl mx-auto mt-16">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-200 flex items-center gap-3">
                    <HistoryIcon />
                    Geçmiş Analizler
                </h2>
                {history.length > 0 && (
                     <button
                        onClick={onClearHistory}
                        className="flex items-center gap-2 text-sm font-semibold text-gray-400 hover:text-red-400 transition-colors disabled:opacity-50"
                        disabled={history.length === 0}
                        aria-label="Geçmişi Temizle"
                    >
                        <TrashIcon />
                        Tümünü Temizle
                    </button>
                )}
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
                 {history.length > 0 ? (
                    <ul className="divide-y divide-white/10">
                        {history.map((record) => (
                           <HistoryItem key={record.id} record={record} onDelete={onDeleteItem} />
                        ))}
                    </ul>
                 ) : (
                    <div className="flex flex-col items-center justify-center text-center p-8 text-gray-500">
                         <div className="w-16 h-16 flex items-center justify-center bg-white/5 rounded-full mb-4">
                            <HistoryIcon />
                         </div>
                         <h3 className="font-semibold text-gray-400">Henüz Analiz Yapılmadı</h3>
                         <p className="text-sm mt-1">Yaptığınız analizler burada görünecektir.</p>
                    </div>
                 )}
            </div>
        </div>
    );
};
