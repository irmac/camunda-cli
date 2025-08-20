import { Command } from 'commander';
import ora from 'ora';
import { CamundaClient } from '../services';
import { mergeConfig } from '../utils/config';
import { formatIncidentStatistics, formatError, formatSuccess } from '../utils/formatters';
import { createInteractiveIncidentsHandler } from './interactive-incidents';
import type { CommandOptions, OutputFormat } from '../types';

export const createIncidentsCommand = (): Command => {
  const incidentsCommand = new Command('incidents');
  
  incidentsCommand
    .description('Show incident reports')
    .option('--host <url>', 'Camunda engine URL')
    .option('--auth <type>', 'Authentication type (basic|bearer|none)', 'none')
    .option('--format <type>', 'Output format (table|json|csv)', 'table')
    .option('--filter <key>', 'Filter by process definition key')
    .option('--verbose', 'Enable verbose output')
    .option('--output <file>', 'Save output to file')
    .option('--interactive', 'Enable interactive mode for detailed incident exploration')
    .action(async (options: CommandOptions) => {
      const spinner = ora('Fetching incident reports...').start();
      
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
          spinner.text = 'Fetching incident reports...';
        }

        // Handle interactive mode
        if (options.interactive) {
          spinner.stop();
          const interactiveHandler = createInteractiveIncidentsHandler(client);
          await interactiveHandler();
          return;
        }

        const incidentStats = await client.getIncidentStatistics(options.filter, options.verbose);
        
        const totalIncidents = incidentStats.reduce((sum, stat) => sum + stat.totalIncidents, 0);
        spinner.succeed(`Found ${incidentStats.length} processes with incidents (${totalIncidents} total incidents)`);

        const output = formatIncidentStatistics(
          incidentStats,
          (options.format as OutputFormat) || 'table',
          { verbose: options.verbose }
        );

        if (options.output) {
          const fs = await import('fs/promises');
          await fs.writeFile(options.output, output);
          console.log(formatSuccess(`Output saved to ${options.output}`));
        } else {
          console.log(output);
        }

      } catch (error) {
        spinner.fail('Failed to fetch incidents');
        console.error(formatError(error as Error));
        process.exit(1);
      }
    });

  return incidentsCommand;
};