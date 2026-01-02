import React from 'react';

interface StreamingResultProps {
    text: string;
}

const BlinkingCursor: React.FC = () => (
    <span className="inline-block w-2 h-5 bg-blue-400 ml-1 animate-blink" />
);

export const StreamingResult: React.FC<StreamingResultProps> = ({ text }) => {

    const formattedText = text
        .replace(/```json/g, '<div class="my-2 p-3 bg-black/30 rounded-lg text-xs text-gray-400 font-mono">```json')
        .replace(/```\s*$/g, '```</div>')
        .replace(/```(?!json)/g, '```</div>')
        .replace(/\n/g, '<br />');

    return (
        <div className="p-6 md:p-8 border-t border-white/10">
             <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Yapay Zeka Analizi (Canlı)</h3>
             <div className="text-gray-300 leading-relaxed font-mono text-sm">
                <span dangerouslySetInnerHTML={{ __html: formattedText }} />
                <BlinkingCursor />
             </div>
        </div>
    );
};

// Add keyframes for blink animation in a style tag (or global css)
// We add it here for simplicity
const style = document.createElement('style');
style.innerHTML = `
    @keyframes blink {
        50% { opacity: 0; }
    }
    .animate-blink {
        animation: blink 1s step-end infinite;
    }
`;
document.head.appendChild(style);