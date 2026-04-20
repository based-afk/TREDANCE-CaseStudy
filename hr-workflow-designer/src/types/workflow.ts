import { Node, Edge } from '@xyflow/react';

export type WorkflowNode = Node<Record<string, unknown>>;
export type WorkflowEdge = Edge;

export interface SimulationStep {
  nodeId: string;
  nodeTitle: string;
  nodeType: string;
  status: 'success' | 'failed' | 'skipped' | 'pending';
  message: string;
  timestamp: string;
  duration: number;
}

export interface SimulationResult {
  success: boolean;
  steps: SimulationStep[];
  totalDuration: number;
  errors: string[];
}

export interface ValidationError {
  nodeId?: string;
  message: string;
  severity: 'error' | 'warning';
}

export interface WorkflowPayload {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}
