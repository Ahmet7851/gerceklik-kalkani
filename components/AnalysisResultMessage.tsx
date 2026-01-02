import React from 'react';
import type { AnalysisResult, Claim } from '../types';
import { CheckCircleIcon } from './icons/CheckCircleIcon';
import { XCircleIconSolid } from './icons/XCircleIconSolid';
import { QuestionMarkCircleIcon } from './icons/QuestionMarkCircleIcon';
import { ChatBubbleLeftRightIcon } from './icons/ChatBubbleLeftRightIcon';
import { BookmarkIcon } from './icons/BookmarkIcon';

interface AnalysisResultMessageProps {
    result: AnalysisResult;
    messageId: string;
    isSaved?: boolean;
    onSave: (messageId: string) => void;
}

const getAssessmentStyles = (assessment: AnalysisResult['overall_assessment']) => {
    switch (assessment) {
        case 'Yüksek Olasılıkla Yanlış Bilgi': 
            return { icon: <XCircleIconSolid />, baseColor: 'text-red-400' };
        case 'Yüksek Olasılıkla Gerçek': 
            return { icon: <CheckCircleIcon />, baseColor: 'text-green-400' };
        case 'Karışık/Belirsiz': 
            return { icon: <QuestionMarkCircleIcon />, baseColor: 'text-yellow-400' };
        case 'Görüş/Analiz':
            return { icon: <ChatBubbleLeftRightIcon />, baseColor: 'text-sky-400' };
        default: 
            const lowerAssessment = assessment.toLowerCase();
            if (lowerAssessment.includes('taraflı')) {
                return { icon: <ChatBubbleLeftRightIcon />, baseColor: 'text-orange-400' };
            }
            if (lowerAssessment.includes('propaganda')) {
                 return { icon: <ChatBubbleLeftRightIcon />, baseColor: 'text-purple-400' };
            }
            return { icon: <QuestionMarkCircleIcon />, baseColor: 'text-gray-400' };
    }
};

const getClaimStatusIcon = (status: Claim['status']) => {
    switch (status) {
        case 'Doğrulandı': return <div className="text-green-500"><CheckCircleIcon /></div>;
        case 'Yanlışlandı': return <div className="text-red-500"><XCircleIconSolid /></div>;
        case 'Doğrulanamadı': return <div className="text-yellow-500"><QuestionMarkCircleIcon /></div>;
    }
}

export const AnalysisResultMessage: React.FC<AnalysisResultMessageProps> = ({ result, messageId, isSaved, onSave }) => {
    const styles = getAssessmentStyles(result.overall_assessment);

    return (
        <div className="text-sm space-y-3">
            <div className="flex justify-between items-center pb-2 border-b border-white/10">
                <div className="font-bold text-xs uppercase tracking-wider text-blue-300">Analiz Raporu</div>
                {isSaved ? (
                     <div className="flex items-center gap-1 text-xs text-green-400">
                        <CheckCircleIcon />
                        <span>Kaydedildi</span>
                    </div>
                ) : (
                    <button 
                        onClick={() => onSave(messageId)} 
                        title="Geçmişe Kaydet"
                        className="p-1 text-gray-400 hover:text-white transition-colors"
                    >
                        <BookmarkIcon />
                    </button>
                )}
            </div>
             <div className={`flex items-start gap-3 p-3 rounded-lg bg-black/20`}>
                <div className={`flex-shrink-0 text-2xl ${styles.baseColor}`}>{styles.icon}</div>
                <div>
                    <h4 className="font-bold text-gray-100">Genel Değerlendirme</h4>
                    <p className={`font-semibold ${styles.baseColor}`}>{result.overall_assessment}</p>
                </div>
            </div>

            <div className="space-y-1">
                <h4 className="font-semibold text-gray-300">Özet</h4>
                <p className="text-gray-300/90 whitespace-pre-wrap">{result.summary}</p>
            </div>
            
            {'claims' in result && result.claims && result.claims.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-white/10">
                    <h4 className="font-semibold text-gray-300">Ana İddialar ({result.claims.length})</h4>
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                        {result.claims.map((claim, index) => (
                            <div key={index} className="flex items-start gap-2 text-xs">
                                <div className="flex-shrink-0 w-5 h-5">{getClaimStatusIcon(claim.status)}</div>
                                <p className="text-gray-400">{claim.claim}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            {'claims' in result && result.visual_analysis && (
                <div className="space-y-1 pt-2 border-t border-white/10">
                     <h4 className="font-semibold text-gray-300">Görsel Analizi</h4>
                     <p className="text-gray-300/90 italic">{result.visual_analysis}</p>
                </div>
            )}
        </div>
    );
};
