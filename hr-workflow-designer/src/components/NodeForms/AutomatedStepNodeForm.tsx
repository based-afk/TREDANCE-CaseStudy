'use client';

import React, { useEffect, useState } from 'react';
import { AutomatedStepNodeData } from '@/types/nodes';
import { useWorkflowStore } from '@/store/workflowStore';
import { getAutomations } from '@/api/automations';
import { AutomationAction } from '@/api/types';

interface Props {
  nodeId: string;
  data: AutomatedStepNodeData;
}

export default function AutomatedStepNodeForm({ nodeId, data }: Props) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);
  const [automations, setAutomations] = useState<AutomationAction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAutomations().then((list) => {
      setAutomations(list);
      setLoading(false);
    });
  }, []);

  const selectedAction = automations.find((a) => a.id === data.actionId);

  const handleActionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const action = automations.find((a) => a.id === e.target.value);
    if (action) {
      const emptyParams: Record<string, string> = {};
      action.params.forEach((p) => { emptyParams[p] = ''; });
      updateNodeData(nodeId, {
        actionId: action.id,
        actionLabel: action.label,
        actionParams: emptyParams,
      });
    } else {
      updateNodeData(nodeId, { actionId: '', actionLabel: '', actionParams: {} });
    }
  };

  const handleParamChange = (paramName: string, value: string) => {
    updateNodeData(nodeId, {
      actionParams: { ...data.actionParams, [paramName]: value },
    });
  };

  return (
    <div className="node-form">
      <div className="form-group">
        <label className="form-label">Title</label>
        <input
          type="text"
          className="form-input"
          value={data.title}
          onChange={(e) => updateNodeData(nodeId, { title: e.target.value })}
          placeholder="Step title"
        />
      </div>

      <div className="form-group">
        <label className="form-label">Action</label>
        {loading ? (
          <div className="form-loading">Loading actions...</div>
        ) : (
          <select
            className="form-select"
            value={data.actionId}
            onChange={handleActionChange}
          >
            <option value="">Select an action...</option>
            {automations.map((action) => (
              <option key={action.id} value={action.id}>{action.label}</option>
            ))}
          </select>
        )}
      </div>

      {selectedAction && selectedAction.params.length > 0 && (
        <div className="form-group">
          <label className="form-label">Action Parameters</label>
          <div className="params-grid">
            {selectedAction.params.map((param) => (
              <div key={param} className="param-field">
                <label className="form-label-small">{param}</label>
                <input
                  type="text"
                  className="form-input"
                  value={data.actionParams[param] || ''}
                  onChange={(e) => handleParamChange(param, e.target.value)}
                  placeholder={`Enter ${param}...`}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
