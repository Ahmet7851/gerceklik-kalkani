import React from 'react';

export const Hero: React.FC = () => {
    return (
        <div className="text-center py-16 sm:py-20">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
                Gerçeği Anında Ortaya Çıkarın
            </h1>
            <p className="mt-4 max-w-2xl mx-auto text-lg text-gray-400">
                Gelişmiş yapay zeka ile haberlerin ve makalelerin güvenilirliğini saniyeler içinde analiz edin. Şüpheli içerikleri yapıştırın veya linkini gönderin, gerisini bize bırakın.
            </p>
        </div>
    );
};
