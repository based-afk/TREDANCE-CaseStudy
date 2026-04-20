import { ValidationError } from '@/types/workflow';
import { Node, Edge } from '@xyflow/react';

export function validateWorkflow(
  nodes: Node[],
  edges: Edge[]
): ValidationError[] {
  const errors: ValidationError[] = [];

  const startNodes = nodes.filter((n) => (n.data as Record<string, unknown>).type === 'start');
  const endNodes = nodes.filter((n) => (n.data as Record<string, unknown>).type === 'end');

  if (startNodes.length === 0) {
    errors.push({ message: 'Workflow must have a Start Node.', severity: 'error' });
  }
  if (startNodes.length > 1) {
    startNodes.slice(1).forEach((n) => {
      errors.push({ nodeId: n.id, message: 'Only one Start Node is allowed.', severity: 'error' });
    });
  }
  if (endNodes.length === 0) {
    errors.push({ message: 'Workflow must have an End Node.', severity: 'error' });
  }

  // Check disconnected nodes
  const connectedIds = new Set<string>();
  edges.forEach((e) => {
    connectedIds.add(e.source);
    connectedIds.add(e.target);
  });
  if (nodes.length > 1) {
    nodes.forEach((n) => {
      if (!connectedIds.has(n.id)) {
        const d = n.data as Record<string, unknown>;
        errors.push({
          nodeId: n.id,
          message: `"${d.title || n.id}" is not connected.`,
          severity: 'warning',
        });
      }
    });
  }

  // Check for nodes with no outgoing edges (except End)
  nodes.forEach((n) => {
    const d = n.data as Record<string, unknown>;
    if (d.type !== 'end') {
      const hasOutgoing = edges.some((e) => e.source === n.id);
      if (!hasOutgoing && connectedIds.has(n.id)) {
        errors.push({
          nodeId: n.id,
          message: `"${d.title || n.id}" has no outgoing connection.`,
          severity: 'warning',
        });
      }
    }
  });

  // Check Start must be first (no incoming edges)
  startNodes.forEach((n) => {
    const hasIncoming = edges.some((e) => e.target === n.id);
    if (hasIncoming) {
      errors.push({
        nodeId: n.id,
        message: 'Start Node must not have incoming connections.',
        severity: 'error',
      });
    }
  });

  // Cycle detection
  const adjList = new Map<string, string[]>();
  nodes.forEach((n) => adjList.set(n.id, []));
  edges.forEach((e) => {
    adjList.get(e.source)?.push(e.target);
  });

  const visited = new Set<string>();
  const recStack = new Set<string>();

  function hasCycle(nodeId: string): boolean {
    visited.add(nodeId);
    recStack.add(nodeId);
    for (const neighbor of adjList.get(nodeId) || []) {
      if (!visited.has(neighbor) && hasCycle(neighbor)) return true;
      if (recStack.has(neighbor)) return true;
    }
    recStack.delete(nodeId);
    return false;
  }

  for (const nodeId of adjList.keys()) {
    if (!visited.has(nodeId) && hasCycle(nodeId)) {
      errors.push({ message: 'Cycle detected in workflow. Workflows must be acyclic (DAG).', severity: 'error' });
      break;
    }
  }

  return errors;
}
