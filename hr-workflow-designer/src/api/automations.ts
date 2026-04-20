import { AutomationAction } from './types';

const MOCK_AUTOMATIONS: AutomationAction[] = [
  { id: 'send_email', label: 'Send Email', params: ['to', 'subject'] },
  { id: 'generate_doc', label: 'Generate Document', params: ['template', 'recipient'] },
  { id: 'send_slack', label: 'Send Slack Message', params: ['channel', 'message'] },
  { id: 'create_ticket', label: 'Create Support Ticket', params: ['title', 'priority'] },
  { id: 'update_database', label: 'Update Database Record', params: ['table', 'record_id'] },
  { id: 'schedule_meeting', label: 'Schedule Meeting', params: ['attendees', 'date', 'time'] },
  { id: 'assign_badge', label: 'Assign Employee Badge', params: ['employee_id', 'badge_type'] },
  { id: 'provision_access', label: 'Provision System Access', params: ['system', 'role', 'employee_id'] },
];

export const getAutomations = async (): Promise<AutomationAction[]> => {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 300));
  return MOCK_AUTOMATIONS;
};

export const getAutomationById = (id: string): AutomationAction | undefined => {
  return MOCK_AUTOMATIONS.find((a) => a.id === id);
};
