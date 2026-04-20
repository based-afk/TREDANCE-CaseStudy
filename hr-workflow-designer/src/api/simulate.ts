import { SimulateResponse } from './types';
import { Node, Edge } from '@xyflow/react';

interface GraphNode {
  id: string;
  type: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any;
  children: string[];
}

function buildAdjacencyList(nodes: Node[], edges: Edge[]): Map<string, GraphNode> {
  const graph = new Map<string, GraphNode>();
  nodes.forEach((node) => {
    graph.set(node.id, {
      id: node.id,
      type: (node.data as Record<string, unknown>).type as string,
      data: node.data,
      children: [],
    });
  });
  edges.forEach((edge) => {
    const parent = graph.get(edge.source);
    if (parent) {
      parent.children.push(edge.target);
    }
  });
  return graph;
}

function detectCycles(graph: Map<string, GraphNode>): boolean {
  const visited = new Set<string>();
  const recStack = new Set<string>();

  function dfs(nodeId: string): boolean {
    visited.add(nodeId);
    recStack.add(nodeId);
    const node = graph.get(nodeId);
    if (node) {
      for (const child of node.children) {
        if (!visited.has(child) && dfs(child)) return true;
        if (recStack.has(child)) return true;
      }
    }
    recStack.delete(nodeId);
    return false;
  }

  for (const nodeId of graph.keys()) {
    if (!visited.has(nodeId) && dfs(nodeId)) return true;
  }
  return false;
}

export const simulateWorkflow = async (
  nodes: Node[],
  edges: Edge[]
): Promise<SimulateResponse> => {
  await new Promise((resolve) => setTimeout(resolve, 800));

  const errors: string[] = [];
  const graph = buildAdjacencyList(nodes, edges);

  // Validation
  const startNodes = nodes.filter((n) => (n.data as Record<string, unknown>).type === 'start');
  const endNodes = nodes.filter((n) => (n.data as Record<string, unknown>).type === 'end');

  if (startNodes.length === 0) errors.push('No Start Node found. Workflow must have a Start Node.');
  if (startNodes.length > 1) errors.push('Multiple Start Nodes found. Only one is allowed.');
  if (endNodes.length === 0) errors.push('No End Node found. Workflow must have an End Node.');
  if (detectCycles(graph)) errors.push('Cycle detected in workflow. Workflows must be acyclic.');

  // Check for disconnected nodes
  const allConnectedNodeIds = new Set<string>();
  edges.forEach((e) => {
    allConnectedNodeIds.add(e.source);
    allConnectedNodeIds.add(e.target);
  });
  nodes.forEach((n) => {
    if (!allConnectedNodeIds.has(n.id) && nodes.length > 1) {
      const d = n.data as Record<string, unknown>;
      errors.push(`Node "${d.title || n.id}" is disconnected.`);
    }
  });

  if (errors.length > 0) {
    return { success: false, steps: [], totalDuration: 0, errors };
  }

  // BFS Traverse from start
  const startId = startNodes[0].id;
  const visited = new Set<string>();
  const queue: string[] = [startId];
  const steps: SimulateResponse['steps'] = [];
  let stepTime = 0;

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    if (visited.has(currentId)) continue;
    visited.add(currentId);

    const gNode = graph.get(currentId);
    if (!gNode) continue;

    const duration = Math.floor(Math.random() * 2000) + 500;
    stepTime += duration;
    const d = gNode.data as Record<string, unknown>;
    const nodeType = d.type as string;
    const nodeTitle = (d.title as string) || 'Untitled';

    let message = '';

    switch (nodeType) {
      case 'start':
        message = `Workflow started: "${nodeTitle}"`;
        break;
      case 'task':
        message = `Task "${nodeTitle}" assigned to ${d.assignee || 'Unassigned'}`;
        break;
      case 'approval':
        message = `Approval "${nodeTitle}" — Approver: ${d.approverRole || 'Not set'}`;
        if ((d.autoApproveThreshold as number) > 0) {
          message += ` (auto-approved, threshold: ${d.autoApproveThreshold})`;
        }
        break;
      case 'automatedStep':
        message = `Executing automated action: "${d.actionLabel || d.actionId || 'Not configured'}"`;
        break;
      case 'end':
        message = (d.endMessage as string) || 'Workflow completed';
        break;
    }

    steps.push({
      nodeId: currentId,
      nodeTitle,
      nodeType,
      status: 'success',
      message,
      timestamp: new Date(Date.now() + stepTime).toISOString(),
      duration,
    });

    for (const childId of gNode.children) {
      if (!visited.has(childId)) {
        queue.push(childId);
      }
    }
  }

  // Check all nodes visited
  const unvisited = nodes.filter((n) => !visited.has(n.id));
  if (unvisited.length > 0) {
    unvisited.forEach((n) => {
      const d = n.data as Record<string, unknown>;
      errors.push(`Node "${d.title || n.id}" is unreachable from Start.`);
    });
  }

  return {
    success: errors.length === 0,
    steps,
    totalDuration: stepTime,
    errors,
  };
};
