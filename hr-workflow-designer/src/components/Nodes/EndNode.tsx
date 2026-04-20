"use client";

import React, { memo } from "react";
import { Handle, Position, NodeProps } from "@xyflow/react";
import { EndNodeData, NODE_TYPE_CONFIG } from "@/types/nodes";
import { StopCircle } from "@phosphor-icons/react";

function EndNodeComponent({ data, selected }: NodeProps) {
  const nodeData = data as unknown as EndNodeData;
  const config = NODE_TYPE_CONFIG.end;

  return (
    <div className={`workflow-node end-node ${selected ? "selected" : ""}`}>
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
            <StopCircle size={20} weight="fill" />
          </div>
          <div className="node-header-text">
            <span className="node-type-label" style={{ color: config.color }}>
              END
            </span>
            <span className="node-title">{nodeData.title || "End"}</span>
          </div>
        </div>
        {nodeData.endMessage && (
          <p className="node-description">{nodeData.endMessage}</p>
        )}
        <div className="node-badges">
          {nodeData.showSummary && (
            <span
              className="node-badge"
              style={{ backgroundColor: config.bgColor, color: config.color }}
            >
              Summary
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default memo(EndNodeComponent);
