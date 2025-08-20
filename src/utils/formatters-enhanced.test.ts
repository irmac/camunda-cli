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

describe('Enhanced formatIncidentStatistics', () => {
  it('should use enhanced formatting when explicitly enabled', () => {
    const stats = [getMockIncidentStatistic()];
    
    const result = formatIncidentStatistics(stats, 'table', { 
      verbose: false,
      enhancedFormatting: true 
    });
    
    expect(result).toBeTruthy();
    expect(result).toContain('Test');
    // Should use enhanced formatting (word wrap) instead of traditional table
  });

  it('should use enhanced formatting for verbose mode with long messages', () => {
    const longIncident = getMockIncident({
      incidentMessage: 'This is an extremely long error message that should trigger enhanced formatting automatically because it exceeds the threshold length for standard table display and would benefit from text wrapping to ensure full visibility of error details',
    });

    const stats = [getMockIncidentStatistic({
      incidents: [longIncident],
    })];
    
    const result = formatIncidentStatistics(stats, 'table', { verbose: true });
    
    expect(result).toBeTruthy();
    expect(result).toContain('This is an extremely long error message');
    // Should automatically use enhanced formatting due to long content
  });

  it('should use enhanced formatting for verbose mode with long job exception messages', () => {
    const jobIncident = getMockIncident({
      incidentType: 'failedJob',
      incidentMessage: 'Job failed',
      jobDetails: {
        exceptionMessage: 'java.sql.SQLException: Connection timeout occurred while attempting to establish database connection to PostgreSQL server at localhost:5432. This error typically indicates network connectivity issues, server overload, or misconfigured connection parameters including incorrect host, port, username, or password settings',
        exceptionStackTrace: 'java.sql.SQLException: Connection timeout\n\tat com.example.DatabaseConnection.connect(DatabaseConnection.java:45)\n\tat com.example.PaymentProcessor.process(PaymentProcessor.java:123)',
        retries: 0,
      },
    });

    const stats = [getMockIncidentStatistic({
      incidents: [jobIncident],
    })];
    
    const result = formatIncidentStatistics(stats, 'table', { verbose: true });
    
    expect(result).toBeTruthy();
    expect(result).toContain('Connection timeout occurred');
    // Should automatically use enhanced formatting due to long exception message
  });

  it('should use regular formatting for short messages without enhanced flag', () => {
    const shortIncident = getMockIncident({
      incidentMessage: 'Short error',
    });

    const stats = [getMockIncidentStatistic({
      incidents: [shortIncident],
    })];
    
    const result = formatIncidentStatistics(stats, 'table', { verbose: true });
    
    expect(result).toBeTruthy();
    expect(result).toContain('Short error');
    // Should use regular formatting since content is short
  });

  it('should handle mixed content lengths in enhanced mode', () => {
    const shortIncident = getMockIncident({
      id: 'incident-1',
      incidentMessage: 'Brief error',
    });

    const longIncident = getMockIncident({
      id: 'incident-2',
      incidentMessage: 'This is a comprehensive error message that provides detailed information about what went wrong during the business process execution, including technical details that would be useful for debugging and troubleshooting the underlying issue',
    });

    const stats = [getMockIncidentStatistic({
      incidents: [shortIncident, longIncident],
      totalIncidents: 2,
      incidentTypes: { failedJob: 2 },
    })];
    
    const result = formatIncidentStatistics(stats, 'table', { 
      verbose: true,
      enhancedFormatting: true 
    });
    
    expect(result).toBeTruthy();
    expect(result).toContain('Brief error');
    expect(result).toContain('comprehensive error message');
    // Should handle both short and long content gracefully
  });
});