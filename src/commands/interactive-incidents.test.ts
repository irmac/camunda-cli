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

describe('createInteractiveIncidentsHandler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should display incident statistics and allow selection', async () => {
    const mockInquirer = require('inquirer');
    const mockClient = getMockCamundaClient();
    
    const stats = [getMockIncidentStatistic({
      definition: getMockProcessDefinition({ 
        key: 'payment-process',
        name: 'Payment Process'
      }),
      totalIncidents: 3,
    })];

    mockClient.getIncidentStatistics = jest.fn().mockResolvedValue(stats);
    
    // Mock user immediately exiting
    mockInquirer.prompt.mockResolvedValueOnce({
      action: 'exit',
    });

    const handler = createInteractiveIncidentsHandler(mockClient as CamundaClient);
    
    await expect(handler()).resolves.not.toThrow();
    
    expect(mockClient.getIncidentStatistics).toHaveBeenCalled();
    expect(mockInquirer.prompt).toHaveBeenCalledTimes(1);
  });

  it('should call getIncidentStatistics with correct parameters', async () => {
    const mockInquirer = require('inquirer');
    const mockClient = getMockCamundaClient();
    
    const stats = [getMockIncidentStatistic()];
    mockClient.getIncidentStatistics = jest.fn().mockResolvedValue(stats);
    
    // Mock user immediately exiting
    mockInquirer.prompt.mockResolvedValueOnce({
      action: 'exit',
    });

    const handler = createInteractiveIncidentsHandler(mockClient as CamundaClient);
    
    await handler();
    
    // Verify the correct data structure is processed
    expect(mockClient.getIncidentStatistics).toHaveBeenCalledWith(undefined, false);
  });
});