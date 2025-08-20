import { Command } from 'commander';
import ora from 'ora';
import { CamundaClient } from '../services';
import { mergeConfig } from '../utils/config';
import { formatProcessStatistics, formatError, formatSuccess } from '../utils/formatters';
import type { CommandOptions, OutputFormat } from '../types';

export const createStatsCommand = (): Command => {
  const statsCommand = new Command('stats');
  
  statsCommand
    .description('Show running process statistics')
    .option('--host <url>', 'Camunda engine URL')
    .option('--auth <type>', 'Authentication type (basic|bearer|none)', 'none')
    .option('--format <type>', 'Output format (table|json|csv)', 'table')
    .option('--filter <key>', 'Filter by process definition key')
    .option('--verbose', 'Enable verbose output')
    .option('--output <file>', 'Save output to file')
    .action(async (options: CommandOptions) => {
      const spinner = ora('Fetching process statistics...').start();
      
      try {
        const config = await mergeConfig({
          baseUrl: options.host,
          authType: options.auth,
        });

        const client = new CamundaClient(config);
        
        if (options.verbose) {
          spinner.text = 'Checking connection to Camunda...';
          const isHealthy = await client.healthCheck();
          if (!isHealthy) {
            spinner.fail('Cannot connect to Camunda engine');
            return;
          }
          spinner.text = 'Fetching process statistics...';
        }

        const stats = await client.getProcessStatistics(options.filter);
        
        spinner.succeed(`Found ${stats.length} process definitions`);

        const output = formatProcessStatistics(
          stats,
          (options.format as OutputFormat) || 'table'
        );

        if (options.output) {
          const fs = await import('fs/promises');
          await fs.writeFile(options.output, output);
          console.log(formatSuccess(`Output saved to ${options.output}`));
        } else {
          console.log(output);
        }

      } catch (error) {
        spinner.fail('Failed to fetch statistics');
        console.error(formatError(error as Error));
        process.exit(1);
      }
    });

  return statsCommand;
};