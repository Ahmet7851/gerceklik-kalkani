import React from 'react';

export const Footer: React.FC = () => {
    return (
        <footer className="bg-transparent mt-auto">
            <div className="container mx-auto px-4 py-6 border-t border-white/10">
                <p className="text-center text-xs text-gray-500">
                    Google Gemini tarafından desteklenmektedir. Bu yapay zeka aracı bilgilendirme amaçlıdır ve doğruluğu garanti etmez.
                    <br />
                    Bilgileri her zaman birden fazla güvenilir kaynaktan doğrulayın.
                </p>
            </div>
        </footer>
    );
};