import type { TrendTopic } from '../types';

// Linkleri ve içerikleri %100 tutarlı, kalıcı ve doğrulanabilir kaynaklar.
// ID'ler React render güncellemesini zorlamak için değiştirildi (1000+ serisi).
export const mockTrends: TrendTopic[] = [
    {
        id: 1001,
        title: "Lozan Antlaşması 2023'te Bitiyor mu?",
        summary: "Lozan Antlaşması'nın 100. yılında sona ereceği ve gizli maddelerin (bor, petrol vb.) açıklanacağı iddiası.",
        fullContent: "Türkiye'de yaygın bir şehir efsanesi olan 'Lozan'ın gizli maddeleri' iddiasına göre, antlaşma 2023 yılında sona erecek ve Türkiye yeraltı kaynaklarını çıkarmaya başlayabilecektir. Ancak antlaşma metninde bir süre sınırı yoktur ve gizli madde bulunmamaktadır.",
        sourceUrl: "https://www.bbc.com/turkce/haberler-turkiye-40697964",
        lastUpdated: new Date().toISOString(),
        totalAnalyzed: 2540,
        distribution: { yalan: 90, gercek: 5, belirsiz: 5 },
        relatedNews: [
            { title: "BBC Türkçe: Lozan'ın 100. Yılı ve Efsaneler", uri: "https://www.bbc.com/turkce/haberler-turkiye-40697964" }
        ]
    },
    {
        id: 1002,
        title: "Beynimizin Sadece %10'unu mu Kullanıyoruz?",
        summary: "İnsanların beyin kapasitelerinin sadece %10'unu kullandığına dair popüler inanış bilimsel olarak yanlıştır.",
        fullContent: "Nörolojik görüntüleme teknikleri (fMRI, PET), beynin tamamının aktif olduğunu ve gün içinde farklı bölgelerin sürekli kullanıldığını göstermektedir. %10 efsanesi, 19. yüzyıldaki bazı psikolojik teorilerin yanlış yorumlanmasına dayanır.",
        sourceUrl: "https://evrimagaci.org/beynimizin-yuzde-kacini-kullaniyoruz-yuzde-10-efsanesinin-kokeni-ve-gercekler-476",
        lastUpdated: new Date(Date.now() - 3600 * 1000).toISOString(),
        totalAnalyzed: 1200,
        distribution: { yalan: 95, gercek: 0, belirsiz: 5 },
        relatedNews: [
            { title: "Evrim Ağacı: %10 Efsanesinin Kökeni", uri: "https://evrimagaci.org/beynimizin-yuzde-kacini-kullaniyoruz-yuzde-10-efsanesinin-kokeni-ve-gercekler-476" }
        ]
    },
    {
        id: 1003,
        title: "Bermuda Şeytan Üçgeni Gizemi",
        summary: "Atlantik Okyanusu'ndaki bu bölgede gemi ve uçakların açıklanamaz şekilde kaybolduğu iddiası.",
        fullContent: "Bermuda Şeytan Üçgeni'nde kaybolan gemi ve uçak sayısının, dünyanın diğer yoğun bölgelerinden istatistiksel olarak bir farkı yoktur. Sigorta şirketleri (Lloyd's of London) bu bölge için ekstra prim talep etmez. Olaylar genellikle hava koşulları ve insan hatasıyla açıklanır.",
        sourceUrl: "https://tr.wikipedia.org/wiki/Bermuda_%C5%9Seytan_%C3%9C%C3%A7geni",
        lastUpdated: new Date(Date.now() - 7200 * 1000).toISOString(),
        totalAnalyzed: 850,
        distribution: { yalan: 80, gercek: 5, belirsiz: 15 },
        relatedNews: [
             { title: "Wikipedia: Bermuda Şeytan Üçgeni", uri: "https://tr.wikipedia.org/wiki/Bermuda_%C5%9Seytan_%C3%9C%C3%A7geni" }
        ]
    },
    {
        id: 1004,
        title: "Soğuk Havada Hasta Olur muyuz?",
        summary: "Soğuk havanın doğrudan gribe veya nezleye neden olduğu inancı yaygındır ancak hastalıkların sebebi virüslerdir.",
        fullContent: "Soğuk hava tek başına hasta etmez. Ancak soğuk hava, virüslerin (Rhinovirus gibi) burun boşluğunda daha rahat çoğalmasına zemin hazırlayabilir ve insanlar soğuk havalarda kapalı alanlarda daha çok vakit geçirdiği için bulaş riski artar. Yani neden soğuk değil, virüslerdir.",
        sourceUrl: "https://www.florence.com.tr/soguk-havalar-hasta-eder-mi",
        lastUpdated: new Date(Date.now() - 86400 * 1000).toISOString(),
        totalAnalyzed: 600,
        distribution: { yalan: 40, gercek: 40, belirsiz: 20 },
        relatedNews: [
            { title: "Florence Nightingale: Soğuk Hava ve Hastalık", uri: "https://www.florence.com.tr/soguk-havalar-hasta-eder-mi" }
        ]
    }
];