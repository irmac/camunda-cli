import { promises as fs } from 'fs';
import { homedir } from 'os';
import { join } from 'path';
import type { CamundaConfig, AuthType } from '../types';

const CONFIG_DIR = join(homedir(), '.camunda-util');
const CONFIG_FILE = join(CONFIG_DIR, 'config.json');

const DEFAULT_CONFIG: CamundaConfig = {
  baseUrl: 'http://localhost:8080/engine-rest',
  authType: 'none',
  timeout: 30000,
};

export const ensureConfigDir = async (): Promise<void> => {
  try {
    await fs.access(CONFIG_DIR);
  } catch {
    await fs.mkdir(CONFIG_DIR, { recursive: true });
  }
};

export const loadConfig = async (): Promise<CamundaConfig> => {
  try {
    await ensureConfigDir();
    const configData = await fs.readFile(CONFIG_FILE, 'utf8');
    const userConfig = JSON.parse(configData) as Partial<CamundaConfig>;
    return { ...DEFAULT_CONFIG, ...userConfig };
  } catch {
    return DEFAULT_CONFIG;
  }
};

export const saveConfig = async (config: Partial<CamundaConfig>): Promise<void> => {
  await ensureConfigDir();
  const currentConfig = await loadConfig();
  const newConfig = { ...currentConfig, ...config };
  await fs.writeFile(CONFIG_FILE, JSON.stringify(newConfig, null, 2));
};

export const getConfigFromEnv = (): Partial<CamundaConfig> => {
  const config: Partial<CamundaConfig> = {};
  
  if (process.env.CAMUNDA_URL) {
    config.baseUrl = process.env.CAMUNDA_URL;
  }
  
  if (process.env.CAMUNDA_AUTH_TYPE) {
    config.authType = process.env.CAMUNDA_AUTH_TYPE as AuthType;
  }
  
  if (process.env.CAMUNDA_USERNAME) {
    config.username = process.env.CAMUNDA_USERNAME;
  }
  
  if (process.env.CAMUNDA_PASSWORD) {
    config.password = process.env.CAMUNDA_PASSWORD;
  }
  
  if (process.env.CAMUNDA_TOKEN) {
    config.token = process.env.CAMUNDA_TOKEN;
  }
  
  if (process.env.CAMUNDA_TIMEOUT) {
    config.timeout = parseInt(process.env.CAMUNDA_TIMEOUT, 10);
  }
  
  return config;
};

export const mergeConfig = async (
  cmdOptions: Partial<CamundaConfig>
): Promise<CamundaConfig> => {
  const fileConfig = await loadConfig();
  const envConfig = getConfigFromEnv();
  
  // Filter out undefined values from cmdOptions to prevent overriding config
  const filteredCmdOptions = Object.fromEntries(
    Object.entries(cmdOptions).filter(([_, value]) => value !== undefined)
  );
  
  return {
    ...fileConfig,
    ...envConfig,
    ...filteredCmdOptions,
  };
};