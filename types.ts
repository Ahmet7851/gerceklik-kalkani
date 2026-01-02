
export type AnalysisType = 'fact_check' | 'bias' | 'propaganda';

export interface Source {
  uri: string;
  title: string;
}

export interface Claim {
  claim: string;
  status: 'Doğrulandı' | 'Yanlışlandı' | 'Doğrulanamadı';
  evidence: Source[];
}

export interface FactCheckAnalysisResult {
  overall_assessment: 'Yüksek Olasılıkla Gerçek' | 'Yüksek Olasılıkla Yanlış Bilgi' | 'Karışık/Belirsiz' | 'Görüş/Analiz';
  summary: string;
  claims: Claim[];
  visual_analysis?: string;
}

export interface StandardAnalysisResult {
    overall_assessment: string;
    summary: string;
}

export type AnalysisResult = FactCheckAnalysisResult | StandardAnalysisResult;


export interface AnalysisInput {
    type: 'text' | 'url' | 'image' | 'video';
    value: string;
    analysisType: AnalysisType;
    checkForAuthenticity?: boolean;
    image?: {
        data: string;
        mimeType: string;
        fileName?: string;
    };
    video?: {
        data: string;
        mimeType: string;
        fileName?: string;
    };
}

export interface AnalysisRecord {
    id: string;
    timestamp: string;
    input: AnalysisInput;
    result: AnalysisResult;
    feedback?: 'correct' | 'incorrect';
}

// FIX: Made distribution optional for raw news items and added fullContent for analysis autofill.
export interface TrendTopic {
  id: number;
  title: string;
  summary: string;
  fullContent?: string; // Metin analizi için kullanılacak ham içerik
  sourceUrl?: string; // Haberin ana kaynağına giden link
  lastUpdated: string;
  totalAnalyzed: number;
  distribution?: {
    yalan: number;
    gercek: number;
    belirsiz: number;
  };
  relatedNews?: {
      title: string;
      uri: string;
  }[];
}

export interface TimelineEvent {
    date: string;
    event: string;
}
