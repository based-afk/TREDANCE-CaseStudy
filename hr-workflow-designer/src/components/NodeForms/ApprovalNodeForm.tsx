'use client';

import React from 'react';
import { ApprovalNodeData } from '@/types/nodes';
import { useWorkflowStore } from '@/store/workflowStore';

interface Props {
  nodeId: string;
  data: ApprovalNodeData;
}

const APPROVER_ROLES = ['Manager', 'HRBP', 'Director'] as const;

export default function ApprovalNodeForm({ nodeId, data }: Props) {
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
          placeholder="Approval step title"
        />
      </div>

      <div className="form-group">
        <label className="form-label">Approver Role</label>
        <select
          className="form-select"
          value={data.approverRole}
          onChange={(e) => updateNodeData(nodeId, { approverRole: e.target.value as ApprovalNodeData['approverRole'] })}
        >
          <option value="">Select role...</option>
          {APPROVER_ROLES.map((role) => (
            <option key={role} value={role}>{role}</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">Auto-Approve Threshold</label>
        <input
          type="number"
          className="form-input"
          value={data.autoApproveThreshold}
          onChange={(e) => updateNodeData(nodeId, { autoApproveThreshold: parseInt(e.target.value) || 0 })}
          min={0}
          placeholder="0 = no auto-approve"
        />
        <p className="form-hint">Set to 0 to require manual approval. Higher values auto-approve below threshold.</p>
      </div>
    </div>
  );
}
