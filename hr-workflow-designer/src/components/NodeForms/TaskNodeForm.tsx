"use client";

import React, { useState } from "react";
import { TaskNodeData, KeyValuePair } from "@/types/nodes";
import { useWorkflowStore } from "@/store/workflowStore";
import { Plus, Trash } from "@phosphor-icons/react";

interface Props {
  nodeId: string;
  data: TaskNodeData;
}

export default function TaskNodeForm({ nodeId, data }: Props) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);
  const [titleTouched, setTitleTouched] = useState(false);
  const titleError = titleTouched && data.title.trim().length === 0;

  const update = (field: string, value: string) => {
    updateNodeData(nodeId, { [field]: value });
  };

  const addCustomField = () => {
    const newFields: KeyValuePair[] = [
      ...(data.customFields || []),
      { key: "", value: "" },
    ];
    updateNodeData(nodeId, { customFields: newFields });
  };

  const updateCustomField = (
    index: number,
    field: "key" | "value",
    val: string,
  ) => {
    const updated = [...(data.customFields || [])];
    updated[index] = { ...updated[index], [field]: val };
    updateNodeData(nodeId, { customFields: updated });
  };

  const removeCustomField = (index: number) => {
    const updated = (data.customFields || []).filter((_, i) => i !== index);
    updateNodeData(nodeId, { customFields: updated });
  };

  return (
    <div className="node-form">
      <div className="form-group">
        <label className="form-label">
          Title <span className="required">*</span>
        </label>
        <input
          type="text"
          className={`form-input ${titleError ? "is-invalid" : ""}`}
          value={data.title}
          onChange={(e) => update("title", e.target.value)}
          onBlur={() => setTitleTouched(true)}
          placeholder="Task title"
          autoComplete="off"
          aria-invalid={titleError}
          aria-describedby={
            titleError ? `task-title-error-${nodeId}` : undefined
          }
          required
        />
        {titleError && (
          <p
            id={`task-title-error-${nodeId}`}
            className="form-error"
            role="alert"
            aria-live="assertive"
          >
            Title is required.
          </p>
        )}
      </div>

      <div className="form-group">
        <label className="form-label">Description</label>
        <textarea
          className="form-textarea"
          value={data.description}
          onChange={(e) => update("description", e.target.value)}
          placeholder="Describe the task..."
          rows={3}
        />
      </div>

      <div className="form-group">
        <label className="form-label">Assignee</label>
        <input
          type="text"
          className="form-input"
          value={data.assignee}
          onChange={(e) => update("assignee", e.target.value)}
          placeholder="e.g., John Doe"
        />
      </div>

      <div className="form-group">
        <label className="form-label">Due Date</label>
        <input
          type="date"
          className="form-input"
          value={data.dueDate}
          onChange={(e) => update("dueDate", e.target.value)}
        />
      </div>

      <div className="form-group">
        <div className="form-label-row">
          <label className="form-label">Custom Fields</label>
          <button
            className="btn-icon"
            onClick={addCustomField}
            title="Add field"
          >
            <Plus size={16} weight="bold" />
          </button>
        </div>
        {(!data.customFields || data.customFields.length === 0) && (
          <p className="form-hint">No custom fields. Click + to add.</p>
        )}
        {data.customFields?.map((kv, idx) => (
          <div key={idx} className="kv-row">
            <input
              type="text"
              className="form-input kv-input"
              placeholder="Key"
              value={kv.key}
              onChange={(e) => updateCustomField(idx, "key", e.target.value)}
            />
            <input
              type="text"
              className="form-input kv-input"
              placeholder="Value"
              value={kv.value}
              onChange={(e) => updateCustomField(idx, "value", e.target.value)}
            />
            <button
              className="btn-icon btn-danger"
              onClick={() => removeCustomField(idx)}
            >
              <Trash size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
