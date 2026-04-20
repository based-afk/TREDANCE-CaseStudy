import StartNodeComponent from './StartNode';
import TaskNodeComponent from './TaskNode';
import ApprovalNodeComponent from './ApprovalNode';
import AutomatedStepNodeComponent from './AutomatedStepNode';
import EndNodeComponent from './EndNode';

export const nodeTypes = {
  start: StartNodeComponent,
  task: TaskNodeComponent,
  approval: ApprovalNodeComponent,
  automatedStep: AutomatedStepNodeComponent,
  end: EndNodeComponent,
};
