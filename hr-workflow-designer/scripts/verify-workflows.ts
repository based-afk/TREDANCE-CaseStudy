import { Edge, Node } from "@xyflow/react";
import { simulateWorkflow } from "../src/api/simulate";
import { validateWorkflow } from "../src/utils/validation";

type FlowNode = Node<Record<string, unknown>>;

function createNode(id: string, type: string, title: string): FlowNode {
  return {
    id,
    type,
    position: { x: 0, y: 0 },
    data: { type, title },
  };
}

function createEdge(id: string, source: string, target: string): Edge {
  return { id, source, target };
}

interface Scenario {
  name: string;
  nodes: FlowNode[];
  edges: Edge[];
  expectValidationError?: string;
  expectSimulationSuccess: boolean;
  expectSimulationErrorContains?: string;
}

const scenarios: Scenario[] = [
  {
    name: "Happy path: Start -> Task -> Approval -> End",
    nodes: [
      createNode("n1", "start", "Start"),
      {
        ...createNode("n2", "task", "Collect Documents"),
        data: { type: "task", title: "Collect Documents", assignee: "HR" },
      },
      {
        ...createNode("n3", "approval", "Manager Approval"),
        data: {
          type: "approval",
          title: "Manager Approval",
          approverRole: "Manager",
        },
      },
      createNode("n4", "end", "Done"),
    ],
    edges: [
      createEdge("e1", "n1", "n2"),
      createEdge("e2", "n2", "n3"),
      createEdge("e3", "n3", "n4"),
    ],
    expectSimulationSuccess: true,
  },
  {
    name: "Invalid: Missing Start node",
    nodes: [
      createNode("n2", "task", "Collect Documents"),
      createNode("n4", "end", "Done"),
    ],
    edges: [createEdge("e1", "n2", "n4")],
    expectValidationError: "Workflow must have a Start Node.",
    expectSimulationSuccess: false,
    expectSimulationErrorContains: "No Start Node found",
  },
  {
    name: "Invalid: Cycle in graph",
    nodes: [
      createNode("n1", "start", "Start"),
      createNode("n2", "task", "Task A"),
      createNode("n4", "end", "Done"),
    ],
    edges: [
      createEdge("e1", "n1", "n2"),
      createEdge("e2", "n2", "n1"),
      createEdge("e3", "n2", "n4"),
    ],
    expectValidationError:
      "Cycle detected in workflow. Workflows must be acyclic (DAG).",
    expectSimulationSuccess: false,
    expectSimulationErrorContains: "Cycle detected in workflow",
  },
  {
    name: "Invalid: Disconnected node",
    nodes: [
      createNode("n1", "start", "Start"),
      createNode("n2", "task", "Task A"),
      createNode("n3", "automatedStep", "Send Email"),
      createNode("n4", "end", "Done"),
    ],
    edges: [createEdge("e1", "n1", "n2"), createEdge("e2", "n2", "n4")],
    expectValidationError: '"Send Email" is not connected.',
    expectSimulationSuccess: false,
    expectSimulationErrorContains: "disconnected",
  },
];

async function main() {
  console.log("Running workflow verification scenarios...\n");

  let passed = 0;

  for (const scenario of scenarios) {
    const validationErrors = validateWorkflow(scenario.nodes, scenario.edges);
    const simulation = await simulateWorkflow(scenario.nodes, scenario.edges);

    const validationOk =
      !scenario.expectValidationError ||
      validationErrors.some((err) =>
        err.message.includes(scenario.expectValidationError!),
      );

    const simulationSuccessOk =
      simulation.success === scenario.expectSimulationSuccess;
    const simulationErrorOk =
      !scenario.expectSimulationErrorContains ||
      simulation.errors.some((err) =>
        err
          .toLowerCase()
          .includes(scenario.expectSimulationErrorContains!.toLowerCase()),
      );

    const scenarioPassed =
      validationOk && simulationSuccessOk && simulationErrorOk;
    if (scenarioPassed) passed += 1;

    console.log(`${scenarioPassed ? "PASS" : "FAIL"} | ${scenario.name}`);
    console.log(
      `  validation errors: ${validationErrors.length}, simulation success: ${simulation.success}, steps: ${simulation.steps.length}`,
    );

    if (!scenarioPassed) {
      console.log(
        `  expected validation contains: ${scenario.expectValidationError ?? "(none)"}`,
      );
      console.log(
        `  expected simulation success: ${scenario.expectSimulationSuccess}`,
      );
      console.log(
        `  expected simulation error contains: ${scenario.expectSimulationErrorContains ?? "(none)"}`,
      );
      console.log(
        `  actual validation messages: ${validationErrors.map((e) => e.message).join(" | ") || "(none)"}`,
      );
      console.log(
        `  actual simulation errors: ${simulation.errors.join(" | ") || "(none)"}`,
      );
    }

    console.log("");
  }

  console.log(`Summary: ${passed}/${scenarios.length} scenarios passed.`);

  if (passed !== scenarios.length) {
    process.exitCode = 1;
  }
}

void main();
