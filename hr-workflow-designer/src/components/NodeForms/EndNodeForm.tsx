'use client';

import React from 'react';
import { EndNodeData } from '@/types/nodes';
import { useWorkflowStore } from '@/store/workflowStore';

interface Props {
  nodeId: string;
  data: EndNodeData;
}

export default function EndNodeForm({ nodeId, data }: Props) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);

  return (
    <div className="node-form">
      <div className="form-group">
        <label className="form-label">Title</label>
        <input
          type="text"
          className="form-input"
          value={data.title}
          onChange={(e) => updateNodeData(nodeId, { title: e.target.value })}
          placeholder="End node title"
        />
      </div>

      <div className="form-group">
        <label className="form-label">End Message</label>
        <textarea
          className="form-textarea"
          value={data.endMessage}
          onChange={(e) => updateNodeData(nodeId, { endMessage: e.target.value })}
          placeholder="Message shown on workflow completion"
          rows={3}
        />
      </div>

      <div className="form-group">
        <div className="toggle-row">
          <label className="form-label">Show Summary</label>
          <button
            className={`toggle-btn ${data.showSummary ? 'active' : ''}`}
            onClick={() => updateNodeData(nodeId, { showSummary: !data.showSummary })}
          >
            <div className="toggle-knob" />
          </button>
        </div>
        <p className="form-hint">Display a summary of all completed steps when workflow ends.</p>
      </div>
    </div>
  );
}
