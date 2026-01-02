
import React, { useRef, useEffect, useState } from 'react';
import type { AnalysisRecord } from '../types';
import { XMarkIcon } from './icons/XMarkIcon';
import { DownloadIcon } from './icons/DownloadIcon';

interface VerdictCardModalProps {
    isOpen: boolean;
    onClose: () => void;
    record: AnalysisRecord;
}

// Yardımcı: Yuvarlak dikdörtgen çizimi
const roundRect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
    if (w < 2 * r) r = w / 2;
    if (h < 2 * r) r = h / 2;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    return ctx;
};

// Yardımcı: Metin Sarma (Word Wrap) - Satır sayısını kontrol eder
const wrapText = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number, maxLines: number = 6) => {
    const words = text.split(' ');
    let line = '';
    let currentY = y;
    let linesDrawn = 0;

    for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' ';
        const metrics = ctx.measureText(testLine);
        const testWidth = metrics.width;
        if (testWidth > maxWidth && n > 0) {
            ctx.fillText(line, x, currentY);
            line = words[n] + ' ';
            currentY += lineHeight;
            linesDrawn++;
            if (linesDrawn >= maxLines) {
                line = '... (Devamı raporda)';
                break;
            }
        } else {
            line = testLine;
        }
    }
    ctx.fillText(line, x, currentY);
};

export const VerdictCardModal: React.FC<VerdictCardModalProps> = ({ isOpen, onClose, record }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isLoading, setIsLoading] = useState(true);

    const assessment = record.result.overall_assessment;
    let themeColor = '#6b7280'; // gray
    let verdictTitle = 'BELİRSİZ';
    let iconType: 'check' | 'cross' | 'question' | 'info' = 'question';
    
    // Renk ve İkon Belirleme
    if (assessment.includes('Yanlış') || assessment.includes('Sahte') || assessment.includes('Yalan')) {
        themeColor = '#ef4444'; // red-500
        verdictTitle = 'YANLIŞ BİLGİ';
        iconType = 'cross';
    } else if (assessment.includes('Gerçek') || assessment.includes('Doğru')) {
        themeColor = '#10b981'; // emerald-500
        verdictTitle = 'DOĞRULANDI';
        iconType = 'check';
    } else if (assessment.includes('Taraflı')) {
        themeColor = '#f97316'; // orange-500
        verdictTitle = 'TARAFLI İÇERİK';
        iconType = 'info';
    } else if (assessment.includes('Görüş')) {
        themeColor = '#3b82f6'; // blue-500
        verdictTitle = 'GÖRÜŞ / ANALİZ';
        iconType = 'info';
    } else {
        themeColor = '#eab308'; // yellow-500
        verdictTitle = 'BELİRSİZ';
        iconType = 'question';
    }

    useEffect(() => {
        if (isOpen && canvasRef.current) {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            // --- CANVAS AYARLARI ---
            canvas.width = 1080;
            canvas.height = 1080;
            const w = canvas.width;
            const h = canvas.height;
            const centerX = w / 2;

            // 1. ARKA PLAN (Koyu Tema)
            ctx.fillStyle = '#0f172a'; // slate-900
            ctx.fillRect(0, 0, w, h);

            // Hafif Gürültü/Doku Efekti (Opsiyonel, basit grid)
            ctx.strokeStyle = '#1e293b'; // slate-800
            ctx.lineWidth = 2;
            const gridSize = 80;
            for (let i = 0; i < w; i += gridSize) {
                ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
            }

            // 2. KART GÖVDESİ (Merkezi Kart)
            const cardW = 920;
            const cardH = 920;
            const cardX = (w - cardW) / 2;
            const cardY = (h - cardH) / 2;

            ctx.shadowColor = 'rgba(0,0,0,0.5)';
            ctx.shadowBlur = 50;
            ctx.shadowOffsetY = 20;
            
            ctx.fillStyle = '#1e293b'; // slate-800
            roundRect(ctx, cardX, cardY, cardW, cardH, 40);
            ctx.fill();
            ctx.shadowColor = 'transparent'; // Gölgeyi sıfırla

            // Kart Kenarlığı
            ctx.strokeStyle = 'rgba(255,255,255,0.1)';
            ctx.lineWidth = 2;
            roundRect(ctx, cardX, cardY, cardW, cardH, 40);
            ctx.stroke();

            // 3. RENKLİ ÜST ŞERİT (Durum Rengi)
            ctx.save();
            ctx.beginPath();
            // Sadece üst köşeleri yuvarla
            ctx.moveTo(cardX + 40, cardY);
            ctx.lineTo(cardX + cardW - 40, cardY);
            ctx.quadraticCurveTo(cardX + cardW, cardY, cardX + cardW, cardY + 40);
            ctx.lineTo(cardX + cardW, cardY + 280); // Şerit yüksekliği
            ctx.lineTo(cardX, cardY + 280);
            ctx.lineTo(cardX, cardY + 40);
            ctx.quadraticCurveTo(cardX, cardY, cardX + 40, cardY);
            ctx.closePath();
            
            // Degrade Dolgu
            const gradient = ctx.createLinearGradient(cardX, cardY, cardX, cardY + 280);
            gradient.addColorStop(0, themeColor);
            gradient.addColorStop(1, themeColor + 'DD'); // Biraz daha koyu
            ctx.fillStyle = gradient;
            ctx.fill();
            ctx.restore();

            // 4. İKON VE BAŞLIK (Üst Şerit İçinde)
            
            // İkon Çizimi (Vektörel Yollar)
            ctx.fillStyle = '#FFFFFF';
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 12;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            
            const iconSize = 100;
            const iconY = cardY + 110;

            ctx.beginPath();
            if (iconType === 'check') {
                // Checkmark
                ctx.moveTo(centerX - 40, iconY);
                ctx.lineTo(centerX - 10, iconY + 30);
                ctx.lineTo(centerX + 40, iconY - 40);
                ctx.stroke();
            } else if (iconType === 'cross') {
                // X Mark
                ctx.moveTo(centerX - 30, iconY - 30);
                ctx.lineTo(centerX + 30, iconY + 30);
                ctx.moveTo(centerX + 30, iconY - 30);
                ctx.lineTo(centerX - 30, iconY + 30);
                ctx.stroke();
            } else if (iconType === 'question') {
                // Question Mark (Basit çizim)
                ctx.font = 'bold 100px Poppins, sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('?', centerX, iconY);
            } else {
                // Info (i)
                ctx.font = 'bold 100px Poppins, sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('i', centerX, iconY);
            }

            // Sonuç Başlığı (DOĞRULANDI vs.)
            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 64px Poppins, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            // Gölge ekle ki okunsun
            ctx.shadowColor = 'rgba(0,0,0,0.3)';
            ctx.shadowBlur = 10;
            ctx.fillText(verdictTitle, centerX, cardY + 210);
            ctx.shadowColor = 'transparent';

            // 5. İÇERİK ÖZETİ (Kartın Alt Kısmı)
            
            // "ANALİZ ÖZETİ" Etiketi
            ctx.fillStyle = '#94a3b8'; // slate-400
            ctx.font = '600 24px Poppins, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText('ANALİZ ÖZETİ', cardX + 60, cardY + 350);

            // Özet Metni
            ctx.fillStyle = '#e2e8f0'; // slate-200
            ctx.font = '40px Poppins, sans-serif'; // Daha okunaklı boyut
            const cleanSummary = record.result.summary.replace(/\*\*/g, '').replace(/\[.*?\]/g, ''); 
            // wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines)
            wrapText(ctx, cleanSummary, cardX + 60, cardY + 410, cardW - 120, 60, 6);

            // 6. ALT BİLGİ (Footer) - Çizgi ile ayır
            const footerY = cardY + cardH - 140;
            
            ctx.strokeStyle = 'rgba(255,255,255,0.1)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(cardX + 40, footerY);
            ctx.lineTo(cardX + cardW - 40, footerY);
            ctx.stroke();

            // Logo / Marka İsmi
            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 32px Poppins, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText('GERÇEKLİK KALKANI', cardX + 60, footerY + 70);

            // Tarih
            ctx.fillStyle = '#94a3b8'; // slate-400
            ctx.font = '28px Poppins, sans-serif';
            ctx.textAlign = 'right';
            const date = new Date(record.timestamp).toLocaleDateString('tr-TR');
            ctx.fillText(date, cardX + cardW - 60, footerY + 70);

            setIsLoading(false);
        }
    }, [isOpen, record, themeColor, verdictTitle, iconType]);

    const handleDownload = () => {
        if (canvasRef.current) {
            const link = document.createElement('a');
            link.download = `kanit-karti-${record.id.substring(0,8)}.png`;
            link.href = canvasRef.current.toDataURL('image/png');
            link.click();
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
            <div className="bg-gray-900 border border-white/10 rounded-2xl flex flex-col items-center p-6 shadow-2xl max-w-lg w-full" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between w-full mb-4">
                    <h3 className="text-xl font-bold text-gray-100 flex items-center gap-2">
                        Kanıt Kartı Önizleme
                    </h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors bg-white/5 p-1 rounded-full"><XMarkIcon /></button>
                </div>
                
                <div className="relative w-full aspect-square bg-gray-950 rounded-xl overflow-hidden mb-6 border border-white/10 shadow-inner group">
                    <canvas ref={canvasRef} className="w-full h-full object-contain" />
                    {isLoading && (
                        <div className="absolute inset-0 flex items-center justify-center bg-gray-900 text-gray-400">
                            Kart Oluşturuluyor...
                        </div>
                    )}
                </div>

                <button 
                    onClick={handleDownload}
                    className="flex items-center gap-2 px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all w-full justify-center shadow-lg shadow-blue-600/20 active:scale-95"
                >
                    <DownloadIcon />
                    Görseli İndir (Instagram/Twitter)
                </button>
            </div>
        </div>
    );
};
