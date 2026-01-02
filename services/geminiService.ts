
import { GoogleGenAI } from "@google/genai";
import { AppConfig } from '../config';
import type { AnalysisResult, AnalysisInput, AnalysisType, StandardAnalysisResult, FactCheckAnalysisResult, TimelineEvent } from '../types';

if (!AppConfig.GEMINI_API_KEY || AppConfig.GEMINI_API_KEY === "AIzaSyDmhjDI4IHu1whc8QJUiw9cny98THc_i50") {
    throw new Error("Lütfen API anahtarınızı `config.ts` dosyasına girin. Google AI Studio'dan ücretsiz bir anahtar alabilirsiniz.");
}

const ai = new GoogleGenAI({ apiKey: AppConfig.GEMINI_API_KEY });

const extractJson = (text: string): object | null => {
    const jsonRegex = /```json\s*([\s\S]*?)\s*```/;
    const match = text.match(jsonRegex);
    if (match && match[1]) {
        try {
            return JSON.parse(match[1]);
        } catch (error) {
            console.error("Modelden gelen JSON ayrıştırılamadı:", error);
            try {
                // Yaygın JSON hatalarını (ör. sondaki virgüller) düzeltmeye çalış
                const fixedJson = match[1].replace(/,\s*([}\]])/g, '$1');
                return JSON.parse(fixedJson);
            } catch (e) {
                 console.error("Düzeltilmiş JSON bile ayrıştırılamadı:", e);
                return null;
            }
        }
    }
    return null;
}

const buildPrompt = (input: AnalysisInput): string => {
    const { value, analysisType } = input;
    
    if (input.type === 'video') {
        return `
            SENARYO: Sen, verilen bir videoyu ve kullanıcı istemini analiz eden bir video anlama uzmanısın.

            GÖREVİN: Videonun içeriğini, aşağıda verilen kullanıcı istemi doğrultusunda analiz etmek ve bulgularını açık, anlaşılır ve kapsamlı bir metin olarak sunmaktır. Çıktın SADECE istenen analizi içermelidir, başka bir giriş veya açıklama metni olmamalıdır.

            İSTEM:
            ---
            ${value}
            ---
        `;
    }

    switch (analysisType) {
        case 'bias':
            return `
                SENARYO: Sen, metinlerdeki siyasi, ideolojik veya diğer türdeki taraflılıkları tespit etme konusunda uzmanlaşmış, deneyimli bir medya analistisin.

                GÖREVİN: Sana verilen metni analiz ederek, içerdiği taraflılık düzeyini ve türünü belirlemek ve bulgularını detaylı bir şekilde açıklamaktır.

                ADIM ADIM SÜREÇ:
                1.  **Dili Analiz Et:** Metinde kullanılan kelimeleri, sıfatları ve fiilleri incele. Duygusal yüklü, yönlendirici veya aşağılayıcı ifadeler var mı?
                2.  **Sunum Şeklini Değerlendir:** Bilgiler dengeli bir şekilde mi sunuluyor? Farklı görüşlere eşit yer verilmiş mi, yoksa bir tarafın görüşleri mi ön plana çıkarılıyor veya görmezden geliniyor?
                3.  **Kaynakları ve Alıntıları İncele:** Metinde alıntılanan kişiler veya uzmanlar belirli bir görüşü mü temsil ediyor? Farklı bakış açılarına sahip uzmanlara yer verilmiş mi?
                4.  **Raporu Oluştur:** Analizinin sonucunu, aşağıda belirtilen JSON formatına harfiyen uyarak yapılandır.

                JSON ÇIKTI YAPISI:
                {
                  "overall_assessment": "'Yüksek Derecede Taraflı', 'Orta Derecede Taraflı', 'Düşük Derecede Taraflı' veya 'Tarafsız' (Metnin geneline dair nihai kararınız)",
                  "summary": "Analizin genel bulgularını özetleyen, akıcı ve anlaşılır bir Türkçe paragraf. Metnin neden ve nasıl taraflı olduğuna dair spesifik örnekler vererek detaylı bir açıklama yap."
                }

                İçerik:
                ---
                ${value}
                ---
            `;
        
        case 'propaganda':
             return `
                SENARYO: Sen, metinlerdeki propaganda tekniklerini ve manipülatif dil kullanımını tespit etme konusunda uzmanlaşmış bir iletişim ve psikoloji uzmanısın.

                GÖREVİN: Sana verilen metni analiz ederek, içinde kullanılan propaganda tekniklerini belirlemek ve bu tekniklerin metnin anlamını ve okuyucunun algısını nasıl etkilediğini açıklamaktır.

                ADIM ADIM SÜREÇ:
                1.  **Teknikleri Belirle:** Metni dikkatlice oku ve bilinen propaganda tekniklerini (örneğin, korkuya başvurma, slogan kullanma, genelleme yapma, karalama, tanıklığa başvurma vb.) ara.
                2.  **Örnekler Bul:** Tespit ettiğin her teknik için metinden somut örnekler bul.
                3.  **Etkiyi Değerlendir:** Bu tekniklerin, okuyucunun düşüncelerini, duygularını veya kararlarını nasıl belirli bir yöne çekmeyi amaçladığını analiz et.
                4.  **Raporu Oluştur:** Analizinin sonucunu, aşağıda belirtilen JSON formatına harfiyen uyarak yapılandır.

                JSON ÇIKTI YAPISI:
                {
                  "overall_assessment": "'Güçlü Propaganda İçeriyor', 'Orta Düzeyde Propaganda İçeriyor' veya 'Propaganda İçermiyor' (Metnin geneline dair nihai kararınız)",
                  "summary": "Analizin genel bulgularını özetleyen, akıcı ve anlaşılır bir Türkçe paragraf. Metinde hangi propaganda tekniklerinin kullanıldığını, bu tekniklere metinden örnekler vererek ve okuyucu üzerindeki potansiyel etkilerini açıklayarak detaylandır."
                }

                İçerik:
                ---
                ${value}
                ---
            `;

        case 'fact_check':
        default:
            let visualAnalysisInstructions = "";
            if (input.type === 'image') {
                visualAnalysisInstructions = "Görselin metindeki iddiaları destekleyip desteklemediğini, metinle alakasını ve bağlamını analiz et.";
                if (input.checkForAuthenticity) {
                    visualAnalysisInstructions += " EK OLARAK, görseli orijinallik açısından dikkatlice incele. Üzerinde oynama (photoshop), manipülasyon veya yapay zeka tarafından üretildiğine dair izler (örneğin, hatalı parmaklar, garip dokular, tutarsız ışıklandırma) olup olmadığını detaylıca incele. Bulgularını birleştirerek tek bir analiz metni oluştur.";
                }
            }

            const visualAnalysisSteps = input.type === 'image' 
                ? `4. **Görsel Analizi:** Sana verilen görseli AŞAĞIDAKİ ÖZEL TALİMATA göre analiz et.
                   5. **Raporu Oluştur:** Analizinin sonucunu, aşağıda belirtilen JSON formatına harfiyen uyarak yapılandır.`
                : `4. **Raporu Oluştur:** Analizinin sonucunu, aşağıda belirtilen JSON formatına harfiyen uyarak yapılandır.`;

            const visualInstructionBlock = input.type === 'image'
                ? `GÖRSEL ANALİZİ İÇİN ÖZEL TALİMAT:
                   ---
                   ${visualAnalysisInstructions}
                   ---`
                : '';
            
            const visualAnalysisJsonField = `"visual_analysis": "Görsel analizi sonuçlarını, yukarıda verilen özel talimata göre buraya yaz. Görsel yoksa bu alanı dahil etme."`;

            return `
                SENARYO: Sen, Google Arama aracını kullanarak şüpheli bilgileri ve haberleri analiz eden, son derece titiz ve şeffaf bir doğruluk kontrolü (fact-checker) uzmanısın.

                GÖREVİN: Sana verilen metni (ve varsa görseli) analiz ederek, içindeki doğrulanabilir ana iddiaları tespit etmek ve her bir iddiayı Google Arama'dan bulduğun güvenilir kanıtlara dayanarak doğrulamak, yanlışlamak veya belirsiz olarak işaretlemektir.

                ADIM ADIM SÜREÇ:
                1.  **İddiaları Ayrıştır:** Metni dikkatlice oku ve içerisindeki temel, doğrulanabilir iddiaları (kim, ne, nerede, ne zaman, neden gibi sorulara cevap veren somut ifadeler) çıkar. Yorum veya görüş bildiren cümleleri iddia olarak alma.
                2.  **Her İddiayı Araştır:** Her bir iddia için Google Arama aracını kullanarak güvenilir kaynaklardan (saygın haber ajansları, resmi kurumlar, bilimsel yayınlar vb.) kanıtlar bul.
                3.  **Karar Ver:** Topladığın kanıtlara dayanarak her bir iddianın durumunu belirle: 'Doğrulandı', 'Yanlışlandı' veya 'Doğrulanamadı'. 'Doğrulanamadı' seçeneğini sadece konu hakkında güvenilir hiçbir kaynak bulamadığında kullan.
                ${visualAnalysisSteps}

                ${visualInstructionBlock}

                ÖNEMLİ KURALLAR:
                *   **Şeffaflık:** Her iddianın kanıtı olarak, bulduğun en alakalı ve güvenilir kaynakların URL'lerini ve başlıklarını "evidence" dizisine eklemek ZORUNLUDUR. Kanıtsız iddia değerlendirmesi yapma.
                *   **Özet:** "summary" alanı, tüm analizin genel bir özetini sunmalıdır. Metnin genel olarak güvenilir olup olmadığını, hangi iddiaların doğru veya yanlış olduğunu ve nedenlerini kısaca açıklamalıdır. Bu alan, kullanıcının raporu bir bakışta anlamasını sağlamalıdır.
                *   **Tarafsızlık:** Kendi yorumunu veya bilgini ASLA katma. Tüm analizin SADECE ve SADECE Google Arama'dan bulduğun kanıtlara dayanmalıdır.
                *   **MUTLAK YASAK:** Analiz metninin ("summary" alanı) içinde ASLA [1], [2], [14] gibi köşeli parantez içinde sayısal atıflar KULLANMA. Bu kesinlikle yasaktır.

                JSON ÇIKTI YAPISI:
                {
                  "overall_assessment": "'Yüksek Olasılıkla Gerçek', 'Yüksek Olasılıkla Yanlış Bilgi', 'Karışık/Belirsiz' veya 'Görüş/Analiz' (Metnin geneline dair nihai kararınız. Eğer metin doğrulanabilir iddialar yerine çoğunlukla kişisel görüş içeriyorsa 'Görüş/Analiz' seçeneğini kullanın.)",
                  "summary": "Analizin genel bulgularını özetleyen, akıcı ve anlaşılır, 2-4 cümlelik bir Türkçe paragraf. Hangi ana iddiaların neden doğru veya yanlış olduğuna dair kısa bir genel bakış sun.",
                  "claims": [
                    {
                      "claim": "Metinden çıkarılan doğrulanabilir birinci iddia.",
                      "status": "'Doğrulandı', 'Yanlışlandı' veya 'Doğrulanamadı'",
                      "evidence": [
                        {
                          "uri": "https://kaynak1.com/haber",
                          "title": "Kaynak 1 Haber Başlığı"
                        }
                      ]
                    }
                  ],
                  ${input.type === 'image' ? visualAnalysisJsonField : ''}
                }

                İçerik:
                ---
                ${value}
                ---
            `;
    }
};

export const analyzeContentStream = async (input: AnalysisInput, onChunk: (chunk: string) => void): Promise<AnalysisResult> => {
    const prompt = buildPrompt(input);
    
    let modelName = 'gemini-2.5-flash';
    let contents: any;
    const config: any = {};

    if (input.type === 'image' && input.image) {
        contents = {
            parts: [
                { text: prompt },
                { inlineData: { mimeType: input.image.mimeType, data: input.image.data } }
            ]
        };
    } else if (input.type === 'video' && input.video) {
        modelName = 'gemini-2.5-pro';
        contents = {
             parts: [
                { text: prompt },
                { inlineData: { mimeType: input.video.mimeType, data: input.video.data } }
            ]
        };
    } else {
        contents = prompt;
    }
    
    if (input.analysisType === 'fact_check' && input.type !== 'video') {
        config.tools = [{ googleSearch: {} }];
    }

    const response = await ai.models.generateContentStream({
        model: modelName,
        contents,
        config,
    });

    let fullText = '';
    
    for await (const chunk of response) {
        const chunkText = chunk.text;
        if (chunkText) {
            fullText += chunkText;
            onChunk(chunkText);
        }
    }

    if (input.type === 'video') {
        return {
            overall_assessment: 'Video Analizi Sonucu',
            summary: fullText.trim() || "Video analizi bir sonuç döndürmedi.",
        } as StandardAnalysisResult;
    }

    const parsedJson = extractJson(fullText);

    if (!parsedJson) {
        throw new Error("Modelden geçerli bir JSON yanıtı alınamadı.");
    }
    
    const result = parsedJson as AnalysisResult;

    // Validate structure based on analysis type
    if (input.analysisType === 'fact_check' && !(result as FactCheckAnalysisResult).claims) {
        console.error("Doğruluk kontrolü JSON'u beklenen 'claims' yapısını içermiyor.", result);
        throw new Error("Model yanıtı beklenen 'claims' yapısını içermiyor.");
    }
    if ((input.analysisType === 'bias' || input.analysisType === 'propaganda') && (!result.summary || !result.overall_assessment)) {
        console.error("Standart analiz JSON'u beklenen 'summary' veya 'overall_assessment' yapısını içermiyor.", result);
        throw new Error("Model yanıtı beklenen yapıyı içermiyor.");
    }
    
    return result;
};


export const analyzeSectionInDepthStream = async (
    originalText: string,
    selectedText: string,
    onChunk: (chunk: string) => void
): Promise<void> => {
    const prompt = `
        Aşağıdaki metnin, özellikle tırnak içinde belirtilen bölümünü derinlemesine analiz et. 
        Bu bölümdeki iddiaların doğruluğunu, olası taraflılığı, kullanılan dilin inceliklerini ve alt metni ortaya çıkar. 
        Cevabını akıcı bir metin olarak, maddeleme kullanmadan ver.

        MUTLAK YASAK: Analiz metninin içinde ASLA ve KESİNLİKLE [1], [2], [14] gibi köşeli parantez içinde sayısal atıflar KULLANMA. Bu tür atıflar oluşturmak kesinlikle yasaktır.

        Orijinal Metin:
        ---
        ${originalText}
        ---

        Derinlemesine İncelenecek Bölüm:
        ---
        "${selectedText}"
        ---
    `;

    const response = await ai.models.generateContentStream({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            tools: [{ googleSearch: {} }],
        }
    });

    for await (const chunk of response) {
        const chunkText = chunk.text;
        if (chunkText) {
            onChunk(chunkText);
        }
    }
};

// --- YENİ ÖZELLİKLER İÇİN SERVİSLER ---

// 1. Olay Zaman Çizelgesi
export const generateTimeline = async (text: string): Promise<TimelineEvent[]> => {
    const prompt = `
        Aşağıdaki metni analiz et ve içinde geçen olayları kronolojik (tarih) sıraya göre çıkar.
        SADECE aşağıdaki JSON formatında bir liste döndür. Başka hiçbir metin yazma.
        Eğer kesin bir tarih yoksa, metindeki bağlama göre mantıklı bir sıralama yap (Örneğin: "Daha sonra", "Ertesi gün").

        Metin:
        ${text}

        İstenen JSON Formatı:
        [
            { "date": "10 Mayıs 2023" veya "Olaydan sonra", "event": "Olayın kısa tanımı" },
            ...
        ]
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: { responseMimeType: 'application/json' }
    });

    try {
        const result = JSON.parse(response.text || '[]');
        return Array.isArray(result) ? result : [];
    } catch (e) {
        console.error("Timeline parsing error", e);
        return [];
    }
};

// 2. Global Kaynak Taraması
export const generateGlobalPerspective = async (text: string, onChunk: (text: string) => void) => {
    const prompt = `
        Bu konuyu İngilizce global kaynaklarda (Reuters, AP, BBC, Al Jazeera, NYT vb.) araştır.
        
        GÖREVİN: Bu konunun dünya basınında nasıl ele alındığını özetle.
        - Türkiye'deki yerel anlatı ile global anlatı arasında fark var mı?
        - Dış basın olaya nasıl bakıyor?
        
        Yanıtı Türkçe olarak ver. Kaynak belirtirken parantez içinde belirt (örn: (Reuters)).
        
        Konu/Metin:
        ${text}
    `;

    const response = await ai.models.generateContentStream({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: { tools: [{ googleSearch: {} }] }
    });

    for await (const chunk of response) {
        if (chunk.text) onChunk(chunk.text);
    }
};
