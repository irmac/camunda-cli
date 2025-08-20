import inquirer from 'inquirer';
import chalk from 'chalk';
import type { CamundaClient } from '../services';
import type { IncidentStatistic } from '../types';
import { formatIncidentDetailsTable, formatTableWithWrapping } from '../utils/table-formatter';

export const createInteractiveIncidentsHandler = (client: CamundaClient) => {
  return async (): Promise<void> => {
    let running = true;
    
    while (running) {
      try {
        console.clear();
        console.log(chalk.bold.blue('🔍 Interactive Incident Explorer\n'));
        
        // Fetch incident statistics
        const incidentStats = await client.getIncidentStatistics(undefined, false);
        
        if (incidentStats.length === 0) {
          console.log(chalk.green('✅ No incidents found!'));
          return;
        }
        
        // Display summary table
        displayIncidentSummary(incidentStats);
        
        // Main menu
        const { action } = await inquirer.prompt([
          {
            type: 'list',
            name: 'action',
            message: 'What would you like to do?',
            choices: [
              { name: '📋 Select a process to view incident details', value: 'select' },
              { name: '🔄 Refresh data', value: 'refresh' },
              { name: '❌ Exit', value: 'exit' },
            ],
          },
        ]);
        
        switch (action) {
          case 'select':
            await handleProcessSelection(incidentStats);
            break;
          case 'refresh':
            // Continue loop to refresh
            break;
          case 'exit':
            running = false;
            break;
        }
        
      } catch (error) {
        console.error(chalk.red('Error:', (error as Error).message));
        await inquirer.prompt([{
          type: 'input',
          name: 'continue',
          message: 'Press Enter to continue...',
        }]);
      }
    }
  };
};

const displayIncidentSummary = (stats: IncidentStatistic[]): void => {
  const headers = ['Process Key', 'Process Name', 'Total Incidents', 'Incident Types'];
  
  const data = stats.map(stat => {
    const incidentTypes = Object.entries(stat.incidentTypes)
      .map(([type, count]) => `${type}: ${count}`)
      .join(', ');

    return [
      stat.definition.key,
      stat.definition.name || 'N/A',
      stat.totalIncidents.toString(),
      incidentTypes,
    ];
  });

  const table = formatTableWithWrapping(data, headers, {
    maxWidth: process.stdout.columns || 120,
    colorizeHeaders: true,
    headerColor: chalk.cyan,
  });

  const summary = `${chalk.bold('Summary:')} ${stats.length} processes with incidents, ` +
    `${stats.reduce((sum, s) => sum + s.totalIncidents, 0)} total incidents`;

  console.log(table);
  console.log('\n' + summary + '\n');
};

const handleProcessSelection = async (stats: IncidentStatistic[]): Promise<void> => {
  const choices = stats.map(stat => ({
    name: `${stat.definition.name || stat.definition.key} (${stat.totalIncidents} incidents)`,
    value: stat.definition.key,
  }));

  const { selectedProcess } = await inquirer.prompt([
    {
      type: 'list',
      name: 'selectedProcess',
      message: 'Select a process to view incident details:',
      choices: [
        ...choices,
        { name: '← Back to main menu', value: 'back' },
      ],
    },
  ]);

  if (selectedProcess === 'back') {
    return;
  }

  const selectedStat = stats.find(s => s.definition.key === selectedProcess);
  if (selectedStat) {
    await displayIncidentDetails(selectedStat);
  }
};

const displayIncidentDetails = async (stat: IncidentStatistic): Promise<void> => {
  console.clear();
  console.log(chalk.bold.blue(`📋 Incident Details: ${stat.definition.name || stat.definition.key}\n`));
  
  // Prepare incident data for the enhanced table formatter
  const incidentsData = stat.incidents.map(incident => {
    const timestamp = new Date(incident.incidentTimestamp).toLocaleString();
    
    // Debug: Log incident object to help diagnose message issues  
    if (process.env.NODE_ENV !== 'test') {
      console.debug('Incident object keys:', Object.keys(incident));
      console.debug('incidentMessage value:', incident.incidentMessage);
      console.debug('incidentMessage type:', typeof incident.incidentMessage);
    }
    
    // Handle different possible field names and ensure we have a proper string
    let message = incident.incidentMessage;
    
    // Check if message exists and is not empty/whitespace
    if (!message || (typeof message === 'string' && message.trim().length === 0)) {
      message = chalk.gray('No message');
    } else {
      // Ensure it's a string and trim whitespace
      message = String(message).trim();
    }
    const activity = incident.activityId || chalk.gray('N/A');
    
    // For different incident types, the failing activity may be different
    let failingActivity = chalk.gray('N/A');
    if (incident.incidentType === 'failedJob') {
      failingActivity = incident.activityId || chalk.gray('N/A');
    } else if (incident.incidentType === 'failedExternalTask') {
      failingActivity = incident.activityId || chalk.gray('N/A');
    } else {
      failingActivity = chalk.gray('See Activity');
    }

    return {
      message,
      timestamp,
      activity,
      failingActivity,
      processInstance: incident.processInstanceId,
    };
  });

  // Use the enhanced table formatter that handles text wrapping
  const table = formatIncidentDetailsTable(incidentsData, {
    maxWidth: process.stdout.columns || 120,
  });

  console.log(table);
  console.log(`\n${chalk.bold('Process:')} ${stat.definition.name || stat.definition.key}`);
  console.log(`${chalk.bold('Process Definition Key:')} ${stat.definition.key}`);
  console.log(`${chalk.bold('Total Incidents:')} ${chalk.red(stat.totalIncidents.toString())}`);
  
  const incidentTypes = Object.entries(stat.incidentTypes)
    .map(([type, count]) => `${type}: ${chalk.red(count.toString())}`)
    .join(', ');
  console.log(`${chalk.bold('Incident Types:')} ${incidentTypes}`);

  // Show incident breakdown by type
  if (Object.keys(stat.incidentTypes).length > 1) {
    console.log(`\n${chalk.bold('Incident Breakdown:')}`);
    Object.entries(stat.incidentTypes).forEach(([type, count]) => {
      const percentage = ((count / stat.totalIncidents) * 100).toFixed(1);
      console.log(`  ${type}: ${chalk.red(count.toString())} (${percentage}%)`);
    });
  }

  console.log('\n');

  await inquirer.prompt([
    {
      type: 'list',
      name: 'action',
      message: 'What would you like to do?',
      choices: [
        { name: '← Back to process list', value: 'back' },
        { name: '🏠 Back to main menu', value: 'main' },
      ],
    },
  ]);
};