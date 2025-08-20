import axios, { AxiosInstance, AxiosError } from 'axios';
import type {
  CamundaConfig,
  ProcessInstance,
  ProcessDefinition,
  Incident,
  Job,
  ProcessStatistic,
  IncidentStatistic,
} from '../types';
import { AuthenticationError, ConnectionError, ApiError, handleError } from '../utils/errors';

export class CamundaClient {
  private client: AxiosInstance;

  constructor(private config: CamundaConfig) {
    // Validate and normalize baseURL
    if (!config.baseUrl) {
      throw new Error('baseUrl is required in configuration');
    }
    
    // Normalize baseURL by removing trailing slash
    const normalizedBaseUrl = config.baseUrl.replace(/\/+$/, '');
    
    this.client = axios.create({
      baseURL: normalizedBaseUrl,
      timeout: config.timeout || 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupAuthentication();
    this.setupInterceptors();
  }

  private setupAuthentication(): void {
    if (this.config.authType === 'basic' && this.config.username && this.config.password) {
      this.client.defaults.auth = {
        username: this.config.username,
        password: this.config.password,
      };
    } else if (this.config.authType === 'bearer' && this.config.token) {
      this.client.defaults.headers.common['Authorization'] = `Bearer ${this.config.token}`;
    }
  }

  private setupInterceptors(): void {
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.code === 'ECONNREFUSED') {
          throw new ConnectionError(`Cannot connect to Camunda at ${this.config.baseUrl}`);
        }
        
        if (error.code === 'ENOTFOUND') {
          throw new ConnectionError(`Host not found: ${this.config.baseUrl}`);
        }
        
        if (error.response?.status === 401) {
          throw new AuthenticationError('Authentication failed. Check your credentials.', 401);
        }
        
        if (error.response?.status === 403) {
          throw new AuthenticationError('Access denied. Check your permissions.', 403);
        }
        
        if (error.response?.status && error.response.status >= 400) {
          const responseData = error.response.data as { message?: string } | undefined;
          const message = responseData?.message || error.message || 'API request failed';
          throw new ApiError(message, error.response.status);
        }
        
        throw handleError(error);
      }
    );
  }

  async getProcessDefinitions(): Promise<ProcessDefinition[]> {
    try {
      const response = await this.client.get<ProcessDefinition[]>('/process-definition');
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  }

  async getProcessInstances(definitionId?: string): Promise<ProcessInstance[]> {
    try {
      const params = definitionId ? { processDefinitionId: definitionId } : {};
      const response = await this.client.get<ProcessInstance[]>('/process-instance', { params });
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  }

  async getIncidents(definitionId?: string): Promise<Incident[]> {
    try {
      const params = definitionId ? { processDefinitionId: definitionId } : {};
      const response = await this.client.get<Incident[]>('/incident', { params });
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  }

  async getJobs(jobDefinitionId?: string): Promise<Job[]> {
    try {
      const params = jobDefinitionId ? { jobDefinitionId } : {};
      const response = await this.client.get<Job[]>('/job', { params });
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  }

  async getJobById(jobId: string): Promise<Job> {
    try {
      const response = await this.client.get<Job>(`/job/${jobId}`);
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  }

  async getProcessStatistics(filterKey?: string): Promise<ProcessStatistic[]> {
    try {
      const [definitions, instances, incidents] = await Promise.all([
        this.getProcessDefinitions(),
        this.getProcessInstances(),
        this.getIncidents(),
      ]);

      const filteredDefinitions = filterKey
        ? definitions.filter(def => def.key.includes(filterKey))
        : definitions;

      return filteredDefinitions.map(definition => {
        const definitionInstances = instances.filter(
          instance => instance.definitionId === definition.id
        );
        
        const definitionIncidents = incidents.filter(
          incident => incident.processDefinitionId === definition.id
        );

        const runningInstances = definitionInstances.filter(
          instance => !instance.ended && !instance.suspended
        );

        return {
          definition,
          instances: definitionInstances.length,
          running: runningInstances.length,
          incidents: definitionIncidents.length,
        };
      });
    } catch (error) {
      throw handleError(error);
    }
  }

  async getIncidentStatistics(filterKey?: string, includeJobDetails?: boolean): Promise<IncidentStatistic[]> {
    try {
      const [definitions, incidents] = await Promise.all([
        this.getProcessDefinitions(),
        this.getIncidents(),
      ]);

      const filteredDefinitions = filterKey
        ? definitions.filter(def => def.key.includes(filterKey))
        : definitions;

      const statsPromises = filteredDefinitions.map(async definition => {
        const definitionIncidents = incidents.filter(
          incident => incident.processDefinitionId === definition.id
        );

        if (definitionIncidents.length === 0) {
          return null;
        }

        const incidentsWithJobDetails = includeJobDetails
          ? await Promise.all(
              definitionIncidents.map(async incident => {
                if (incident.incidentType === 'failedJob' && incident.configuration) {
                  try {
                    const job = await this.getJobById(incident.configuration);
                    return {
                      ...incident,
                      jobDetails: {
                        exceptionMessage: job.exceptionMessage,
                        exceptionStackTrace: job.exceptionStacktrace,
                        retries: job.retries,
                      },
                    };
                  } catch {
                    return incident;
                  }
                }
                return incident;
              })
            )
          : definitionIncidents;

        const incidentTypes: Record<string, number> = {};
        incidentsWithJobDetails.forEach(incident => {
          incidentTypes[incident.incidentType] = (incidentTypes[incident.incidentType] || 0) + 1;
        });

        return {
          definition,
          incidents: incidentsWithJobDetails,
          totalIncidents: incidentsWithJobDetails.length,
          incidentTypes,
        };
      });

      const stats = await Promise.all(statsPromises);
      const filteredStats = stats.filter((stat): stat is IncidentStatistic => stat !== null);
      
      // Sort by total incidents in descending order (highest first)
      return filteredStats.sort((a, b) => b.totalIncidents - a.totalIncidents);
    } catch (error) {
      throw handleError(error);
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      await this.client.get('/version');
      return true;
    } catch {
      return false;
    }
  }
}