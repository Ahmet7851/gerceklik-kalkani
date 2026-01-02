import React from 'react';
import type { AnalysisResult } from '../types';

interface StandardResultDisplayProps {
    result: AnalysisResult;
}

const Section: React.FC<{title: string, children: React.ReactNode}> = ({ title, children }) => (
    <div>
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">{title}</h3>
        {children}
    </div>
);

const getAssessmentStyles = (assessment: string) => {
    const lowerAssessment = assessment.toLowerCase();
    if (lowerAssessment.includes('taraflı')) {
        return { baseColor: 'text-orange-400', bgColor: 'bg-orange-500/10', borderColor: 'border-orange-500/20' };
    }
    if (lowerAssessment.includes('propaganda')) {
        return { baseColor: 'text-purple-400', bgColor: 'bg-purple-500/10', borderColor: 'border-purple-500/20' };
    }
    return { baseColor: 'text-gray-400', bgColor: 'bg-gray-500/10', borderColor: 'border-gray-500/20' };
};

export const StandardResultDisplay: React.FC<StandardResultDisplayProps> = ({ result }) => {
    const styles = getAssessmentStyles(result.overall_assessment);

    // YZ'nin istem talimatlarını sızdırmasını önlemek için özeti temizle.
    // Bu regex, "**Başlık:** " gibi kalıpları metinden kaldırır.
    const cleanedSummary = result.summary.replace(/(^|\n)\s*\*\*[^*]+\*\*:\s*/g, '$1').trim();

    return (
        <div className="animate-fade-in space-y-8">
             <div className={`p-5 rounded-xl border ${styles.borderColor} ${styles.bgColor}`}>
                <h2 className="text-xl font-bold text-gray-100">Genel Değerlendirme</h2>
                <p className={`text-lg font-semibold ${styles.baseColor}`}>{result.overall_assessment}</p>
            </div>

            <div>
                <Section title="Yapay Zeka Analizi">
                    <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{cleanedSummary}</p>
                </Section>
            </div>
        </div>
    );
};
