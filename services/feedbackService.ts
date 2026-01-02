import type { AnalysisRecord, FactCheckAnalysisResult } from '../types';

/**
 * Simulates sending user feedback to a backend for collection.
 * In a real application, this would be an HTTP POST request to an API endpoint.
 * The collected data is invaluable for fine-tuning the AI model.
 *
 * @param record The full analysis record, including the new feedback.
 * @param feedback The user's feedback ('correct' or 'incorrect').
 */
export const submitFeedback = async (record: AnalysisRecord, feedback: 'correct' | 'incorrect'): Promise<void> => {
  console.log('--- Geri Bildirim Simülasyonu ---');
  console.log(`Rapor ID: ${record.id}`);
  console.log(`Analiz Türü: ${record.input.analysisType}`);
  console.log(`Kullanıcı Geri Bildirimi: ${feedback}`);
  console.log('Bu veri, gelecekteki YZ modelini iyileştirmek için bir veritabanına gönderilecektir.');
  
  const payload: any = {
    input: record.input,
    overall_assessment: record.result.overall_assessment,
    userFeedback: record.feedback,
  };

  if ('claims' in record.result) {
    payload.claims = (record.result as FactCheckAnalysisResult).claims.map(c => ({ claim: c.claim, status: c.status }));
  } else {
    payload.summary = record.result.summary;
  }

  console.log('Gönderilen Veri:', payload);
  
  console.log('---------------------------------');

  // Simulate network delay
  return new Promise(resolve => setTimeout(resolve, 500));
};