# HR Workflow Designer

![Next.js](https://img.shields.io/badge/Next.js-16-black)
![React](https://img.shields.io/badge/React-19-149eca)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6)
![React Flow](https://img.shields.io/badge/React_Flow-12-ff0072)

A visual workflow builder for HR operations. It lets admins design, validate, and simulate internal processes such as onboarding, leave approvals, and document verification.

## Table of Contents

- [What This Project Does](#what-this-project-does)
- [Why This Project Is Useful](#why-this-project-is-useful)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Architecture Diagram](#architecture-diagram)
- [Design Choices](#design-choices)
- [Assumptions](#assumptions)
- [Getting Started](#getting-started)
- [Usage](#usage)
- [Workflow Verification Tests](#workflow-verification-tests)
- [Project Structure](#project-structure)
- [Where to Get Help](#where-to-get-help)
- [Maintainers and Contributors](#maintainers-and-contributors)

## What This Project Does

This project provides a complete front-end prototype for workflow authoring:

- Drag and drop workflow nodes onto a React Flow canvas
- Connect nodes with edges in vertical or horizontal layouts
- Configure each node with form-driven settings
- Validate graph integrity (start/end, cycles, disconnected paths)
- Simulate execution with step-by-step logs in a sandbox panel

## Why This Project Is Useful

The module is designed to showcase practical frontend architecture for graph-driven tools:

- Fast prototyping of configurable business workflows
- Clear separation between canvas logic, node forms, and simulation logic
- Built-in quality controls with validation and simulation feedback
- Better editor ergonomics through import/export, auto-layout, undo/redo, keyboard shortcuts

### Implemented Highlights

- Five node types: Start, Task, Approval, Automated Step, End
- Dynamic node forms (including key-value fields and action-driven parameters)
- Mock API layer for automation actions and workflow simulation
- Visual validation markers and clickable error navigation
- JSON import/export and automatic graph layout
- Reusable workflow verification script with scenario-based assertions

## Tech Stack

- Next.js 16 (App Router)
- React 19
- TypeScript 5
- React Flow (@xyflow/react)
- Zustand for state management
- Dagre for auto-layout

## Architecture

### Architecture Diagram

![Architecture Diagram](docs/architecture.svg)

Mermaid source (fallback):

```mermaid
flowchart LR
        A[Sidebar and Toolbar] --> B[Workflow Canvas]
        B --> C[Config Panel]
        A --> C

        B <--> S[Zustand Store]
        C <--> S
        A <--> S

        S --> V[Validation Utils]
        S --> L[Layout Utils]
        S --> API[Mock API Layer]

        API --> SIM[Simulation Engine]
        SIM --> SB[Sandbox Panel]

        subgraph Node System
            N1[Node Renderers]
            N2[Node Forms]
        end

        B --> N1
        C --> N2
        N1 <--> N2
```

The project is organized to keep graph UI, data flow, and simulation logic independent:

- UI shell and routing: [src/app](src/app)
- Canvas and interaction components: [src/components](src/components)
- Node-specific rendering and forms: [src/components/Nodes](src/components/Nodes) and [src/components/NodeForms](src/components/NodeForms)
- State management: [src/store/workflowStore.ts](src/store/workflowStore.ts)
- Mock API and simulation: [src/api](src/api)
- Validation and layout utilities: [src/utils](src/utils)

This separation allows each concern to evolve without tightly coupling the rest of the module.

## Design Choices

- Zustand for centralized workflow state to avoid prop drilling and keep updates predictable.
- React Flow custom node pattern for extensibility when introducing new node types.
- Mock async API layer to model real integration behavior while keeping the prototype self-contained.
- Graph validation before simulation to fail fast and provide actionable feedback.
- Keyboard-first productivity with undo/redo shortcuts and sandbox shortcuts.
- Scripted scenario verification via [scripts/verify-workflows.ts](scripts/verify-workflows.ts) for repeatable checks.

## Assumptions

- No authentication or backend persistence is required for this prototype.
- Workflow data is managed client-side during a session.
- A valid workflow has exactly one Start node and at least one End node.
- Workflows are DAGs (cycles are invalid).
- Simulation outputs are mock results intended to validate flow logic and UX behavior.

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Install and Run

```bash
npm install
npm run dev
```

Open http://localhost:3000 in your browser.

### Production Build

```bash
npm run build
npm run start
```

## Usage

### Build a Workflow

1. Drag nodes from the left sidebar to the canvas.
2. Connect nodes using the node handles.
3. Select a node to configure it in the right-side panel.
4. Use the top toolbar to auto-layout, import/export, undo/redo, or clear.

### Run a Simulation

1. Click **Test Workflow** in the toolbar.
2. Run simulation in the sandbox modal.
3. Review validation feedback and execution timeline.

### Useful Keyboard Shortcuts

- Ctrl/Cmd + Z: Undo
- Ctrl + Y or Ctrl/Cmd + Shift + Z: Redo
- Esc (in sandbox): Close sandbox
- Ctrl/Cmd + Enter (in sandbox): Run simulation

## Workflow Verification Tests

The repository includes script-based workflow scenario checks.

Run verification:

```bash
npm run verify:workflows
```

Current scenarios include:

- Valid happy-path workflow
- Missing Start node
- Cyclic workflow
- Disconnected node

You can combine with lint:

```bash
npm run verify:workflows
npm run lint
```

## Project Structure

```text
src/
    api/           Mock data layer for automations and simulation
    app/           Next.js entrypoints and global styling
    components/    Canvas, toolbar, sidebar, node renderers, node forms, sandbox
    store/         Zustand workflow store and actions
    types/         Shared TypeScript interfaces
    utils/         Layout and validation utilities
scripts/
    verify-workflows.ts  Scenario-based workflow verification
```

## Where to Get Help

- Review architecture and conventions in [AGENTS.md](AGENTS.md)
- Review agent-oriented setup notes in [CLAUDE.md](CLAUDE.md)
- For implementation questions, open an issue in this repository and include:
  - Steps to reproduce
  - Expected vs actual behavior
  - Node/edge JSON (if relevant)

## Maintainers and Contributors

This project is maintained by the repository owner.

### Contributing

Contributions are welcome. Keep changes focused and testable.

1. Fork and create a branch for your change.
2. Run checks locally:

```bash
npm run lint
npm run verify:workflows
```

3. Submit a pull request with:
   - A short summary
   - Screenshots/GIFs for UI changes
   - Notes on validation and simulation impact

For major refactors, prefer small incremental PRs.
