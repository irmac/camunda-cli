#!/usr/bin/env node

import { program } from 'commander';
import { createStatsCommand, createIncidentsCommand, createOverviewCommand, createConfigCommand } from './commands';

const VERSION = '1.0.0';

program
  .name('camunda-util')
  .description('Command line utility for Camunda BPMN engine (v7) statistics and incident reporting')
  .version(VERSION);

program.addCommand(createStatsCommand());
program.addCommand(createIncidentsCommand());
program.addCommand(createOverviewCommand());
program.addCommand(createConfigCommand());

program
  .option('--verbose', 'Enable verbose output')
  .hook('preAction', (thisCommand) => {
    if (thisCommand.opts().verbose) {
      process.env.VERBOSE = 'true';
    }
  });

if (process.argv.length <= 2) {
  program.help();
}

program.parse(process.argv);