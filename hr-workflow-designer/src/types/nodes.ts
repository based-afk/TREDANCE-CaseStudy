// ─── Node Data Interfaces ──────────────────────────────────────

export type WorkflowNodeType =
  | "start"
  | "task"
  | "approval"
  | "automatedStep"
  | "end";

export interface KeyValuePair {
  key: string;
  value: string;
}

export interface StartNodeData {
  type: "start";
  title: string;
  metadata: KeyValuePair[];
}

export interface TaskNodeData {
  type: "task";
  title: string;
  description: string;
  assignee: string;
  dueDate: string;
  customFields: KeyValuePair[];
}

export interface ApprovalNodeData {
  type: "approval";
  title: string;
  approverRole: "Manager" | "HRBP" | "Director" | "";
  autoApproveThreshold: number;
}

export interface AutomatedStepNodeData {
  type: "automatedStep";
  title: string;
  actionId: string;
  actionLabel: string;
  actionParams: Record<string, string>;
}

export interface EndNodeData {
  type: "end";
  title: string;
  endMessage: string;
  showSummary: boolean;
}

export type WorkflowNodeData =
  | StartNodeData
  | TaskNodeData
  | ApprovalNodeData
  | AutomatedStepNodeData
  | EndNodeData;

// Default data factories
export const createDefaultNodeData = (
  type: WorkflowNodeType,
): WorkflowNodeData => {
  switch (type) {
    case "start":
      return { type: "start", title: "Start", metadata: [] };
    case "task":
      return {
        type: "task",
        title: "New Task",
        description: "",
        assignee: "",
        dueDate: "",
        customFields: [],
      };
    case "approval":
      return {
        type: "approval",
        title: "Approval",
        approverRole: "",
        autoApproveThreshold: 0,
      };
    case "automatedStep":
      return {
        type: "automatedStep",
        title: "Automated Step",
        actionId: "",
        actionLabel: "",
        actionParams: {},
      };
    case "end":
      return {
        type: "end",
        title: "End",
        endMessage: "Workflow completed",
        showSummary: true,
      };
  }
};

// Node type metadata for UI
export const NODE_TYPE_CONFIG: Record<
  WorkflowNodeType,
  { label: string; description: string; color: string; bgColor: string }
> = {
  start: {
    label: "Start Node",
    description: "Workflow entry point",
    color: "#10B981",
    bgColor: "#ECFDF5",
  },
  task: {
    label: "Task Node",
    description: "Human task step",
    color: "#3B82F6",
    bgColor: "#EFF6FF",
  },
  approval: {
    label: "Approval Node",
    description: "Approval gate",
    color: "#F59E0B",
    bgColor: "#FFFBEB",
  },
  automatedStep: {
    label: "Automated Step",
    description: "System action",
    color: "#0EA5A8",
    bgColor: "#ECFEFF",
  },
  end: {
    label: "End Node",
    description: "Workflow completion",
    color: "#EF4444",
    bgColor: "#FEF2F2",
  },
};
