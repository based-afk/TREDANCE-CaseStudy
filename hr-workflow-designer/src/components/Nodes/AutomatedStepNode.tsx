"use client";

import React, { memo } from "react";
import { Handle, Position, NodeProps } from "@xyflow/react";
import { AutomatedStepNodeData, NODE_TYPE_CONFIG } from "@/types/nodes";
import { GearSix } from "@phosphor-icons/react";

function AutomatedStepNodeComponent({ data, selected }: NodeProps) {
  const nodeData = data as unknown as AutomatedStepNodeData;
  const config = NODE_TYPE_CONFIG.automatedStep;

  const paramCount = nodeData.actionParams
    ? Object.keys(nodeData.actionParams).length
    : 0;

  return (
    <div
      className={`workflow-node automated-node ${selected ? "selected" : ""}`}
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
            <GearSix size={20} weight="fill" />
          </div>
          <div className="node-header-text">
            <span className="node-type-label" style={{ color: config.color }}>
              AUTOMATED
            </span>
            <span className="node-title">
              {nodeData.title || "Automated Step"}
            </span>
          </div>
        </div>
        <div className="node-badges">
          {nodeData.actionLabel && (
            <span
              className="node-badge"
              style={{ backgroundColor: config.bgColor, color: config.color }}
            >
              Action: {nodeData.actionLabel}
            </span>
          )}
          {paramCount > 0 && (
            <span
              className="node-badge"
              style={{ backgroundColor: "#F3F4F6", color: "#6B7280" }}
            >
              {paramCount} params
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

export default memo(AutomatedStepNodeComponent);
