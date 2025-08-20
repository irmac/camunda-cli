export class CamundaUtilError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode?: number
  ) {
    super(message);
    this.name = 'CamundaUtilError';
  }
}

export class ConfigError extends CamundaUtilError {
  constructor(message: string) {
    super(message, 'CONFIG_ERROR');
  }
}

export class AuthenticationError extends CamundaUtilError {
  constructor(message: string, statusCode?: number) {
    super(message, 'AUTH_ERROR', statusCode);
  }
}

export class ConnectionError extends CamundaUtilError {
  constructor(message: string) {
    super(message, 'CONNECTION_ERROR');
  }
}

export class ApiError extends CamundaUtilError {
  constructor(message: string, statusCode: number) {
    super(message, 'API_ERROR', statusCode);
  }
}

export const handleError = (error: unknown): CamundaUtilError => {
  if (error instanceof CamundaUtilError) {
    return error;
  }
  
  if (error instanceof Error) {
    if (error.message.includes('ECONNREFUSED')) {
      return new ConnectionError('Unable to connect to Camunda engine. Check if the service is running and the URL is correct.');
    }
    
    if (error.message.includes('timeout')) {
      return new ConnectionError('Request timed out. The Camunda engine may be slow to respond.');
    }
    
    return new CamundaUtilError(error.message, 'UNKNOWN_ERROR');
  }
  
  return new CamundaUtilError('An unknown error occurred', 'UNKNOWN_ERROR');
};