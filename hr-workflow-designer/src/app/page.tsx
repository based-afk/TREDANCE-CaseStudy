'use client';

import React from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import Sidebar from '@/components/Sidebar/Sidebar';
import Toolbar from '@/components/Toolbar/Toolbar';
import WorkflowCanvas from '@/components/Canvas/WorkflowCanvas';
import ConfigPanel from '@/components/ConfigPanel/ConfigPanel';
import SandboxPanel from '@/components/Sandbox/SandboxPanel';

export default function Home() {
  return (
    <ReactFlowProvider>
      <div className="app-layout">
        <Sidebar />
        <div className="main-area">
          <Toolbar />
          <div className="canvas-config-wrapper">
            <WorkflowCanvas />
            <ConfigPanel />
          </div>
        </div>
        <SandboxPanel />
      </div>
    </ReactFlowProvider>
  );
}
