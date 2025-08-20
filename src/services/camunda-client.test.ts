import { CamundaClient } from './camunda-client';
import type { CamundaConfig, ProcessDefinition, Incident } from '../types';

const getMockConfig = (): CamundaConfig => ({
  baseUrl: 'http://localhost:8080/engine-rest',
  authType: 'none',
});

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

// Mock axios to avoid actual HTTP calls
jest.mock('axios', () => ({
  create: jest.fn(() => ({
    get: jest.fn(),
    defaults: { headers: { common: {} } },
    interceptors: {
      response: { use: jest.fn() }
    }
  })),
}));

describe('CamundaClient', () => {
  describe('getIncidentStatistics', () => {
    it('should return incident statistics sorted by total incidents in descending order', async () => {
      const mockAxios = require('axios');
      const mockClient = mockAxios.create();

      // Mock process definitions
      const definitions = [
        getMockProcessDefinition({ 
          id: 'low-proc-def', 
          key: 'low-process', 
          name: 'Low Incident Process' 
        }),
        getMockProcessDefinition({ 
          id: 'high-proc-def', 
          key: 'high-process', 
          name: 'High Incident Process' 
        }),
        getMockProcessDefinition({ 
          id: 'medium-proc-def', 
          key: 'medium-process', 
          name: 'Medium Incident Process' 
        }),
      ];

      // Mock incidents
      const incidents = [
        getMockIncident({ id: 'inc-1', processDefinitionId: 'low-proc-def' }),
        getMockIncident({ id: 'inc-2', processDefinitionId: 'high-proc-def' }),
        getMockIncident({ id: 'inc-3', processDefinitionId: 'high-proc-def' }),
        getMockIncident({ id: 'inc-4', processDefinitionId: 'high-proc-def' }),
        getMockIncident({ id: 'inc-5', processDefinitionId: 'medium-proc-def' }),
        getMockIncident({ id: 'inc-6', processDefinitionId: 'medium-proc-def' }),
      ];

      mockClient.get.mockImplementation((url: string) => {
        if (url === '/process-definition') {
          return Promise.resolve({ data: definitions });
        }
        if (url === '/incident') {
          return Promise.resolve({ data: incidents });
        }
        return Promise.reject(new Error('Unknown URL'));
      });

      mockAxios.create.mockReturnValue(mockClient);

      const client = new CamundaClient(getMockConfig());
      const result = await client.getIncidentStatistics();

      // Should return 3 processes, sorted by incident count
      expect(result).toHaveLength(3);
      
      // High incident process (3 incidents) should be first
      expect(result[0].definition.key).toBe('high-process');
      expect(result[0].totalIncidents).toBe(3);
      
      // Medium incident process (2 incidents) should be second
      expect(result[1].definition.key).toBe('medium-process');
      expect(result[1].totalIncidents).toBe(2);
      
      // Low incident process (1 incident) should be last
      expect(result[2].definition.key).toBe('low-process');
      expect(result[2].totalIncidents).toBe(1);
    });
  });
});