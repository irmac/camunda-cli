import { Command } from 'commander';
import ora from 'ora';
import { CamundaClient } from '../services';
import { mergeConfig } from '../utils/config';
import { formatOverview, formatError, formatSuccess } from '../utils/formatters';
import type { CommandOptions, OutputFormat } from '../types';

export const createOverviewCommand = (): Command => {
  const overviewCommand = new Command('overview');
  
  overviewCommand
    .description('Show combined statistics and incidents')
    .option('--host <url>', 'Camunda engine URL')
    .option('--auth <type>', 'Authentication type (basic|bearer|none)', 'none')
    .option('--format <type>', 'Output format (table|json|csv)', 'table')
    .option('--filter <key>', 'Filter by process definition key')
    .option('--verbose', 'Enable verbose output')
    .option('--output <file>', 'Save output to file')
    .action(async (options: CommandOptions) => {
      const spinner = ora('Fetching process overview...').start();
      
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
          spinner.text = 'Fetching comprehensive data...';
        }

        const [processStats, incidentStats] = await Promise.all([
          client.getProcessStatistics(options.filter),
          client.getIncidentStatistics(options.filter),
        ]);
        
        const totalProcesses = processStats.length;
        const totalIncidents = processStats.reduce((sum, stat) => sum + stat.incidents, 0);
        
        spinner.succeed(`Overview complete: ${totalProcesses} processes, ${totalIncidents} incidents`);

        const output = formatOverview(
          processStats,
          incidentStats,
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
        spinner.fail('Failed to fetch overview');
        console.error(formatError(error as Error));
        process.exit(1);
      }
    });

  return overviewCommand;
};