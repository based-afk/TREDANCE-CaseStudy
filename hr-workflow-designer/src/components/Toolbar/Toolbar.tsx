"use client";

import React, { useEffect, useRef, useState } from "react";
import { useWorkflowStore } from "@/store/workflowStore";
import {
  getLayoutedElements,
  serializeWorkflow,
  deserializeWorkflow,
} from "@/utils/layout";
import {
  Play,
  ArrowCounterClockwise,
  ArrowClockwise,
  DownloadSimple,
  UploadSimple,
  Trash,
  TreeStructure,
} from "@phosphor-icons/react";

export default function Toolbar() {
  const nodes = useWorkflowStore((s) => s.nodes);
  const edges = useWorkflowStore((s) => s.edges);
  const importWorkflow = useWorkflowStore((s) => s.importWorkflow);
  const clearWorkflow = useWorkflowStore((s) => s.clearWorkflow);
  const toggleSandbox = useWorkflowStore((s) => s.toggleSandbox);
  const undo = useWorkflowStore((s) => s.undo);
  const redo = useWorkflowStore((s) => s.redo);
  const canUndo = useWorkflowStore((s) => s.canUndo());
  const canRedo = useWorkflowStore((s) => s.canRedo());
  const undoDepth = useWorkflowStore((s) => s.historyPast.length);
  const redoDepth = useWorkflowStore((s) => s.historyFuture.length);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string>("");

  useEffect(() => {
    if (!status) return;
    const timer = window.setTimeout(() => setStatus(""), 2400);
    return () => window.clearTimeout(timer);
  }, [status]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const isModifier = event.ctrlKey || event.metaKey;
      if (!isModifier) return;

      const key = event.key.toLowerCase();
      if (key === "z" && event.shiftKey) {
        event.preventDefault();
        if (canRedo) {
          redo();
          setStatus("Redo applied");
        }
        return;
      }

      if (key === "z") {
        event.preventDefault();
        if (canUndo) {
          undo();
          setStatus("Undo applied");
        }
        return;
      }

      if (key === "y") {
        event.preventDefault();
        if (canRedo) {
          redo();
          setStatus("Redo applied");
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [undo, redo, canUndo, canRedo]);

  const handleAutoLayout = () => {
    const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
      nodes,
      edges,
      "TB",
    );
    importWorkflow(layoutedNodes, layoutedEdges);
    setStatus("Layout updated");
  };

  const handleExport = () => {
    const json = serializeWorkflow(nodes, edges);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "workflow.json";
    a.click();
    URL.revokeObjectURL(url);
    setStatus("Workflow exported as workflow.json");
  };

  const handleImport = () => {
    fileInputRef.current?.click();
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      const data = deserializeWorkflow(result);
      if (data) {
        importWorkflow(data.nodes, data.edges);
        setStatus("Workflow imported successfully");
      } else {
        setStatus("Invalid workflow file");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleClear = () => {
    if (nodes.length === 0) return;
    if (confirm("Clear the entire workflow? This cannot be undone.")) {
      clearWorkflow();
      setStatus("Workflow cleared");
    }
  };

  return (
    <header className="toolbar">
      <div className="toolbar-left">
        <div className="toolbar-title">
          <h1>HR Workflow Designer</h1>
          <span className="toolbar-subtitle">
            Build & Test Internal Workflows
          </span>
        </div>
      </div>
      <div className="toolbar-actions">
        <button
          className="toolbar-btn"
          onClick={() => {
            undo();
            setStatus("Undo applied");
          }}
          title={`Undo (Ctrl/Cmd+Z) - ${undoDepth} step${undoDepth === 1 ? "" : "s"} available`}
          disabled={!canUndo}
        >
          <ArrowCounterClockwise size={18} weight="bold" />
          <span>Undo {undoDepth > 0 ? `(${undoDepth})` : ""}</span>
        </button>
        <button
          className="toolbar-btn"
          onClick={() => {
            redo();
            setStatus("Redo applied");
          }}
          title={`Redo (Ctrl/Cmd+Shift+Z or Ctrl+Y) - ${redoDepth} step${redoDepth === 1 ? "" : "s"} available`}
          disabled={!canRedo}
        >
          <ArrowClockwise size={18} weight="bold" />
          <span>Redo {redoDepth > 0 ? `(${redoDepth})` : ""}</span>
        </button>
        <div className="toolbar-divider" />
        <button
          className="toolbar-btn"
          onClick={handleAutoLayout}
          title="Auto Layout"
          disabled={nodes.length === 0}
        >
          <TreeStructure size={18} weight="bold" />
          <span>Layout</span>
        </button>
        <div className="toolbar-divider" />
        <button
          className="toolbar-btn"
          onClick={handleImport}
          title="Import JSON"
        >
          <UploadSimple size={18} weight="bold" />
          <span>Import</span>
        </button>
        <button
          className="toolbar-btn"
          onClick={handleExport}
          title="Export JSON"
          disabled={nodes.length === 0}
        >
          <DownloadSimple size={18} weight="bold" />
          <span>Export</span>
        </button>
        <div className="toolbar-divider" />
        <button
          className="toolbar-btn btn-clear"
          onClick={handleClear}
          title="Clear All"
          disabled={nodes.length === 0}
        >
          <Trash size={18} weight="bold" />
          <span>Clear</span>
        </button>
        <button
          className="toolbar-btn toolbar-btn-primary"
          onClick={toggleSandbox}
          disabled={nodes.length === 0}
        >
          <Play size={18} weight="fill" />
          <span>Test Workflow</span>
        </button>
      </div>
      <div className="toolbar-status" aria-live="polite">
        {status}
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={onFileChange}
        style={{ display: "none" }}
      />
    </header>
  );
}
