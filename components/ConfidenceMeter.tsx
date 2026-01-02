import React from 'react';
// FIX: Changed import to use AnalysisResult as FactCheckResult is not an exported member of ../types.
import type { AnalysisResult } from '../types';

interface ConfidenceMeterProps {
    score: number;
    // FIX: The 'prediction' property is now based on the 'overall_assessment' from AnalysisResult.
    prediction: AnalysisResult['overall_assessment'];
}

// FIX: The 'prediction' parameter now uses the types from AnalysisResult['overall_assessment'] and handles all possible values.
const getPredictionColors = (prediction: AnalysisResult['overall_assessment']) => {
    switch (prediction) {
        case 'Yüksek Olasılıkla Yanlış Bilgi':
            return 'stroke-red-500';
        case 'Yüksek Olasılıkla Gerçek':
            return 'stroke-green-500';
        case 'Karışık/Belirsiz':
        case 'Görüş/Analiz':
        default:
            return 'stroke-yellow-500';
    }
};

export const ConfidenceMeter: React.FC<ConfidenceMeterProps> = ({ score, prediction }) => {
    const size = 80;
    const strokeWidth = 8;
    const center = size / 2;
    const radius = center - strokeWidth / 2;
    const circumference = 2 * Math.PI * radius;

    const offset = circumference - (score * circumference);
    const colorClass = getPredictionColors(prediction);
    const percentage = Math.round(score * 100);

    return (
        <div className="relative" style={{ width: size, height: size }}>
            <svg width={size} height={size} className="-rotate-90">
                <circle
                    cx={center}
                    cy={center}
                    r={radius}
                    strokeWidth={strokeWidth}
                    className="stroke-gray-700"
                    fill="transparent"
                />
                <circle
                    cx={center}
                    cy={center}
                    r={radius}
                    strokeWidth={strokeWidth}
                    className={`transition-all duration-1000 ease-out ${colorClass}`}
                    fill="transparent"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xl font-bold text-gray-100">
                    {percentage}
                    <span className="text-xs opacity-70">%</span>
                </span>
            </div>
        </div>
    );
};
