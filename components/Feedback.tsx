import React from 'react';
import type { AnalysisRecord } from '../types';
import { ThumbsUpIcon } from './icons/ThumbsUpIcon';
import { ThumbsDownIcon } from './icons/ThumbsDownIcon';

interface FeedbackProps {
    record: AnalysisRecord;
    onFeedback: (recordId: string, feedback: 'correct' | 'incorrect') => void;
}

export const Feedback: React.FC<FeedbackProps> = ({ record, onFeedback }) => {
    if (record.feedback) {
        return (
            <div className="flex-1 text-center p-4 bg-green-500/10 border border-green-500/20 rounded-xl">
                <p className="font-semibold text-green-300">Geri bildiriminiz için teşekkürler!</p>
                <p className="text-sm text-gray-400 mt-1">Bu, sistemimizin gelişmesine yardımcı olur.</p>
            </div>
        );
    }

    return (
        <div className="flex-1 text-center p-4 bg-white/5 border border-white/10 rounded-xl">
            <h3 className="font-semibold text-gray-200">Bu Analiz Doğru mu?</h3>
            <p className="text-sm text-gray-400 mt-1">Geri bildiriminiz YZ'yı geliştirir.</p>
            <div className="flex justify-center gap-4 mt-4">
                <button
                    onClick={() => onFeedback(record.id, 'correct')}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-green-300 bg-green-500/10 border border-green-500/20 rounded-lg hover:bg-green-500/20 transition-colors"
                >
                    <ThumbsUpIcon />
                    Doğru
                </button>
                <button
                    onClick={() => onFeedback(record.id, 'incorrect')}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-red-300 bg-red-500/10 border border-red-500/20 rounded-lg hover:bg-red-500/20 transition-colors"
                >
                    <ThumbsDownIcon />
                    Yanlış
                </button>
            </div>
        </div>
    );
};
