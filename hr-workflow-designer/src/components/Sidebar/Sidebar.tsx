"use client";

import React from "react";
import { WorkflowNodeType, NODE_TYPE_CONFIG } from "@/types/nodes";
import {
  PlayCircle,
  ClipboardText,
  ShieldCheck,
  GearSix,
  StopCircle,
  FlowArrow,
  GridFour,
} from "@phosphor-icons/react";

const NODE_ITEMS: { type: WorkflowNodeType; icon: React.ReactNode }[] = [
  { type: "start", icon: <PlayCircle size={20} weight="fill" /> },
  { type: "task", icon: <ClipboardText size={20} weight="fill" /> },
  { type: "approval", icon: <ShieldCheck size={20} weight="fill" /> },
  { type: "automatedStep", icon: <GearSix size={20} weight="fill" /> },
  { type: "end", icon: <StopCircle size={20} weight="fill" /> },
];

export default function Sidebar() {
  const onDragStart = (event: React.DragEvent, nodeType: WorkflowNodeType) => {
    event.dataTransfer.setData("application/reactflow", nodeType);
    event.dataTransfer.effectAllowed = "move";
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <FlowArrow size={28} weight="bold" color="#0f766e" />
          <span className="sidebar-logo-text">HR Flow</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-section">
          <span className="sidebar-section-label">General</span>
          <div className="sidebar-nav-item active">
            <GridFour size={18} weight="fill" />
            <span>Workflow Designer</span>
          </div>
        </div>

        <div className="sidebar-section">
          <span className="sidebar-section-label">Node Palette</span>
          <p className="sidebar-hint">Drag nodes onto the canvas</p>
          <div className="node-palette">
            {NODE_ITEMS.map(({ type, icon }) => {
              const config = NODE_TYPE_CONFIG[type];
              return (
                <div
                  key={type}
                  className="palette-item"
                  draggable
                  onDragStart={(e) => onDragStart(e, type)}
                >
                  <div
                    className="palette-icon"
                    style={{
                      backgroundColor: config.bgColor,
                      color: config.color,
                    }}
                  >
                    {icon}
                  </div>
                  <div className="palette-text">
                    <span className="palette-label">{config.label}</span>
                    <span className="palette-desc">{config.description}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </nav>

      <div className="sidebar-footer">
        <span className="sidebar-version">v1.0.0</span>
      </div>
    </aside>
  );
}
