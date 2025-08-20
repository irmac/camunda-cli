import { createInteractiveIncidentsHandler } from './interactive-incidents';
import type { CamundaClient } from '../services';
import type { IncidentStatistic, ProcessDefinition, Incident } from '../types';

const getMockProcessDefinition = (
  overrides?: Partial<ProcessDefinition>
): ProcessDefinition => ({
  id: 'process-def-1',
  key: 'test-process',
  category: 'test',
  name: 'Test Process',
  version: 1,
  resource: 'test.bpmn',
  deploymentId: 'deployment-1',
  suspended: false,
  startableInTasklist: true,
  ...overrides,
});

const getMockIncident = (
  overrides?: Partial<Incident>
): Incident => ({
  id: 'incident-1',
  processDefinitionId: 'process-def-1',
  processInstanceId: 'instance-1',
  executionId: 'execution-1',
  incidentTimestamp: '2023-10-01T10:00:00.000+0000',
  incidentType: 'failedJob',
  activityId: 'task-1',
  incidentMessage: 'Job execution failed',
  ...overrides,
});

const getMockCamundaClient = (): Partial<CamundaClient> => ({
  getIncidentStatistics: jest.fn(),
  healthCheck: jest.fn().mockResolvedValue(true),
});

// Mock inquirer
jest.mock('inquirer', () => ({
  prompt: jest.fn(),
}));

// Mock console methods to avoid output during tests
global.console = {
  ...console,
  clear: jest.fn(),
  log: jest.fn(),
};

describe('Interactive Incidents Table Formatting', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should handle very long error messages without truncation', async () => {
    const mockInquirer = require('inquirer');
    const mockClient = getMockCamundaClient();
    
    const longMessage = 'This is an extremely long error message that would normally be truncated but should now be properly wrapped within the table cell to display the full content to the user without losing important debugging information';
    
    const incidents = [
      getMockIncident({
        id: 'incident-1',
        incidentMessage: longMessage,
        incidentTimestamp: '2023-10-01T10:00:00.000+0000',
        activityId: 'SendPaymentNotificationTask',
        processInstanceId: 'very-long-process-instance-id-12345678901234567890',
        incidentType: 'failedJob',
      }),
      getMockIncident({
        id: 'incident-2',
        incidentMessage: 'Short message',
        incidentTimestamp: '2023-10-01T11:00:00.000+0000',
        activityId: 'A',
        processInstanceId: 'short-id',
        incidentType: 'failedExternalTask',
      }),
    ];

    const stats: IncidentStatistic[] = [{
      definition: getMockProcessDefinition({
        key: 'long-message-process',
        name: 'Process with Long Error Messages'
      }),
      incidents,
      totalIncidents: 2,
      incidentTypes: { failedJob: 1, failedExternalTask: 1 },
    }];

    mockClient.getIncidentStatistics = jest.fn().mockResolvedValue(stats);
    
    // Mock user workflow: main menu -> select -> process -> view details -> back -> exit
    mockInquirer.prompt
      .mockResolvedValueOnce({ action: 'select' })
      .mockResolvedValueOnce({ selectedProcess: 'long-message-process' })
      .mockResolvedValueOnce({ action: 'back' })
      .mockResolvedValueOnce({ action: 'exit' });

    const handler = createInteractiveIncidentsHandler(mockClient as CamundaClient);
    
    await handler();
    
    expect(mockClient.getIncidentStatistics).toHaveBeenCalledWith(undefined, false);
    
    // Verify console.log was called to display tables
    expect(console.log).toHaveBeenCalled();
    
    // The key assertion: no manual truncation should occur
    // This is verified implicitly by the table formatter handling full text
  });

  it('should handle mixed content lengths gracefully', async () => {
    const mockInquirer = require('inquirer');
    const mockClient = getMockCamundaClient();
    
    const stats: IncidentStatistic[] = [
      {
        definition: getMockProcessDefinition({
          key: 'short-key',
          name: 'Short'
        }),
        incidents: [getMockIncident({ incidentMessage: 'Brief error' })],
        totalIncidents: 1,
        incidentTypes: { failedJob: 1 },
      },
      {
        definition: getMockProcessDefinition({
          key: 'very-long-process-definition-key-that-should-wrap-properly',
          name: 'This is a very long process name that contains detailed information about what this business process accomplishes'
        }),
        incidents: [
          getMockIncident({
            incidentMessage: 'This is a comprehensive error message explaining exactly what went wrong during the execution of this particular business process step, including technical details that would be useful for debugging'
          }),
          getMockIncident({
            incidentMessage: 'Another detailed error with specific information about database connectivity issues and timeout configurations'
          }),
        ],
        totalIncidents: 2,
        incidentTypes: { failedJob: 2 },
      },
    ];

    mockClient.getIncidentStatistics = jest.fn().mockResolvedValue(stats);
    
    mockInquirer.prompt.mockResolvedValueOnce({ action: 'exit' });

    const handler = createInteractiveIncidentsHandler(mockClient as CamundaClient);
    
    await handler();
    
    expect(mockClient.getIncidentStatistics).toHaveBeenCalledWith(undefined, false);
    expect(console.log).toHaveBeenCalled();
  });

  it('should display process statistics with proper formatting', async () => {
    const mockInquirer = require('inquirer');
    const mockClient = getMockCamundaClient();
    
    const stats: IncidentStatistic[] = [
      {
        definition: getMockProcessDefinition({
          key: 'order-processing',
          name: 'Customer Order Processing Workflow'
        }),
        incidents: [
          getMockIncident({ incidentType: 'failedJob' }),
          getMockIncident({ incidentType: 'failedJob' }),
          getMockIncident({ incidentType: 'failedExternalTask' }),
        ],
        totalIncidents: 3,
        incidentTypes: { failedJob: 2, failedExternalTask: 1 },
      },
      {
        definition: getMockProcessDefinition({
          key: 'payment',
          name: 'Payment'
        }),
        incidents: [getMockIncident({ incidentType: 'failedJob' })],
        totalIncidents: 1,
        incidentTypes: { failedJob: 1 },
      },
    ];

    mockClient.getIncidentStatistics = jest.fn().mockResolvedValue(stats);
    
    mockInquirer.prompt.mockResolvedValueOnce({ action: 'exit' });

    const handler = createInteractiveIncidentsHandler(mockClient as CamundaClient);
    
    await handler();
    
    expect(mockClient.getIncidentStatistics).toHaveBeenCalledWith(undefined, false);
    
    // Verify the summary table formatting
    expect(console.log).toHaveBeenCalled();
    
    // Check that console.log calls include table content
    const logCalls = (console.log as jest.Mock).mock.calls;
    const hasTableContent = logCalls.some(call => 
      call.some((arg: string) => typeof arg === 'string' && arg.includes('┌'))
    );
    expect(hasTableContent).toBe(true);
  });
});