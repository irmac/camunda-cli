import { Command } from 'commander';
import { loadConfig, saveConfig } from '../utils/config';
import { formatSuccess, formatError, formatInfo } from '../utils/formatters';
import type { AuthType } from '../types';

export const createConfigCommand = (): Command => {
  const configCommand = new Command('config');
  
  configCommand
    .description('Manage configuration settings')
    .addCommand(createConfigGetCommand())
    .addCommand(createConfigSetCommand())
    .addCommand(createConfigListCommand());

  return configCommand;
};

const createConfigGetCommand = (): Command => {
  const getCommand = new Command('get');
  
  getCommand
    .description('Get configuration value')
    .argument('<key>', 'Configuration key (baseUrl|authType|username|timeout)')
    .action(async (key: string) => {
      try {
        const config = await loadConfig();
        
        if (key in config) {
          const value = config[key as keyof typeof config];
          console.log(formatInfo(`${key}: ${value}`));
        } else {
          console.error(formatError(new Error(`Configuration key "${key}" not found`)));
          process.exit(1);
        }
      } catch (error) {
        console.error(formatError(error as Error));
        process.exit(1);
      }
    });

  return getCommand;
};

const createConfigSetCommand = (): Command => {
  const setCommand = new Command('set');
  
  setCommand
    .description('Set configuration value')
    .argument('<key>', 'Configuration key (baseUrl|authType|username|password|token|timeout)')
    .argument('<value>', 'Configuration value')
    .action(async (key: string, value: string) => {
      try {
        const validKeys = ['baseUrl', 'authType', 'username', 'password', 'token', 'timeout'];
        
        if (!validKeys.includes(key)) {
          throw new Error(`Invalid configuration key. Valid keys: ${validKeys.join(', ')}`);
        }

        const configUpdate: Record<string, unknown> = {};
        
        if (key === 'authType') {
          const validAuthTypes: AuthType[] = ['basic', 'bearer', 'none'];
          if (!validAuthTypes.includes(value as AuthType)) {
            throw new Error(`Invalid auth type. Valid types: ${validAuthTypes.join(', ')}`);
          }
          configUpdate[key] = value as AuthType;
        } else if (key === 'timeout') {
          const timeoutValue = parseInt(value, 10);
          if (isNaN(timeoutValue) || timeoutValue <= 0) {
            throw new Error('Timeout must be a positive number');
          }
          configUpdate[key] = timeoutValue;
        } else {
          configUpdate[key] = value;
        }

        await saveConfig(configUpdate);
        console.log(formatSuccess(`Configuration updated: ${key} = ${value}`));
        
      } catch (error) {
        console.error(formatError(error as Error));
        process.exit(1);
      }
    });

  return setCommand;
};

const createConfigListCommand = (): Command => {
  const listCommand = new Command('list');
  
  listCommand
    .description('List all configuration values')
    .action(async () => {
      try {
        const config = await loadConfig();
        
        console.log(formatInfo('Current configuration:'));
        console.log(`  baseUrl: ${config.baseUrl}`);
        console.log(`  authType: ${config.authType}`);
        console.log(`  username: ${config.username || 'not set'}`);
        console.log(`  password: ${config.password ? '***' : 'not set'}`);
        console.log(`  token: ${config.token ? '***' : 'not set'}`);
        console.log(`  timeout: ${config.timeout}ms`);
        
      } catch (error) {
        console.error(formatError(error as Error));
        process.exit(1);
      }
    });

  return listCommand;
};