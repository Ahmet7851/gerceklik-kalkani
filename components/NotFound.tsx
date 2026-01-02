import React from 'react';
import { Header } from './Header';
import { Footer } from './Footer';

interface NotFoundProps {
    onBack: () => void;
}

export const NotFound: React.FC<NotFoundProps> = ({ onBack }) => {
    return (
        <div className="flex flex-col min-h-screen text-gray-900 dark:text-gray-100">
            <Header />
            <main className="flex-grow container mx-auto px-4 py-8 md:py-16 flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-4xl font-bold text-gray-200">404</h1>
                    <p className="text-xl text-gray-400 mt-2">Rapor Bulunamadı</p>
                    <p className="text-gray-500 mt-4">
                        Aradığınız analiz raporu mevcut değil veya silinmiş olabilir.
                    </p>
                    <button
                        onClick={onBack}
                        className="mt-8 px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
                    >
                        Ana Sayfaya Dön
                    </button>
                </div>
            </main>
            <Footer />
        </div>
    );
};