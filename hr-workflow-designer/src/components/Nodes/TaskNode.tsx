"use client";

import React, { memo } from "react";
import { Handle, Position, NodeProps } from "@xyflow/react";
import { TaskNodeData, NODE_TYPE_CONFIG } from "@/types/nodes";
import { ClipboardText } from "@phosphor-icons/react";

function TaskNodeComponent({ data, selected }: NodeProps) {
  const nodeData = data as unknown as TaskNodeData;
  const config = NODE_TYPE_CONFIG.task;

  return (
    <div className={`workflow-node task-node ${selected ? "selected" : ""}`}>
      <Handle
        id="target-top"
        type="target"
        position={Position.Top}
        className="handle-target"
        style={{ background: config.color }}
      />
      <Handle
        id="target-left"
        type="target"
        position={Position.Left}
        className="handle-target"
        style={{ background: config.color }}
      />
      <div className="node-accent" style={{ backgroundColor: config.color }} />
      <div className="node-content">
        <div className="node-header">
          <div
            className="node-icon"
            style={{ backgroundColor: config.bgColor, color: config.color }}
          >
            <ClipboardText size={20} weight="fill" />
          </div>
          <div className="node-header-text">
            <span className="node-type-label" style={{ color: config.color }}>
              TASK
            </span>
            <span className="node-title">{nodeData.title || "Task"}</span>
          </div>
        </div>
        {nodeData.description && (
          <p className="node-description">{nodeData.description}</p>
        )}
        <div className="node-badges">
          {nodeData.assignee && (
            <span
              className="node-badge"
              style={{ backgroundColor: config.bgColor, color: config.color }}
            >
              Assignee: {nodeData.assignee}
            </span>
          )}
          {nodeData.dueDate && (
            <span
              className="node-badge"
              style={{ backgroundColor: "#FEF3C7", color: "#D97706" }}
            >
              Due: {nodeData.dueDate}
            </span>
          )}
          {nodeData.customFields && nodeData.customFields.length > 0 && (
            <span
              className="node-badge"
              style={{ backgroundColor: "#F3F4F6", color: "#6B7280" }}
            >
              +{nodeData.customFields.length} fields
            </span>
          )}
        </div>
      </div>
      <Handle
        id="source-bottom"
        type="source"
        position={Position.Bottom}
        className="handle-source"
        style={{ background: config.color }}
      />
      <Handle
        id="source-right"
        type="source"
        position={Position.Right}
        className="handle-source"
        style={{ background: config.color }}
      />
    </div>
  );
}

export default memo(TaskNodeComponent);
