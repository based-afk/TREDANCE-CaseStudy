import { create } from "zustand";
import {
  Node,
  Edge,
  Connection,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  NodeChange,
  EdgeChange,
} from "@xyflow/react";
import { WorkflowNodeType, createDefaultNodeData } from "@/types/nodes";

let nodeIdCounter = 0;
export const generateNodeId = () => `node_${++nodeIdCounter}_${Date.now()}`;

// Use Record<string, unknown> for React Flow compatibility
type FlowNode = Node<Record<string, unknown>>;
type WorkflowSnapshot = { nodes: FlowNode[]; edges: Edge[] };

const HISTORY_LIMIT = 50;

const cloneSnapshot = (snapshot: WorkflowSnapshot): WorkflowSnapshot => ({
  nodes: JSON.parse(JSON.stringify(snapshot.nodes)) as FlowNode[],
  edges: JSON.parse(JSON.stringify(snapshot.edges)) as Edge[],
});

interface WorkflowState {
  nodes: FlowNode[];
  edges: Edge[];
  selectedNodeId: string | null;
  isSandboxOpen: boolean;
  historyPast: WorkflowSnapshot[];
  historyFuture: WorkflowSnapshot[];

  // Node actions
  addNode: (type: WorkflowNodeType, position: { x: number; y: number }) => void;
  updateNodeData: (nodeId: string, data: Record<string, unknown>) => void;
  deleteNode: (nodeId: string) => void;

  // Edge actions
  onConnect: (connection: Connection) => void;

  // React Flow change handlers
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;

  // Selection
  selectNode: (nodeId: string | null) => void;

  // Sandbox
  toggleSandbox: () => void;
  setSandboxOpen: (open: boolean) => void;

  // History
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;

  // Serialization
  getWorkflowPayload: () => { nodes: FlowNode[]; edges: Edge[] };
  importWorkflow: (nodes: FlowNode[], edges: Edge[]) => void;
  clearWorkflow: () => void;

  // Getters
  getSelectedNode: () => FlowNode | undefined;
}

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  nodes: [],
  edges: [],
  selectedNodeId: null,
  isSandboxOpen: false,
  historyPast: [],
  historyFuture: [],

  addNode: (type, position) => {
    const data = createDefaultNodeData(type) as unknown as Record<
      string,
      unknown
    >;
    const newNode: FlowNode = {
      id: generateNodeId(),
      type: type,
      position,
      data,
    };
    set((state) => {
      const current = cloneSnapshot({ nodes: state.nodes, edges: state.edges });
      const nextPast = [...state.historyPast, current].slice(-HISTORY_LIMIT);
      return {
        nodes: [...state.nodes, newNode],
        historyPast: nextPast,
        historyFuture: [],
      };
    });
  },

  updateNodeData: (nodeId, partialData) => {
    set((state) => {
      const current = cloneSnapshot({ nodes: state.nodes, edges: state.edges });
      const nextPast = [...state.historyPast, current].slice(-HISTORY_LIMIT);
      return {
        nodes: state.nodes.map((node) => {
          if (node.id === nodeId) {
            return {
              ...node,
              data: { ...node.data, ...partialData },
            };
          }
          return node;
        }),
        historyPast: nextPast,
        historyFuture: [],
      };
    });
  },

  deleteNode: (nodeId) => {
    set((state) => {
      const current = cloneSnapshot({ nodes: state.nodes, edges: state.edges });
      const nextPast = [...state.historyPast, current].slice(-HISTORY_LIMIT);
      return {
        nodes: state.nodes.filter((n) => n.id !== nodeId),
        edges: state.edges.filter(
          (e) => e.source !== nodeId && e.target !== nodeId,
        ),
        selectedNodeId:
          state.selectedNodeId === nodeId ? null : state.selectedNodeId,
        historyPast: nextPast,
        historyFuture: [],
      };
    });
  },

  onConnect: (connection) => {
    set((state) => {
      const current = cloneSnapshot({ nodes: state.nodes, edges: state.edges });
      const nextPast = [...state.historyPast, current].slice(-HISTORY_LIMIT);
      return {
        edges: addEdge(
          {
            ...connection,
            animated: true,
            style: { stroke: "#94a3b8", strokeWidth: 2 },
          },
          state.edges,
        ),
        historyPast: nextPast,
        historyFuture: [],
      };
    });
  },

  onNodesChange: (changes) => {
    set((state) => {
      const shouldTrack = changes.some(
        (change) =>
          change.type === "remove" ||
          change.type === "add" ||
          change.type === "replace" ||
          (change.type === "position" && !change.dragging),
      );

      if (!shouldTrack) {
        return {
          nodes: applyNodeChanges(changes, state.nodes),
        };
      }

      const current = cloneSnapshot({ nodes: state.nodes, edges: state.edges });
      const nextPast = [...state.historyPast, current].slice(-HISTORY_LIMIT);
      return {
        nodes: applyNodeChanges(changes, state.nodes),
        historyPast: nextPast,
        historyFuture: [],
      };
    });
  },

  onEdgesChange: (changes) => {
    set((state) => {
      const shouldTrack = changes.some(
        (change) =>
          change.type === "remove" ||
          change.type === "add" ||
          change.type === "replace",
      );

      if (!shouldTrack) {
        return {
          edges: applyEdgeChanges(changes, state.edges),
        };
      }

      const current = cloneSnapshot({ nodes: state.nodes, edges: state.edges });
      const nextPast = [...state.historyPast, current].slice(-HISTORY_LIMIT);
      return {
        edges: applyEdgeChanges(changes, state.edges),
        historyPast: nextPast,
        historyFuture: [],
      };
    });
  },

  selectNode: (nodeId) => {
    set({ selectedNodeId: nodeId });
  },

  toggleSandbox: () => {
    set((state) => ({ isSandboxOpen: !state.isSandboxOpen }));
  },

  setSandboxOpen: (open) => {
    set({ isSandboxOpen: open });
  },

  undo: () => {
    set((state) => {
      if (state.historyPast.length === 0) return state;

      const previous = state.historyPast[state.historyPast.length - 1];
      const current = cloneSnapshot({ nodes: state.nodes, edges: state.edges });

      return {
        nodes: previous.nodes,
        edges: previous.edges,
        historyPast: state.historyPast.slice(0, -1),
        historyFuture: [current, ...state.historyFuture].slice(
          0,
          HISTORY_LIMIT,
        ),
        selectedNodeId: null,
      };
    });
  },

  redo: () => {
    set((state) => {
      if (state.historyFuture.length === 0) return state;

      const next = state.historyFuture[0];
      const current = cloneSnapshot({ nodes: state.nodes, edges: state.edges });

      return {
        nodes: next.nodes,
        edges: next.edges,
        historyPast: [...state.historyPast, current].slice(-HISTORY_LIMIT),
        historyFuture: state.historyFuture.slice(1),
        selectedNodeId: null,
      };
    });
  },

  canUndo: () => {
    const { historyPast } = get();
    return historyPast.length > 0;
  },

  canRedo: () => {
    const { historyFuture } = get();
    return historyFuture.length > 0;
  },

  getWorkflowPayload: () => {
    const { nodes, edges } = get();
    return { nodes, edges };
  },

  importWorkflow: (nodes, edges) => {
    set((state) => {
      const current = cloneSnapshot({ nodes: state.nodes, edges: state.edges });
      const nextPast = [...state.historyPast, current].slice(-HISTORY_LIMIT);
      return {
        nodes,
        edges,
        selectedNodeId: null,
        historyPast: nextPast,
        historyFuture: [],
      };
    });
  },

  clearWorkflow: () => {
    set((state) => {
      const current = cloneSnapshot({ nodes: state.nodes, edges: state.edges });
      const nextPast = [...state.historyPast, current].slice(-HISTORY_LIMIT);
      return {
        nodes: [],
        edges: [],
        selectedNodeId: null,
        historyPast: nextPast,
        historyFuture: [],
      };
    });
  },

  getSelectedNode: () => {
    const { nodes, selectedNodeId } = get();
    return nodes.find((n) => n.id === selectedNodeId);
  },
}));
