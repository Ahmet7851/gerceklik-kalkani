import React from 'react';
import { InputIcon } from './icons/InputIcon';
import { CpuChipIcon } from './icons/CpuChipIcon';
import { ChartBarIcon } from './icons/ChartBarIcon';

const Step: React.FC<{ icon: React.ReactNode; title: string; description: string; }> = ({ icon, title, description }) => {
    return (
        <div className="flex flex-col items-center text-center p-4">
            <div className="flex items-center justify-center w-16 h-16 mb-4 rounded-full bg-white/10 text-blue-400">
                {icon}
            </div>
            <h3 className="mb-2 text-xl font-bold text-gray-200">{title}</h3>
            <p className="text-gray-400">{description}</p>
        </div>
    );
};

export const HowItWorks: React.FC = () => {
    return (
        <div className="pt-24 sm:pt-32">
            <div className="max-w-5xl mx-auto px-4">
                <div className="text-center mb-12">
                     <h2 className="text-3xl font-bold tracking-tight text-gray-200 sm:text-4xl">Sadece 3 Basit Adım</h2>
                     <p className="mt-4 text-lg text-gray-400">
                         Analiz sürecimiz hızlı, şeffaf ve güçlüdür.
                     </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <Step 
                        icon={<InputIcon />}
                        title="1. İçeriği Girin"
                        description="Analiz etmek istediğiniz haber metnini yapıştırın veya makalenin URL'sini girin."
                    />
                    <Step 
                        icon={<CpuChipIcon />}
                        title="2. YZ Analiz Etsin"
                        description="Yapay zekamız içeriği, güvenilir kaynaklarla karşılaştırır ve potanssiyel tutarsızlıkları tarar."
                    />
                    <Step 
                        icon={<ChartBarIcon />}
                        title="3. Sonucu Alın"
                        description="Detaylı bir açıklama, güven skoru ve kararı etkileyen anahtar göstergelerle birlikte anında bir rapor alın."
                    />
                </div>
            </div>
        </div>
    );
};
