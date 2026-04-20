"use client";

import React, { memo } from "react";
import { Handle, Position, NodeProps } from "@xyflow/react";
import { ApprovalNodeData, NODE_TYPE_CONFIG } from "@/types/nodes";
import { ShieldCheck } from "@phosphor-icons/react";

function ApprovalNodeComponent({ data, selected }: NodeProps) {
  const nodeData = data as unknown as ApprovalNodeData;
  const config = NODE_TYPE_CONFIG.approval;

  return (
    <div
      className={`workflow-node approval-node ${selected ? "selected" : ""}`}
    >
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
            <ShieldCheck size={20} weight="fill" />
          </div>
          <div className="node-header-text">
            <span className="node-type-label" style={{ color: config.color }}>
              APPROVAL
            </span>
            <span className="node-title">{nodeData.title || "Approval"}</span>
          </div>
        </div>
        <div className="node-badges">
          {nodeData.approverRole && (
            <span
              className="node-badge"
              style={{ backgroundColor: config.bgColor, color: config.color }}
            >
              Role: {nodeData.approverRole}
            </span>
          )}
          {nodeData.autoApproveThreshold > 0 && (
            <span
              className="node-badge"
              style={{ backgroundColor: "#ECFDF5", color: "#059669" }}
            >
              Auto ≤ {nodeData.autoApproveThreshold}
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

export default memo(ApprovalNodeComponent);
