import React from 'react';
import { ChatBubbleOvalLeftEllipsisIcon } from './icons/ChatBubbleOvalLeftEllipsisIcon';

interface ChatbotFabProps {
    onClick: () => void;
    isVisible: boolean;
}

export const ChatbotFab: React.FC<ChatbotFabProps> = ({ onClick, isVisible }) => {
    return (
        <button
            onClick={onClick}
            className={`fixed bottom-6 right-6 z-40 w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white shadow-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-blue-500 transition-all duration-300 transform ${
                isVisible ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
            }`}
            aria-label="Yapay zeka asistanını aç"
        >
            <ChatBubbleOvalLeftEllipsisIcon />
        </button>
    );
};
