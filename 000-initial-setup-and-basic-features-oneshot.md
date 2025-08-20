Create a Command Line Utility for Camunda BPMN Engine (v7) Statistics

  Build a TypeScript-based command line tool that connects to Camunda BPMN engine (v7) running in Spring Boot 3 services to provide process statistics and incident reporting.

  Core Requirements:

  1. Process Statistics Command (camunda-util stats)
    - Display running process instances grouped by process definition
    - Show count of active instances per process definition
    - Include process definition name, key, and version
    - Format output in a readable table format
  2. Incident Reporting Command (camunda-util incidents)
    - List processes in incident states grouped by process definition
    - Show incident types, messages, and counts
    - Display which specific process instances are affected
    - Include incident creation timestamps
  3. Combined Overview Command (camunda-util overview)
    - Single command showing both running processes and incidents
    - Side-by-side comparison of healthy vs incident states
    - Summary statistics (total running, total incidents, incident rate)

  Technical Specifications:

  - Language: TypeScript with Node.js
  - CLI Framework: Use commander.js for command parsing
  - HTTP Client: Use axios for Camunda REST API calls
  - Output Formatting: Use cli-table3 for tabular output
  - Configuration: Support config file and environment variables for Camunda connection details

  Camunda Integration:
  - Connect via Camunda REST API (typically at /engine-rest/)
  - Use endpoints:
    - /process-instance for running processes
    - /incident for incident data
    - /process-definition for definition metadata
  - Support authentication (basic auth, bearer token)
  - Handle pagination for large datasets

  Configuration Options:
  - Camunda base URL
  - Authentication credentials
  - Output format preferences (table, JSON, CSV)
  - Filtering options (by process definition key, date ranges)

  CLI Structure:
  camunda-util <command> [options]

  Commands:
    stats         Show running process statistics
    incidents     Show incident reports
    overview      Show combined statistics and incidents
    config        Manage configuration settings

  Options:
    --host <url>          Camunda engine URL
    --auth <type>         Authentication type (basic|bearer)
    --format <type>       Output format (table|json|csv)
    --filter <key>        Filter by process definition key
    --help               Show help

  Error Handling:
  - Graceful handling of connection failures
  - Clear error messages for authentication issues
  - Timeout handling for slow API responses
  - Validation of configuration parameters

  Output Examples:
  - Colorized console output for better readability
  - Progress indicators for long-running queries
  - Export capabilities for further analysis
  - Optional verbose mode for debugging

  Please implement this as a professional CLI tool with proper TypeScript types, comprehensive error handling, and a clean, intuitive user interface.
