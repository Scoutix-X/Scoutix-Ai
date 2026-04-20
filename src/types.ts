export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}

export interface SystemStatus {
  memoryLoad: number;
  tokensPerSec: number;
  neuralSync: number;
}
