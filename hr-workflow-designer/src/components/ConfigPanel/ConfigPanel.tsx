"use client";

import React from "react";
import { useWorkflowStore } from "@/store/workflowStore";
import { NODE_TYPE_CONFIG, WorkflowNodeData } from "@/types/nodes";
import {
  PlayCircle,
  ClipboardText,
  ShieldCheck,
  GearSix,
  StopCircle,
  X,
  Trash,
  CursorClick,
} from "@phosphor-icons/react";
import StartNodeForm from "@/components/NodeForms/StartNodeForm";
import TaskNodeForm from "@/components/NodeForms/TaskNodeForm";
import ApprovalNodeForm from "@/components/NodeForms/ApprovalNodeForm";
import AutomatedStepNodeForm from "@/components/NodeForms/AutomatedStepNodeForm";
import EndNodeForm from "@/components/NodeForms/EndNodeForm";

const TYPE_ICONS: Record<string, React.ReactNode> = {
  start: <PlayCircle size={22} weight="fill" />,
  task: <ClipboardText size={22} weight="fill" />,
  approval: <ShieldCheck size={22} weight="fill" />,
  automatedStep: <GearSix size={22} weight="fill" />,
  end: <StopCircle size={22} weight="fill" />,
};

export default function ConfigPanel() {
  const selectedNodeId = useWorkflowStore((s) => s.selectedNodeId);
  const nodes = useWorkflowStore((s) => s.nodes);
  const selectNode = useWorkflowStore((s) => s.selectNode);
  const deleteNode = useWorkflowStore((s) => s.deleteNode);

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);

  if (!selectedNode || !selectedNodeId) {
    return (
      <aside className="config-panel config-panel-empty">
        <div className="config-empty-state">
          <div className="config-empty-icon">
            <CursorClick size={40} weight="duotone" color="#22c55e" />
          </div>
          <h3>Node Configuration</h3>
          <p>Select a node on the canvas to edit its properties.</p>
        </div>
      </aside>
    );
  }

  const data = selectedNode.data as unknown as WorkflowNodeData;
  const config = NODE_TYPE_CONFIG[data.type];

  const renderForm = () => {
    switch (data.type) {
      case "start":
        return <StartNodeForm nodeId={selectedNodeId} data={data} />;
      case "task":
        return <TaskNodeForm nodeId={selectedNodeId} data={data} />;
      case "approval":
        return <ApprovalNodeForm nodeId={selectedNodeId} data={data} />;
      case "automatedStep":
        return <AutomatedStepNodeForm nodeId={selectedNodeId} data={data} />;
      case "end":
        return <EndNodeForm nodeId={selectedNodeId} data={data} />;
      default:
        return null;
    }
  };

  return (
    <aside className="config-panel">
      <div
        className="config-header"
        style={{ borderBottomColor: config.color + "40" }}
      >
        <div className="config-header-info">
          <div
            className="config-header-icon"
            style={{ backgroundColor: config.bgColor, color: config.color }}
          >
            {TYPE_ICONS[data.type]}
          </div>
          <div>
            <h3 className="config-header-title">{config.label}</h3>
            <span className="config-header-id">
              ID: {selectedNodeId.slice(0, 12)}...
            </span>
          </div>
        </div>
        <div className="config-header-actions">
          <button
            className="btn-icon btn-danger"
            onClick={() => {
              deleteNode(selectedNodeId);
              selectNode(null);
            }}
            title="Delete node"
          >
            <Trash size={16} />
          </button>
          <button
            className="btn-icon"
            onClick={() => selectNode(null)}
            title="Close panel"
          >
            <X size={18} />
          </button>
        </div>
      </div>
      <div className="config-body">{renderForm()}</div>
    </aside>
  );
}
