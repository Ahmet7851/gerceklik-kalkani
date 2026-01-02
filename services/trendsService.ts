import type { AnalysisRecord, TrendTopic } from '../types';

// Helper to determine category from assessment string
const getCategory = (assessment: string): 'yalan' | 'gercek' | 'belirsiz' => {
    const lower = assessment.toLowerCase();
    if (lower.includes('yanlış') || lower.includes('sahte') || lower.includes('manipüle') || lower.includes('propaganda') || lower.includes('taraflı')) {
        return 'yalan';
    }
    if (lower.includes('gerçek') || lower.includes('doğru')) {
        return 'gercek';
    }
    return 'belirsiz';
};

// Kişisel Geçmişten İstatistik Üretir
export const generatePersonalStats = (history: AnalysisRecord[]): TrendTopic[] => {
    if (!history || history.length === 0) return [];

    const trends: TrendTopic[] = [];

    // 1. GENEL İSTATİSTİK KARTI (Tüm geçmişin özeti)
    let totalYalan = 0;
    let totalGercek = 0;
    let totalBelirsiz = 0;

    history.forEach(record => {
        const cat = getCategory(record.result.overall_assessment);
        if (cat === 'yalan') totalYalan++;
        else if (cat === 'gercek') totalGercek++;
        else totalBelirsiz++;
    });

    trends.push({
        id: 0,
        title: "Kişisel Doğruluk Karneniz",
        summary: `Şu ana kadar toplam ${history.length} analiz yaptınız. Yaptığınız analizlerin %${Math.round((totalYalan/history.length)*100)}'i şüpheli veya yanlış bilgi içeriyordu. İşte dijital medya okuryazarlığı özetiniz.`,
        lastUpdated: new Date().toISOString(),
        totalAnalyzed: history.length,
        distribution: {
            yalan: totalYalan,
            gercek: totalGercek,
            belirsiz: totalBelirsiz
        },
        relatedNews: [] 
    });

    // 2. SON ANALİZLER (Kişisel Geçmiş)
    const recentRecords = history.slice(0, 10); 

    recentRecords.forEach((record, index) => {
        const cat = getCategory(record.result.overall_assessment);
        
        const distribution = {
            yalan: cat === 'yalan' ? 100 : 0,
            gercek: cat === 'gercek' ? 100 : 0,
            belirsiz: cat === 'belirsiz' ? 100 : 0
        };

        // Başlık oluşturma
        let title = "İsimsiz Analiz";
        if (record.input.type === 'url') {
            try {
                title = new URL(record.input.value).hostname + " Analizi";
            } catch { title = record.input.value; }
        } else if (record.input.type === 'image' && record.input.image?.fileName) {
            title = `Görsel: ${record.input.image.fileName}`;
        } else if (record.input.type === 'video' && record.input.video?.fileName) {
            title = `Video: ${record.input.video.fileName}`;
        } else {
            title = record.input.value.substring(0, 50) + (record.input.value.length > 50 ? '...' : '');
        }

        trends.push({
            id: index + 1, 
            title: title,
            summary: record.result.summary,
            lastUpdated: record.timestamp,
            totalAnalyzed: 1,
            distribution: distribution,
            relatedNews: [] // Kişisel analizlerde genel haber linki olmaz
        });
    });

    return trends;
};

// Global trend servisi kaldırıldı.