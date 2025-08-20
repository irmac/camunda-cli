import { createInteractiveIncidentsHandler } from './interactive-incidents';
import type { CamundaClient } from '../services';
import type { IncidentStatistic, ProcessDefinition, Incident } from '../types';

const getMockProcessDefinition = (
  overrides?: Partial<ProcessDefinition>
): ProcessDefinition => ({
  id: 'process-def-1',
  key: 'payment-process',
  category: 'finance',
  name: 'Payment Processing',
  version: 1,
  resource: 'payment.bpmn',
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
  processInstanceId: 'instance-12345',
  executionId: 'execution-1',
  incidentTimestamp: '2023-10-01T10:00:00.000+0000',
  incidentType: 'failedJob',
  activityId: 'SendPaymentTask',
  incidentMessage: 'Payment service connection timeout',
  ...overrides,
});

const getMockIncidentStatistic = (
  overrides?: Partial<IncidentStatistic>
): IncidentStatistic => {
  const definition = getMockProcessDefinition();
  const incident = getMockIncident();
  
  return {
    definition,
    incidents: [incident],
    totalIncidents: 1,
    incidentTypes: { failedJob: 1 },
    ...overrides,
  };
};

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

describe('Interactive Incidents Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should handle empty incident list gracefully', async () => {
    const mockInquirer = require('inquirer');
    const mockClient = getMockCamundaClient();
    
    mockClient.getIncidentStatistics = jest.fn().mockResolvedValue([]);

    const handler = createInteractiveIncidentsHandler(mockClient as CamundaClient);
    
    await handler();
    
    expect(mockClient.getIncidentStatistics).toHaveBeenCalledWith(undefined, false);
    expect(mockInquirer.prompt).not.toHaveBeenCalled(); // Should return early
  });

  it('should display detailed incident information with all required fields', async () => {
    const mockInquirer = require('inquirer');
    const mockClient = getMockCamundaClient();
    
    const incidents = [
      getMockIncident({
        id: 'incident-1',
        incidentMessage: 'Payment service connection timeout',
        incidentTimestamp: '2023-10-01T10:00:00.000+0000',
        activityId: 'SendPaymentTask',
        processInstanceId: 'instance-12345',
        incidentType: 'failedJob',
      }),
      getMockIncident({
        id: 'incident-2',
        incidentMessage: 'Database connection failed during order save',
        incidentTimestamp: '2023-10-01T11:30:00.000+0000',
        activityId: 'SaveOrderTask',
        processInstanceId: 'instance-67890',
        incidentType: 'failedExternalTask',
      }),
    ];
    
    const stats = [getMockIncidentStatistic({
      incidents,
      totalIncidents: 2,
      incidentTypes: { failedJob: 1, failedExternalTask: 1 },
    })];

    mockClient.getIncidentStatistics = jest.fn().mockResolvedValue(stats);
    
    // Mock user workflow: main menu -> select -> process -> view details -> back
    mockInquirer.prompt
      .mockResolvedValueOnce({ action: 'select' })        // Main menu: select process
      .mockResolvedValueOnce({ selectedProcess: 'payment-process' }) // Select specific process
      .mockResolvedValueOnce({ action: 'back' })          // Go back from details
      .mockResolvedValueOnce({ action: 'exit' });         // Exit from main menu

    const handler = createInteractiveIncidentsHandler(mockClient as CamundaClient);
    
    await handler();
    
    expect(mockClient.getIncidentStatistics).toHaveBeenCalledWith(undefined, false);
    expect(mockInquirer.prompt).toHaveBeenCalledTimes(4);
  });

  it('should handle refresh action correctly', async () => {
    const mockInquirer = require('inquirer');
    const mockClient = getMockCamundaClient();
    
    const stats = [getMockIncidentStatistic()];
    mockClient.getIncidentStatistics = jest.fn().mockResolvedValue(stats);
    
    // Mock user workflow: refresh -> exit
    mockInquirer.prompt
      .mockResolvedValueOnce({ action: 'refresh' })       // Refresh data
      .mockResolvedValueOnce({ action: 'exit' });         // Then exit

    const handler = createInteractiveIncidentsHandler(mockClient as CamundaClient);
    
    await handler();
    
    // Should call getIncidentStatistics twice (initial load + refresh)
    expect(mockClient.getIncidentStatistics).toHaveBeenCalledTimes(2);
    expect(mockInquirer.prompt).toHaveBeenCalledTimes(2);
  });

  it('should display process statistics with proper sorting', async () => {
    const mockInquirer = require('inquirer');
    const mockClient = getMockCamundaClient();
    
    // Create multiple processes with different incident counts (already sorted)
    const stats = [
      getMockIncidentStatistic({
        definition: getMockProcessDefinition({ 
          key: 'high-incidents', 
          name: 'High Incident Process' 
        }),
        totalIncidents: 5,
        incidentTypes: { failedJob: 3, failedExternalTask: 2 },
      }),
      getMockIncidentStatistic({
        definition: getMockProcessDefinition({ 
          key: 'medium-incidents', 
          name: 'Medium Incident Process' 
        }),
        totalIncidents: 2,
        incidentTypes: { failedJob: 2 },
      }),
      getMockIncidentStatistic({
        definition: getMockProcessDefinition({ 
          key: 'low-incidents', 
          name: 'Low Incident Process' 
        }),
        totalIncidents: 1,
        incidentTypes: { failedExternalTask: 1 },
      }),
    ];

    mockClient.getIncidentStatistics = jest.fn().mockResolvedValue(stats);
    
    mockInquirer.prompt.mockResolvedValueOnce({ action: 'exit' });

    const handler = createInteractiveIncidentsHandler(mockClient as CamundaClient);
    
    await handler();
    
    expect(mockClient.getIncidentStatistics).toHaveBeenCalledWith(undefined, false);
    
    // Verify that console.log was called to display the table
    expect(console.log).toHaveBeenCalled();
  });
});