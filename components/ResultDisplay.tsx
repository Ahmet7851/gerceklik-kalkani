import React from 'react';
import type { AnalysisResult, Claim } from '../types';
import { GlobeIcon } from './icons/GlobeIcon';
import { CheckCircleIcon } from './icons/CheckCircleIcon';
import { XCircleIconSolid } from './icons/XCircleIconSolid';
import { QuestionMarkCircleIcon } from './icons/QuestionMarkCircleIcon';
import { ChatBubbleLeftRightIcon } from './icons/ChatBubbleLeftRightIcon';

interface ResultDisplayProps {
    result: AnalysisResult;
    onHoverIndicator: (indicator: string | null) => void;
}

const Section: React.FC<{title: string, children: React.ReactNode}> = ({ title, children }) => (
    <div>
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">{title}</h3>
        {children}
    </div>
);

const getAssessmentStyles = (assessment: AnalysisResult['overall_assessment']) => {
    switch (assessment) {
        case 'Yüksek Olasılıkla Yanlış Bilgi': 
            return { icon: <XCircleIconSolid />, baseColor: 'text-red-400', bgColor: 'bg-red-500/10', borderColor: 'border-red-500/20' };
        case 'Yüksek Olasılıkla Gerçek': 
            return { icon: <CheckCircleIcon />, baseColor: 'text-green-400', bgColor: 'bg-green-500/10', borderColor: 'border-green-500/20' };
        case 'Karışık/Belirsiz': 
            return { icon: <QuestionMarkCircleIcon />, baseColor: 'text-yellow-400', bgColor: 'bg-yellow-500/10', borderColor: 'border-yellow-500/20' };
        case 'Görüş/Analiz':
            return { icon: <ChatBubbleLeftRightIcon />, baseColor: 'text-sky-400', bgColor: 'bg-sky-500/10', borderColor: 'border-sky-500/20' };
        default: 
            return { icon: <QuestionMarkCircleIcon />, baseColor: 'text-gray-400', bgColor: 'bg-gray-500/10', borderColor: 'border-gray-500/20' };
    }
};

const getClaimStatusIcon = (status: Claim['status']) => {
    switch (status) {
        case 'Doğrulandı': return <div className="text-green-400"><CheckCircleIcon /></div>;
        case 'Yanlışlandı': return <div className="text-red-400"><XCircleIconSolid /></div>;
        case 'Doğrulanamadı': return <div className="text-yellow-400"><QuestionMarkCircleIcon /></div>;
    }
}

const ClaimCard: React.FC<{ claim: Claim, onHoverIndicator: (indicator: string | null) => void }> = ({ claim, onHoverIndicator }) => (
    <div 
        className="p-4 bg-gray-800/30 border border-white/10 rounded-lg"
        onMouseEnter={() => onHoverIndicator(claim.claim)} 
        onMouseLeave={() => onHoverIndicator(null)}
    >
        <div className="flex items-start gap-3">
            <div className="flex-shrink-0 mt-1">{getClaimStatusIcon(claim.status)}</div>
            <div>
                <p className="font-semibold text-gray-200">{claim.claim}</p>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mt-1">{claim.status}</p>
            </div>
        </div>
        {claim.evidence && claim.evidence.length > 0 && (
            <div className="mt-4 pt-3 border-t border-white/10">
                <h5 className="text-xs font-semibold text-gray-400 mb-2">Kanıtlar:</h5>
                <ul className="space-y-2">
                    {claim.evidence.map((source, index) => (
                        <li key={index}>
                            <a 
                                href={source.uri} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="flex items-start gap-2 text-sm text-blue-400 hover:text-blue-300 hover:underline transition-colors"
                            >
                                <GlobeIcon />
                                <span className="flex-1">{source.title || source.uri}</span>
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
        )}
    </div>
);

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ result, onHoverIndicator }) => {
    const styles = getAssessmentStyles(result.overall_assessment);

    return (
        <div className="animate-fade-in space-y-8">
             <div className={`p-5 rounded-xl border ${styles.borderColor} ${styles.bgColor}`}>
                <div className="flex items-center gap-4">
                    <div className={`flex-shrink-0 text-3xl ${styles.baseColor}`}>{styles.icon}</div>
                    <div>
                        <h2 className="text-xl font-bold text-gray-100">Genel Değerlendirme</h2>
                        <p className={`text-lg font-semibold ${styles.baseColor}`}>{result.overall_assessment}</p>
                    </div>
                </div>
            </div>

            <div>
                <Section title="Yapay Zeka Özeti">
                    <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{result.summary}</p>
                    {/* FIX: Use a type guard to safely access 'visual_analysis', which only exists on fact-check results. */}
                    {'claims' in result && result.visual_analysis && (
                        <div className="mt-4 p-4 bg-gray-800/20 rounded-lg border border-white/10">
                             <h4 className="font-semibold text-gray-300 mb-2 text-sm uppercase tracking-wider">Görsel Analizi</h4>
                             <p className="text-gray-300 leading-relaxed italic">{result.visual_analysis}</p>
                        </div>
                    )}
                </Section>
            </div>
            
            {/* FIX: Conditionally render the claims section only for fact-check results using a type guard. */}
            {'claims' in result && (
                <div className="pt-6 border-t border-white/10">
                    <Section title="Ayrıştırılan İddialar ve Kanıtlar">
                        {result.claims && result.claims.length > 0 ? (
                            <div className="space-y-4">
                                {result.claims.map((claim, index) => (
                                    <ClaimCard key={index} claim={claim} onHoverIndicator={onHoverIndicator} />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center text-gray-500 p-4 bg-gray-800/20 rounded-lg">
                                <p>Bu metinden doğrulanabilir bir iddia çıkarılamadı.</p>
                            </div>
                        )}
                    </Section>
                </div>
            )}
        </div>
    );
};
