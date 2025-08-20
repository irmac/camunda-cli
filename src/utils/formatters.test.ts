import { formatIncidentStatistics } from './formatters';
import type { IncidentStatistic, ProcessDefinition, Incident } from '../types';

const getMockProcessDefinition = (
  overrides?: Partial<ProcessDefinition>
): ProcessDefinition => {
  return {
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
  };
};

const getMockIncident = (
  overrides?: Partial<Incident>
): Incident => {
  return {
    id: 'incident-1',
    processDefinitionId: 'process-def-1',
    processInstanceId: 'instance-1',
    executionId: 'execution-1',
    incidentTimestamp: '2023-10-01T10:00:00.000+0000',
    incidentType: 'failedJob',
    activityId: 'task-1',
    incidentMessage: 'Job execution failed',
    ...overrides,
  };
};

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

describe('formatIncidentStatistics', () => {
  it('should show basic incident information in table format', () => {
    const stats = [getMockIncidentStatistic()];
    
    const result = formatIncidentStatistics(stats, 'table');
    
    expect(result).toContain('Test Process');
    expect(result).toContain('failedJob: 1');
  });

  it('should include error details for failed job incidents when verbose is enabled', () => {
    const incident = getMockIncident({
      incidentType: 'failedJob',
      incidentMessage: 'Connection timeout',
      jobDefinitionId: 'job-def-1',
    });
    
    const incidentWithJobDetails = {
      ...incident,
      jobDetails: {
        exceptionMessage: 'java.net.ConnectException: Connection timed out',
        exceptionStackTrace: 'java.net.ConnectException: Connection timed out\n\tat java.net.PlainSocketImpl.socketConnect(PlainSocketImpl.java:110)\n\tat java.net.AbstractPlainSocketImpl.doConnect(AbstractPlainSocketImpl.java:350)',
        retries: 0,
      },
    };
    
    const stats = [getMockIncidentStatistic({
      incidents: [incidentWithJobDetails as Incident],
    })];
    
    const result = formatIncidentStatistics(stats, 'table', { verbose: true });
    
    expect(result).toContain('Connection timed out');
    expect(result).toContain('java.net.ConnectException');
  });

  it('should not show error details for failed job incidents when verbose is disabled', () => {
    const incident = getMockIncident({
      incidentType: 'failedJob',
      incidentMessage: 'Connection timeout',
      jobDefinitionId: 'job-def-1',
    });
    
    const incidentWithJobDetails = {
      ...incident,
      jobDetails: {
        exceptionMessage: 'java.net.ConnectException: Connection timed out',
        exceptionStackTrace: 'java.net.ConnectException: Connection timed out\n\tat java.net.PlainSocketImpl.socketConnect(PlainSocketImpl.java:110)',
        retries: 0,
      },
    };
    
    const stats = [getMockIncidentStatistic({
      incidents: [incidentWithJobDetails as Incident],
    })];
    
    const result = formatIncidentStatistics(stats, 'table', { verbose: false });
    
    expect(result).toContain('Test Process');
    expect(result).not.toContain('java.net.ConnectException');
  });

  it('should only show error details for failedJob incident types', () => {
    const failedJobIncident = getMockIncident({
      id: 'incident-1',
      incidentType: 'failedJob',
      incidentMessage: 'Job failed',
      jobDetails: {
        exceptionMessage: 'java.lang.RuntimeException: Test error',
        exceptionStackTrace: 'java.lang.RuntimeException: Test error\n\tat com.example.Test.method(Test.java:42)',
        retries: 0,
      },
    });
    
    const otherIncident = getMockIncident({
      id: 'incident-2',
      incidentType: 'failedExternalTask',
      incidentMessage: 'External task failed',
    });
    
    const stats = [getMockIncidentStatistic({
      incidents: [failedJobIncident as Incident, otherIncident],
      totalIncidents: 2,
      incidentTypes: { failedJob: 1, failedExternalTask: 1 },
    })];
    
    const result = formatIncidentStatistics(stats, 'table', { verbose: true });
    
    expect(result).toContain('java.lang.RuntimeException');
    expect(result).toContain('External task failed');
    expect(result).not.toContain('External task failed\njava.lang.RuntimeException');
  });

  it('should order processes by highest number of incidents first', () => {
    const lowIncidentProcess = getMockIncidentStatistic({
      definition: getMockProcessDefinition({
        key: 'low-incident-process',
        name: 'Low Incident Process'
      }),
      incidents: [getMockIncident({ id: 'incident-1' })],
      totalIncidents: 1,
      incidentTypes: { failedJob: 1 },
    });

    const highIncidentProcess = getMockIncidentStatistic({
      definition: getMockProcessDefinition({
        key: 'high-incident-process',
        name: 'High Incident Process'
      }),
      incidents: [
        getMockIncident({ id: 'incident-1' }),
        getMockIncident({ id: 'incident-2' }),
        getMockIncident({ id: 'incident-3' }),
      ],
      totalIncidents: 3,
      incidentTypes: { failedJob: 3 },
    });

    const mediumIncidentProcess = getMockIncidentStatistic({
      definition: getMockProcessDefinition({
        key: 'medium-incident-process',
        name: 'Medium Incident Process'
      }),
      incidents: [
        getMockIncident({ id: 'incident-1' }),
        getMockIncident({ id: 'incident-2' }),
      ],
      totalIncidents: 2,
      incidentTypes: { failedJob: 2 },
    });

    // Pass in unsorted order to test sorting
    const stats = [lowIncidentProcess, highIncidentProcess, mediumIncidentProcess];
    
    const result = formatIncidentStatistics(stats, 'table');
    
    // Should be ordered: high (3), medium (2), low (1)
    const lines = result.split('\n');
    const highIncidentIndex = lines.findIndex(line => line.includes('High Incident Process'));
    const mediumIncidentIndex = lines.findIndex(line => line.includes('Medium Incident Process'));
    const lowIncidentIndex = lines.findIndex(line => line.includes('Low Incident Process'));
    
    expect(highIncidentIndex).toBeGreaterThan(-1);
    expect(mediumIncidentIndex).toBeGreaterThan(-1);
    expect(lowIncidentIndex).toBeGreaterThan(-1);
    expect(highIncidentIndex).toBeLessThan(mediumIncidentIndex);
    expect(mediumIncidentIndex).toBeLessThan(lowIncidentIndex);
  });
});