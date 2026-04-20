'use client';

import React from 'react';
import { StartNodeData, KeyValuePair } from '@/types/nodes';
import { useWorkflowStore } from '@/store/workflowStore';
import { Plus, Trash } from '@phosphor-icons/react';

interface Props {
  nodeId: string;
  data: StartNodeData;
}

export default function StartNodeForm({ nodeId, data }: Props) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateNodeData(nodeId, { title: e.target.value });
  };

  const addMetadata = () => {
    const newMeta: KeyValuePair[] = [...(data.metadata || []), { key: '', value: '' }];
    updateNodeData(nodeId, { metadata: newMeta });
  };

  const updateMetadata = (index: number, field: 'key' | 'value', val: string) => {
    const updated = [...(data.metadata || [])];
    updated[index] = { ...updated[index], [field]: val };
    updateNodeData(nodeId, { metadata: updated });
  };

  const removeMetadata = (index: number) => {
    const updated = (data.metadata || []).filter((_, i) => i !== index);
    updateNodeData(nodeId, { metadata: updated });
  };

  return (
    <div className="node-form">
      <div className="form-group">
        <label className="form-label">Title</label>
        <input
          type="text"
          className="form-input"
          value={data.title}
          onChange={handleTitleChange}
          placeholder="Start title"
        />
      </div>

      <div className="form-group">
        <div className="form-label-row">
          <label className="form-label">Metadata (Key-Value)</label>
          <button className="btn-icon" onClick={addMetadata} title="Add metadata">
            <Plus size={16} weight="bold" />
          </button>
        </div>
        {(!data.metadata || data.metadata.length === 0) && (
          <p className="form-hint">No metadata added. Click + to add.</p>
        )}
        {data.metadata?.map((kv, idx) => (
          <div key={idx} className="kv-row">
            <input
              type="text"
              className="form-input kv-input"
              placeholder="Key"
              value={kv.key}
              onChange={(e) => updateMetadata(idx, 'key', e.target.value)}
            />
            <input
              type="text"
              className="form-input kv-input"
              placeholder="Value"
              value={kv.value}
              onChange={(e) => updateMetadata(idx, 'value', e.target.value)}
            />
            <button className="btn-icon btn-danger" onClick={() => removeMetadata(idx)}>
              <Trash size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
