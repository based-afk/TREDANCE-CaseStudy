"use client";

import React, { useCallback, useMemo, useRef } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  ReactFlowInstance,
  Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { useWorkflowStore } from "@/store/workflowStore";
import { nodeTypes } from "@/components/Nodes/nodeRegistry";
import { WorkflowNodeType, NODE_TYPE_CONFIG } from "@/types/nodes";
import { validateWorkflow } from "@/utils/validation";

export default function WorkflowCanvas() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const reactFlowInstance = useRef<ReactFlowInstance | null>(null);

  const nodes = useWorkflowStore((s) => s.nodes);
  const edges = useWorkflowStore((s) => s.edges);
  const onNodesChange = useWorkflowStore((s) => s.onNodesChange);
  const onEdgesChange = useWorkflowStore((s) => s.onEdgesChange);
  const onConnect = useWorkflowStore((s) => s.onConnect);
  const addNode = useWorkflowStore((s) => s.addNode);
  const selectNode = useWorkflowStore((s) => s.selectNode);

  const nodeValidationClassMap = useMemo(() => {
    const errors = validateWorkflow(nodes, edges);
    const map = new Map<
      string,
      "node-validation-error" | "node-validation-warning"
    >();

    for (const error of errors) {
      if (!error.nodeId) continue;
      if (error.severity === "error") {
        map.set(error.nodeId, "node-validation-error");
      } else if (!map.has(error.nodeId)) {
        map.set(error.nodeId, "node-validation-warning");
      }
    }

    return map;
  }, [nodes, edges]);

  const displayNodes = useMemo(
    () =>
      nodes.map((node) => {
        const validationClass = nodeValidationClassMap.get(node.id);
        const baseClass = node.className ?? "";
        const className = validationClass
          ? `${baseClass} ${validationClass}`.trim()
          : baseClass;
        return { ...node, className };
      }),
    [nodes, nodeValidationClassMap],
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const nodeType = event.dataTransfer.getData(
        "application/reactflow",
      ) as WorkflowNodeType;
      if (!nodeType) return;

      const rfInstance = reactFlowInstance.current;
      if (!rfInstance || !reactFlowWrapper.current) return;

      const bounds = reactFlowWrapper.current.getBoundingClientRect();
      const position = rfInstance.screenToFlowPosition({
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top,
      });

      addNode(nodeType, position);
    },
    [addNode],
  );

  const onInit = useCallback((instance: ReactFlowInstance) => {
    reactFlowInstance.current = instance;
  }, []);

  const onPaneClick = useCallback(() => {
    selectNode(null);
  }, [selectNode]);

  const onNodeClick = useCallback(
    (event: React.MouseEvent, node: Node<Record<string, unknown>>) => {
      selectNode(node.id);
    },
    [selectNode],
  );

  const miniMapNodeColor = (node: Node<Record<string, unknown>>) => {
    const data = node.data;
    if (data && data.type) {
      return (
        NODE_TYPE_CONFIG[data.type as keyof typeof NODE_TYPE_CONFIG]?.color ||
        "#94a3b8"
      );
    }
    return "#94a3b8";
  };

  return (
    <div className="canvas-wrapper" ref={reactFlowWrapper}>
      <ReactFlow
        nodes={displayNodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onInit={onInit}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onPaneClick={onPaneClick}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        fitView
        snapToGrid
        snapGrid={[16, 16]}
        deleteKeyCode={["Backspace", "Delete"]}
        defaultEdgeOptions={{
          animated: true,
          style: { stroke: "#64748b", strokeWidth: 2 },
        }}
        connectionLineStyle={{ stroke: "#0f766e", strokeWidth: 2 }}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1.5}
          color="#b7b0a1"
        />
        <Controls className="canvas-controls" />
        <MiniMap
          className="canvas-minimap"
          nodeColor={miniMapNodeColor}
          maskColor="rgba(0, 0, 0, 0.08)"
          pannable
          zoomable
        />
        <div className="canvas-validation-legend">
          <span className="legend-item">
            <i className="legend-dot legend-dot-error" /> Error
          </span>
          <span className="legend-item">
            <i className="legend-dot legend-dot-warning" /> Warning
          </span>
        </div>
      </ReactFlow>
    </div>
  );
}
