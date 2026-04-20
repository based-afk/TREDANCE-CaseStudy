// ─── Mock API Types ──────────────────────────────────────

export interface AutomationAction {
  id: string;
  label: string;
  params: string[];
}

export interface SimulateRequest {
  nodes: Array<{
    id: string;
    type: string;
    data: Record<string, unknown>;
  }>;
  edges: Array<{
    source: string;
    target: string;
  }>;
}

export interface SimulateStepResponse {
  nodeId: string;
  nodeTitle: string;
  nodeType: string;
  status: 'success' | 'failed' | 'skipped';
  message: string;
  timestamp: string;
  duration: number;
}

export interface SimulateResponse {
  success: boolean;
  steps: SimulateStepResponse[];
  totalDuration: number;
  errors: string[];
}
