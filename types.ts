
export interface AnalysisResult {
  riskLevel: 'Low Risk' | 'Moderate Concern' | 'High Priority' | 'Unknown';
  analysis: string;
  recommendation: string;
}

export interface MoleScan extends AnalysisResult {
  id: string;
  date: string;
  image: string; // base64 encoded image
}
