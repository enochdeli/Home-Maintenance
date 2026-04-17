export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  dueDate?: string;
  status: 'pending' | 'completed' | 'overdue';
  category: string;
  frequency: string;
  difficulty: 'easy' | 'medium' | 'hard';
  estCost: string;
  estDuration: string;
  tools: string[];
  steps: string[];
  icon: string;
  imageUrl?: string;
}

export interface ScanResult {
  id: string;
  timestamp: string;
  title: string;
  severity: Priority;
  location: string;
  estCost: string;
  reliability: number;
  description: string;
  suggestedFixes: {
    title: string;
    description: string;
  }[];
  thumbnail?: string;
  // AI output fields (legacy mapping)
  issue?: string;
  recommendation?: string;
  urgency?: string;
  estimatedCost?: string;
  confidence?: number;
}

export interface Appliance {
  id: string;
  name: string;
  type: string;
  brand?: string;
  lastService?: string;
  status: 'optimal' | 'warning' | 'critical';
  lastMaintained?: string;
  nextScheduled?: string;
}

export interface HomeInfo {
  type: string;
  size: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  suggestedAction?: {
    type: 'task';
    task: Partial<Task>;
  };
}
