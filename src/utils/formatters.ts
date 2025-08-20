import Table from 'cli-table3';
import chalk from 'chalk';
import type { ProcessStatistic, IncidentStatistic, OutputFormat, FormatterOptions } from '../types';
import { formatTableWithWrapping } from './table-formatter';

export const formatProcessStatistics = (
  stats: ProcessStatistic[],
  format: OutputFormat
): string => {
  if (format === 'json') {
    return JSON.stringify(stats, null, 2);
  }

  if (format === 'csv') {
    const headers = ['Process Key', 'Process Name', 'Version', 'Total Instances', 'Running', 'Incidents'];
    const rows = stats.map(stat => [
      stat.definition.key,
      stat.definition.name || '',
      stat.definition.version.toString(),
      stat.instances.toString(),
      stat.running.toString(),
      stat.incidents.toString(),
    ]);
    
    return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
  }

  const table = new Table({
    head: [
      chalk.cyan('Process Key'),
      chalk.cyan('Process Name'),
      chalk.cyan('Version'),
      chalk.cyan('Total Instances'),
      chalk.cyan('Running'),
      chalk.cyan('Incidents'),
    ],
    style: { head: [], border: [] },
  });

  stats.forEach(stat => {
    table.push([
      stat.definition.key,
      stat.definition.name || chalk.gray('N/A'),
      stat.definition.version.toString(),
      stat.instances.toString(),
      stat.running > 0 ? chalk.green(stat.running.toString()) : chalk.gray('0'),
      stat.incidents > 0 ? chalk.red(stat.incidents.toString()) : chalk.gray('0'),
    ]);
  });

  const summary = `\n${chalk.bold('Summary:')} ${stats.length} process definitions, ` +
    `${stats.reduce((sum, s) => sum + s.instances, 0)} total instances, ` +
    `${stats.reduce((sum, s) => sum + s.running, 0)} running, ` +
    `${stats.reduce((sum, s) => sum + s.incidents, 0)} incidents`;

  return table.toString() + summary;
};

export const formatIncidentStatistics = (
  stats: IncidentStatistic[],
  format: OutputFormat,
  options: FormatterOptions = {}
): string => {
  if (format === 'json') {
    return JSON.stringify(stats, null, 2);
  }

  if (format === 'csv') {
    const headers = ['Process Key', 'Process Name', 'Total Incidents', 'Incident Types'];
    // Sort by total incidents in descending order for CSV as well
    const sortedStats = [...stats].sort((a, b) => b.totalIncidents - a.totalIncidents);
    const rows = sortedStats.map(stat => [
      stat.definition.key,
      stat.definition.name || '',
      stat.totalIncidents.toString(),
      Object.entries(stat.incidentTypes)
        .map(([type, count]) => `${type}:${count}`)
        .join(';'),
    ]);
    
    return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
  }

  if (stats.length === 0) {
    return chalk.green('✓ No incidents found');
  }

  // Sort by total incidents in descending order (highest first)
  const sortedStats = [...stats].sort((a, b) => b.totalIncidents - a.totalIncidents);

  // Use enhanced formatting if enabled or if verbose mode with long content
  const shouldUseEnhancedFormatting = options.enhancedFormatting || 
    (options.verbose && sortedStats.some(stat => 
      stat.incidents.some(incident => 
        (incident.incidentMessage && incident.incidentMessage.length > 50) ||
        (incident.jobDetails && incident.jobDetails.exceptionMessage && incident.jobDetails.exceptionMessage.length > 100)
      )
    ));

  if (shouldUseEnhancedFormatting) {
    return formatIncidentStatisticsWithEnhancedTable(sortedStats, options);
  }

  const tableHeaders = [
    chalk.cyan('Process Key'),
    chalk.cyan('Process Name'),
    chalk.cyan('Total Incidents'),
    chalk.cyan('Incident Types'),
  ];

  if (options.verbose) {
    tableHeaders.push(chalk.cyan('Error Details'));
  }

  const table = new Table({
    head: tableHeaders,
    style: { head: [], border: [] },
  });

  sortedStats.forEach(stat => {
    const incidentTypes = Object.entries(stat.incidentTypes)
      .map(([type, count]) => `${type}: ${chalk.red(count.toString())}`)
      .join('\n');

    const row = [
      stat.definition.key,
      stat.definition.name || chalk.gray('N/A'),
      chalk.red(stat.totalIncidents.toString()),
      incidentTypes,
    ];

    if (options.verbose) {
      const errorDetails = stat.incidents
        .map(incident => {
          const parts = [];
          
          // Show basic incident message for all incidents
          if (incident.incidentMessage) {
            parts.push(chalk.yellow(`${incident.incidentType}: ${incident.incidentMessage}`));
          }
          
          // Show detailed error information only for failedJob incidents
          if (incident.incidentType === 'failedJob' && incident.jobDetails) {
            const details = incident.jobDetails;
            
            if (details.exceptionMessage && details.exceptionMessage !== incident.incidentMessage) {
              parts.push(chalk.red(`Exception: ${details.exceptionMessage}`));
            }
            
            if (details.exceptionStackTrace) {
              const stackLines = details.exceptionStackTrace.split('\n').slice(0, 3);
              parts.push(chalk.gray(`Stack: ${stackLines.join('\n        ')}`));
            }
            
            if (details.retries !== undefined) {
              parts.push(chalk.yellow(`Retries: ${details.retries}`));
            }
          }
          
          return parts.join('\n');
        })
        .filter(detail => detail)
        .join('\n\n');

      row.push(errorDetails || chalk.gray('No error details available'));
    }

    table.push(row);
  });

  const summary = `\n${chalk.bold('Summary:')} ${sortedStats.length} processes with incidents, ` +
    `${sortedStats.reduce((sum, s) => sum + s.totalIncidents, 0)} total incidents`;

  return table.toString() + summary;
};

export const formatOverview = (
  processStats: ProcessStatistic[],
  incidentStats: IncidentStatistic[],
  format: OutputFormat
): string => {
  if (format === 'json') {
    return JSON.stringify({ processStats, incidentStats }, null, 2);
  }

  if (format === 'csv') {
    const processCSV = formatProcessStatistics(processStats, 'csv');
    const incidentCSV = formatIncidentStatistics(incidentStats, 'csv');
    return `Process Statistics:\n${processCSV}\n\nIncident Statistics:\n${incidentCSV}`;
  }

  const totalProcesses = processStats.length;
  const totalInstances = processStats.reduce((sum, s) => sum + s.instances, 0);
  const totalRunning = processStats.reduce((sum, s) => sum + s.running, 0);
  const totalIncidents = processStats.reduce((sum, s) => sum + s.incidents, 0);
  const processesWithIncidents = incidentStats.length;

  const incidentRate = totalInstances > 0 ? ((totalIncidents / totalInstances) * 100).toFixed(2) : '0';

  const overviewTable = new Table({
    head: [chalk.cyan('Metric'), chalk.cyan('Value')],
    style: { head: [], border: [] },
  });

  overviewTable.push(
    ['Total Process Definitions', totalProcesses.toString()],
    ['Total Process Instances', totalInstances.toString()],
    ['Running Instances', totalRunning > 0 ? chalk.green(totalRunning.toString()) : '0'],
    ['Total Incidents', totalIncidents > 0 ? chalk.red(totalIncidents.toString()) : '0'],
    ['Processes with Incidents', processesWithIncidents > 0 ? chalk.yellow(processesWithIncidents.toString()) : '0'],
    ['Incident Rate', totalIncidents > 0 ? chalk.red(`${incidentRate}%`) : chalk.green('0%')]
  );

  let result = chalk.bold.underline('Camunda Process Overview') + '\n\n' + overviewTable.toString();

  if (processStats.length > 0) {
    result += '\n\n' + chalk.bold('Process Statistics:') + '\n' +
      formatProcessStatistics(processStats, 'table');
  }

  if (incidentStats.length > 0) {
    result += '\n\n' + chalk.bold('Incident Details:') + '\n' +
      formatIncidentStatistics(incidentStats, 'table');
  }

  return result;
};

export const formatError = (error: Error): string => {
  return chalk.red(`Error: ${error.message}`);
};

export const formatSuccess = (message: string): string => {
  return chalk.green(`✓ ${message}`);
};

export const formatWarning = (message: string): string => {
  return chalk.yellow(`⚠ ${message}`);
};

export const formatInfo = (message: string): string => {
  return chalk.blue(`ℹ ${message}`);
};

/**
 * Enhanced incident statistics formatter with proper text wrapping
 */
const formatIncidentStatisticsWithEnhancedTable = (
  stats: IncidentStatistic[],
  options: FormatterOptions
): string => {
  const headers = ['Process Key', 'Process Name', 'Total Incidents', 'Incident Types'];
  if (options.verbose) {
    headers.push('Error Details');
  }

  const data = stats.map(stat => {
    const incidentTypes = Object.entries(stat.incidentTypes)
      .map(([type, count]) => `${type}: ${count}`)
      .join(', ');

    const row = [
      stat.definition.key,
      stat.definition.name || 'N/A',
      stat.totalIncidents.toString(),
      incidentTypes,
    ];

    if (options.verbose) {
      const errorDetails = stat.incidents
        .map(incident => {
          const parts = [];
          
          // Show basic incident message for all incidents
          if (incident.incidentMessage) {
            parts.push(`${incident.incidentType}: ${incident.incidentMessage}`);
          }
          
          // Show detailed error information only for failedJob incidents
          if (incident.incidentType === 'failedJob' && incident.jobDetails) {
            const details = incident.jobDetails;
            
            if (details.exceptionMessage && details.exceptionMessage !== incident.incidentMessage) {
              parts.push(`Exception: ${details.exceptionMessage}`);
            }
            
            if (details.exceptionStackTrace) {
              const stackLines = details.exceptionStackTrace.split('\n').slice(0, 2);
              parts.push(`Stack: ${stackLines.join(' | ')}`);
            }
            
            if (details.retries !== undefined) {
              parts.push(`Retries: ${details.retries}`);
            }
          }
          
          return parts.join(' | ');
        })
        .filter(detail => detail)
        .join(' || ');

      row.push(errorDetails || 'No error details available');
    }

    return row;
  });

  const table = formatTableWithWrapping(data, headers, {
    maxWidth: process.stdout.columns || 120,
    colorizeHeaders: true,
    headerColor: chalk.cyan,
  });

  const summary = `\n${chalk.bold('Summary:')} ${stats.length} processes with incidents, ` +
    `${stats.reduce((sum, s) => sum + s.totalIncidents, 0)} total incidents`;

  return table + summary;
};