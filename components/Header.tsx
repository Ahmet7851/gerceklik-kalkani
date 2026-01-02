import React from 'react';
import { ShieldCheckIcon } from './icons/ShieldCheckIcon';
import { PresentationChartLineIcon } from './icons/PresentationChartLineIcon';

interface HeaderProps {
    onOpenTrends?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenTrends }) => {
    return (
        <header className="bg-transparent backdrop-blur-sm border-b border-white/10 sticky top-0 z-50">
            <div className="container mx-auto px-4 h-20 flex items-center justify-between">
                <a href="#" onClick={(e) => { e.preventDefault(); window.location.hash = '';}} className="text-xl md:text-2xl font-bold text-gray-200 tracking-tight flex items-center gap-3">
                   <ShieldCheckIcon />
                    <span>Gerçeklik Kalkanı</span>
                </a>
                
                {onOpenTrends && (
                    <button 
                        onClick={onOpenTrends}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-gray-300 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 hover:text-white transition-colors"
                    >
                        <PresentationChartLineIcon />
                        <span className="hidden sm:inline">İstatistiklerim</span>
                        <span className="sm:hidden">İstatistik</span>
                    </button>
                )}
            </div>
        </header>
    );
};