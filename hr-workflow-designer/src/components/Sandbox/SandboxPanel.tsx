"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useWorkflowStore } from "@/store/workflowStore";
import { simulateWorkflow } from "@/api/simulate";
import { validateWorkflow } from "@/utils/validation";
import { SimulateResponse } from "@/api/types";
import { ValidationError } from "@/types/workflow";
import { WorkflowNodeData, NODE_TYPE_CONFIG } from "@/types/nodes";
import {
  X,
  Play,
  CheckCircle,
  XCircle,
  Warning,
  CircleNotch,
  ArrowRight,
} from "@phosphor-icons/react";

export default function SandboxPanel() {
  const nodes = useWorkflowStore((s) => s.nodes);
  const edges = useWorkflowStore((s) => s.edges);
  const isSandboxOpen = useWorkflowStore((s) => s.isSandboxOpen);
  const setSandboxOpen = useWorkflowStore((s) => s.setSandboxOpen);
  const selectNode = useWorkflowStore((s) => s.selectNode);

  const [result, setResult] = useState<SimulateResponse | null>(null);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>(
    [],
  );
  const [isRunning, setIsRunning] = useState(false);
  const [activeStep, setActiveStep] = useState(-1);

  const runSimulation = useCallback(async () => {
    setResult(null);
    setActiveStep(-1);

    // Validate first
    const errors = validateWorkflow(nodes, edges);
    setValidationErrors(errors);

    const criticalErrors = errors.filter((e) => e.severity === "error");
    if (criticalErrors.length > 0) return;

    setIsRunning(true);
    try {
      const simResult = await simulateWorkflow(nodes, edges);
      setResult(simResult);

      // Animate steps
      if (simResult.steps.length > 0) {
        for (let i = 0; i < simResult.steps.length; i++) {
          await new Promise((resolve) => setTimeout(resolve, 600));
          setActiveStep(i);
        }
      }
    } catch {
      setResult({
        success: false,
        steps: [],
        totalDuration: 0,
        errors: ["Simulation failed unexpectedly."],
      });
    } finally {
      setIsRunning(false);
    }
  }, [nodes, edges]);

  useEffect(() => {
    if (!isSandboxOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSandboxOpen(false);
        return;
      }

      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        if (!isRunning) {
          void runSimulation();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isSandboxOpen, isRunning, runSimulation, setSandboxOpen]);

  if (!isSandboxOpen) return null;

  const getStepIcon = (status: string, isActive: boolean) => {
    if (!isActive) return <div className="step-dot pending" />;
    switch (status) {
      case "success":
        return <CheckCircle size={20} weight="fill" color="#10B981" />;
      case "failed":
        return <XCircle size={20} weight="fill" color="#EF4444" />;
      default:
        return <CircleNotch size={20} weight="bold" className="spin" />;
    }
  };

  return (
    <div className="sandbox-overlay">
      <div className="sandbox-panel">
        <div className="sandbox-header">
          <div className="sandbox-header-left">
            <Play size={22} weight="fill" color="#0f766e" />
            <h2>Workflow Sandbox</h2>
          </div>
          <button
            className="btn-icon"
            onClick={() => setSandboxOpen(false)}
            title="Close (Esc)"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sandbox-content">
          {/* Workflow Summary */}
          <div className="sandbox-summary">
            <div className="summary-stat">
              <span className="summary-label">Nodes</span>
              <span className="summary-value">{nodes.length}</span>
            </div>
            <div className="summary-stat">
              <span className="summary-label">Edges</span>
              <span className="summary-value">{edges.length}</span>
            </div>
            <div className="summary-stat">
              <span className="summary-label">Types</span>
              <span className="summary-value">
                {
                  new Set(
                    nodes.map(
                      (n) => (n.data as unknown as WorkflowNodeData).type,
                    ),
                  ).size
                }
              </span>
            </div>
          </div>

          {/* Run button */}
          <button
            className="sandbox-run-btn"
            onClick={runSimulation}
            disabled={isRunning || nodes.length === 0}
            title="Run simulation (Ctrl/Cmd+Enter)"
          >
            {isRunning ? (
              <>
                <CircleNotch size={18} weight="bold" className="spin" />
                Simulating...
              </>
            ) : (
              <>
                <Play size={18} weight="fill" />
                Run Simulation
              </>
            )}
          </button>

          {/* Validation Errors */}
          {validationErrors.length > 0 && (
            <div className="sandbox-errors" role="status" aria-live="polite">
              <h4>Validation Results</h4>
              {validationErrors.map((err, i) => (
                <button
                  key={i}
                  className={`validation-item ${err.severity} ${err.nodeId ? "is-clickable" : ""}`}
                  onClick={() => {
                    if (err.nodeId) {
                      selectNode(err.nodeId);
                      setSandboxOpen(false);
                    }
                  }}
                  disabled={!err.nodeId}
                  title={err.nodeId ? "Jump to node" : "General workflow issue"}
                >
                  {err.severity === "error" ? (
                    <XCircle size={16} weight="fill" color="#EF4444" />
                  ) : (
                    <Warning size={16} weight="fill" color="#F59E0B" />
                  )}
                  <span>{err.message}</span>
                </button>
              ))}
            </div>
          )}

          {/* Execution Timeline */}
          {result && result.steps.length > 0 && (
            <div className="sandbox-timeline">
              <h4>Execution Log</h4>
              <div className="timeline">
                {result.steps.map((step, i) => {
                  const isActive = i <= activeStep;
                  const nodeConfig =
                    NODE_TYPE_CONFIG[
                      step.nodeType as keyof typeof NODE_TYPE_CONFIG
                    ];
                  return (
                    <div
                      key={i}
                      className={`timeline-step ${isActive ? "active" : ""}`}
                    >
                      <div className="timeline-connector">
                        {getStepIcon(step.status, isActive)}
                        {i < result.steps.length - 1 && (
                          <div className="timeline-line" />
                        )}
                      </div>
                      <div className="timeline-content">
                        <div className="timeline-step-header">
                          <span
                            className="timeline-step-type"
                            style={{
                              backgroundColor: nodeConfig?.bgColor || "#F3F4F6",
                              color: nodeConfig?.color || "#6B7280",
                            }}
                          >
                            {step.nodeType.toUpperCase()}
                          </span>
                          <span className="timeline-step-title">
                            {step.nodeTitle}
                          </span>
                          {isActive && (
                            <span className="timeline-step-duration">
                              {step.duration}ms
                            </span>
                          )}
                        </div>
                        {isActive && (
                          <p className="timeline-step-message">
                            <ArrowRight size={12} /> {step.message}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Result errors */}
          {result && result.errors.length > 0 && (
            <div className="sandbox-errors" role="alert" aria-live="assertive">
              <h4>Simulation Errors</h4>
              {result.errors.map((err, i) => (
                <div key={i} className="validation-item error">
                  <XCircle size={16} weight="fill" color="#EF4444" />
                  <span>{err}</span>
                </div>
              ))}
            </div>
          )}

          {/* Success message */}
          {result &&
            result.success &&
            activeStep >= result.steps.length - 1 && (
              <div className="sandbox-success">
                <CheckCircle size={32} weight="fill" color="#10B981" />
                <div>
                  <h4>Workflow Completed Successfully</h4>
                  <p>
                    Total execution time: {result.totalDuration}ms (
                    {result.steps.length} steps)
                  </p>
                </div>
              </div>
            )}
        </div>
      </div>
    </div>
  );
}
