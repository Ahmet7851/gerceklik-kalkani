import React, { useState, useEffect } from 'react';
import { generatePersonalStats } from '../services/trendsService';
import type { TrendTopic, AnalysisRecord } from '../types';
import { DocumentTextIcon } from './icons/DocumentTextIcon';
import { ChartBarIcon } from './icons/ChartBarIcon';

interface TrendsDashboardProps {
    history?: AnalysisRecord[];
    // onAnalyzeNews prop is no longer needed as agenda is removed
    onAnalyzeNews?: (text: string, url?: string) => void; 
}

const timeAgo = (timestamp: string): string => {
    if (!timestamp) {
        return 'Bilinmiyor';
    }
    const now = new Date();
    const past = new Date(timestamp);
    const diffInSeconds = Math.floor((now.getTime() - past.getTime()) / 1000);

    if (diffInSeconds < 60) return `${diffInSeconds} saniye önce`;
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) return `${diffInMinutes} dakika önce`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} saat önce`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} gün önce`;
};

const DistributionBar: React.FC<{ distribution?: TrendTopic['distribution'] }> = ({ distribution }) => {
    if (!distribution) return null;
    
    const { yalan, gercek, belirsiz } = distribution;
    const total = yalan + gercek + belirsiz;

    if (total === 0) return <div className="w-full h-5 rounded-full bg-gray-800 mt-2"></div>;

    const yalanPercent = (yalan / total) * 100;
    const gercekPercent = (gercek / total) * 100;
    const belirsizPercent = (belirsiz / total) * 100;

    return (
        <div className="w-full flex h-6 rounded-full overflow-hidden bg-gray-800 mt-2 font-bold text-xs shadow-inner">
            {yalan > 0 && (
                <div 
                    className="bg-red-500 flex items-center justify-center text-white/90 transition-all hover:bg-red-400" 
                    style={{ width: `${yalanPercent}%` }} 
                    title={`Yalan: ${yalan}`}
                >
                    {yalan}
                </div>
            )}
            {gercek > 0 && (
                <div 
                    className="bg-green-500 flex items-center justify-center text-white/90 transition-all hover:bg-green-400" 
                    style={{ width: `${gercekPercent}%` }} 
                    title={`Gerçek: ${gercek}`}
                >
                    {gercek}
                </div>
            )}
            {belirsiz > 0 && (
                <div 
                    className="bg-yellow-500 flex items-center justify-center text-black/70 transition-all hover:bg-yellow-400" 
                    style={{ width: `${belirsizPercent}%` }} 
                    title={`Belirsiz: ${belirsiz}`}
                >
                    {belirsiz}
                </div>
            )}
        </div>
    );
};

export const TrendsDashboard: React.FC<TrendsDashboardProps> = ({ history = [] }) => {
    const [personalStats, setPersonalStats] = useState<TrendTopic[]>([]);

    useEffect(() => {
        setPersonalStats(generatePersonalStats(history));
    }, [history]);

    const displayedData = personalStats;

    return (
        <div className="max-w-4xl mx-auto animate-fade-in pb-12">
            <div className="text-center mb-10">
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-400 flex items-center justify-center gap-3">
                    <ChartBarIcon />
                    Kişisel Analiz Karnesi
                </h1>
                <p className="mt-2 text-gray-400">
                    Yaptığınız analizlerin doğruluk dağılımını ve geçmiş performansınızı inceleyin.
                </p>
            </div>

            {/* Content Area */}
            {displayedData.length === 0 ? (
                <div className="text-center p-12 bg-gray-800/20 border border-white/10 rounded-2xl">
                    <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-500">
                        <DocumentTextIcon />
                    </div>
                    <h3 className="text-lg font-bold text-gray-200">
                        Henüz Analiz Yok
                    </h3>
                    <p className="text-gray-400 mt-2 text-sm">
                        Kişisel istatistiklerinizi görmek için önce ana sayfadan birkaç analiz yapmalısınız.
                    </p>
                </div>
            ) : (
                <div className="space-y-6">
                    {displayedData.map((topic, index) => {
                        // İlk kart (Özet) özel tasarıma sahip
                        const isPersonalSummary = index === 0;
                        
                        return (
                            <div 
                                key={topic.id} 
                                className={`
                                    relative overflow-hidden rounded-xl border transition-all duration-300
                                    ${isPersonalSummary 
                                        ? 'bg-gradient-to-br from-emerald-900/40 to-gray-900/40 border-emerald-500/30 p-8 shadow-lg' 
                                        : 'bg-white/5 border-white/10 p-6 hover:border-blue-500/30 hover:bg-white/10'
                                    }
                                `}
                            >
                                <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                                    <div className="flex-1">
                                         <div className="flex items-center gap-3 mb-2">
                                            {isPersonalSummary && <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-300"><ChartBarIcon /></div>}
                                            
                                            <h2 className={`${isPersonalSummary ? 'text-2xl' : 'text-xl'} font-bold text-gray-100`}>
                                                {topic.title}
                                            </h2>
                                         </div>
                                         <span className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                                            {isPersonalSummary ? 'Tüm zamanlar' : `Eklenme Zamanı: ${timeAgo(topic.lastUpdated)}`}
                                         </span>
                                        
                                        <p className="text-gray-300 mt-3 text-sm leading-relaxed">
                                            {topic.summary}
                                        </p>
                                    </div>
                                </div>

                                {/* DAĞILIM ÇUBUĞU */}
                                {topic.distribution && (
                                    <div className="mt-5 pt-4 border-t border-white/10">
                                        <div className="flex flex-wrap justify-between items-center gap-2 text-sm text-gray-400 mb-2">
                                            <span className="font-medium uppercase tracking-wider text-xs">
                                                {isPersonalSummary ? 'Analiz Dağılımınız' : 'Doğruluk Analizi'}
                                            </span>
                                            <div className="flex items-center gap-4">
                                                <span className="flex items-center gap-1.5" title="Yalan/Şüpheli">
                                                    <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
                                                    <span className="text-red-300">Yalan:</span> 
                                                    <span className="font-bold text-white">{topic.distribution.yalan}</span>
                                                </span>
                                                <span className="flex items-center gap-1.5" title="Gerçek">
                                                    <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
                                                    <span className="text-green-300">Gerçek:</span>
                                                    <span className="font-bold text-white">{topic.distribution.gercek}</span>
                                                </span>
                                                <span className="flex items-center gap-1.5" title="Belirsiz/Taraflı">
                                                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500"></div>
                                                    <span className="text-yellow-300">Belirsiz:</span>
                                                    <span className="font-bold text-white">{topic.distribution.belirsiz}</span>
                                                </span>
                                            </div>
                                        </div>
                                        <DistributionBar distribution={topic.distribution} />
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};