"use client";

import React, { memo } from "react";
import { Handle, Position, NodeProps } from "@xyflow/react";
import { StartNodeData, NODE_TYPE_CONFIG } from "@/types/nodes";
import { PlayCircle } from "@phosphor-icons/react";

function StartNodeComponent({ data, selected }: NodeProps) {
  const nodeData = data as unknown as StartNodeData;
  const config = NODE_TYPE_CONFIG.start;

  return (
    <div className={`workflow-node start-node ${selected ? "selected" : ""}`}>
      <div className="node-accent" style={{ backgroundColor: config.color }} />
      <div className="node-content">
        <div className="node-header">
          <div
            className="node-icon"
            style={{ backgroundColor: config.bgColor, color: config.color }}
          >
            <PlayCircle size={20} weight="fill" />
          </div>
          <div className="node-header-text">
            <span className="node-type-label" style={{ color: config.color }}>
              START
            </span>
            <span className="node-title">{nodeData.title || "Start"}</span>
          </div>
        </div>
        {nodeData.metadata && nodeData.metadata.length > 0 && (
          <div className="node-badges">
            <span
              className="node-badge"
              style={{ backgroundColor: config.bgColor, color: config.color }}
            >
              {nodeData.metadata.length} metadata
            </span>
          </div>
        )}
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

export default memo(StartNodeComponent);
