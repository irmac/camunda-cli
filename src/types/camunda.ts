export type ProcessInstance = {

  id: string;
  definitionId: string;
  businessKey?: string;
  caseInstanceId?: string;
  ended: boolean;
  suspended: boolean;
  tenantId?: string;
  links?: Array<{ method: string; href: string; rel: string }>;
};

export type ProcessDefinition = {
  id: string;
  key: string;
  category: string;
  description?: string;
  name: string;
  version: number;
  resource: string;
  deploymentId: string;
  diagram?: string;
  suspended: boolean;
  tenantId?: string;
  versionTag?: string;
  historyTimeToLive?: number;
  startableInTasklist: boolean;
};

export type Job = {
  id: string;
  jobDefinitionId?: string;
  processInstanceId: string;
  processDefinitionId: string;
  executionId: string;
  retries?: number;
  exceptionMessage?: string;
  exceptionStacktrace?: string;
  failedActivityId?: string;
  suspended: boolean;
  priority: number;
  tenantId?: string;
  createTime: string;
  dueDate?: string;
};

export type JobDetails = {
  exceptionMessage?: string;
  exceptionStackTrace?: string;
  retries?: number;
};

export type Incident = {
  id: string;
  processDefinitionId: string;
  processInstanceId: string;
  executionId: string;
  incidentTimestamp: string;
  incidentType: string;
  activityId?: string;
  causeIncidentId?: string;
  rootCauseIncidentId?: string;
  configuration?: string;
  incidentMessage?: string;
  tenantId?: string;
  jobDefinitionId?: string;
  annotation?: string;
  jobDetails?: JobDetails;
};

export type CamundaApiResponse<T> = {
  data: T[];
  count?: number;
};

export type ProcessStatistic = {
  definition: ProcessDefinition;
  instances: number;
  running: number;
  incidents: number;
};

export type IncidentStatistic = {
  definition: ProcessDefinition;
  incidents: Incident[];
  totalIncidents: number;
  incidentTypes: Record<string, number>;
};

export type AuthType = 'basic' | 'bearer' | 'none';

export type CamundaConfig = {
  baseUrl: string;
  authType: AuthType;
  username?: string;
  password?: string;
  token?: string;
  timeout?: number;
};

export type OutputFormat = 'table' | 'json' | 'csv';

export type CommandOptions = {
  host?: string;
  auth?: AuthType;
  format?: OutputFormat;
  filter?: string;
  verbose?: boolean;
  output?: string;
  interactive?: boolean;
};

export type FormatterOptions = {
  verbose?: boolean;
  enhancedFormatting?: boolean;
};

export type DetailedIncident = Incident & {
  processInstanceBusinessKey?: string;
  failedActivityId?: string;
  failedActivityName?: string;
};

export type InteractiveOptions = {
  interactive?: boolean;
};
