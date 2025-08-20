# Camunda Util

A command line utility for Camunda BPMN engine (v7) that provides comprehensive statistics and incident reporting for process monitoring and troubleshooting.

## Features

- **Process Statistics**: View running process instances grouped by definition
- **Incident Reporting**: Monitor processes in error states with detailed information
- **Combined Overview**: Get a complete picture of your Camunda environment
- **Multiple Output Formats**: Table, JSON, and CSV output options
- **Flexible Configuration**: Support for config files, environment variables, and command-line options
- **Authentication Support**: Basic auth, bearer token, or no authentication
- **Professional CLI**: Colorized output, progress indicators, and intuitive commands

## Installation

```bash
npm install -g camunda-util
```

Or run directly with npx:

```bash
npx camunda-util --help
```

## Quick Start

1. **Configure your Camunda connection:**
   ```bash
   camunda-util config set baseUrl http://localhost:8080/engine-rest
   camunda-util config set authType basic
   camunda-util config set username demo
   camunda-util config set password demo
   ```

2. **View process statistics:**
   ```bash
   camunda-util stats
   ```

3. **Check for incidents:**
   ```bash
   camunda-util incidents
   ```

4. **Get complete overview:**
   ```bash
   camunda-util overview
   ```

## Commands

### `camunda-util stats`

Display running process statistics grouped by process definition.

**Options:**
- `--host <url>`: Override Camunda engine URL
- `--format <type>`: Output format (table|json|csv)
- `--filter <key>`: Filter by process definition key
- `--output <file>`: Save output to file
- `--verbose`: Enable detailed progress information

**Example:**
```bash
camunda-util stats --format json --filter payment-process
```

### `camunda-util incidents`

Show incident reports for processes in error states.

**Options:**
- `--host <url>`: Override Camunda engine URL
- `--format <type>`: Output format (table|json|csv)
- `--filter <key>`: Filter by process definition key
- `--output <file>`: Save output to file
- `--verbose`: Enable detailed progress information

**Example:**
```bash
camunda-util incidents --format csv --output incidents-report.csv
```

### `camunda-util overview`

Combined view showing both process statistics and incident details.

**Options:**
- `--host <url>`: Override Camunda engine URL
- `--format <type>`: Output format (table|json|csv)
- `--filter <key>`: Filter by process definition key
- `--output <file>`: Save output to file
- `--verbose`: Enable detailed progress information

### `camunda-util config`

Manage configuration settings.

**Subcommands:**
- `list`: Show all configuration values
- `get <key>`: Get specific configuration value
- `set <key> <value>`: Set configuration value

**Configuration Keys:**
- `baseUrl`: Camunda engine REST API URL
- `authType`: Authentication type (basic|bearer|none)
- `username`: Username for basic auth
- `password`: Password for basic auth
- `token`: Bearer token for token auth
- `timeout`: Request timeout in milliseconds

## Configuration

### Configuration Priority

Configuration is resolved in this order (highest to lowest priority):
1. Command line options (`--host`, `--auth`)
2. Environment variables
3. Configuration file (`~/.camunda-util/config.json`)
4. Default values

### Environment Variables

```bash
export CAMUNDA_URL=http://localhost:8080/engine-rest
export CAMUNDA_AUTH_TYPE=basic
export CAMUNDA_USERNAME=demo
export CAMUNDA_PASSWORD=demo
export CAMUNDA_TOKEN=your-bearer-token
export CAMUNDA_TIMEOUT=30000
```

### Configuration File

The configuration file is stored at `~/.camunda-util/config.json`:

```json
{
  "baseUrl": "http://localhost:8080/engine-rest",
  "authType": "basic",
  "username": "demo",
  "password": "demo",
  "timeout": 30000
}
```

## Output Formats

### Table Format (Default)
Human-readable table output with colors and formatting:

```
┌─────────────────┬──────────────────┬─────────┬────────────────┬─────────┬───────────┐
│ Process Key     │ Process Name     │ Version │ Total Instances│ Running │ Incidents │
├─────────────────┼──────────────────┼─────────┼────────────────┼─────────┼───────────┤
│ payment-process │ Payment Process  │ 1       │ 25             │ 20      │ 2         │
└─────────────────┴──────────────────┴─────────┴────────────────┴─────────┴───────────┘
```

### JSON Format
Structured JSON output suitable for programmatic processing:

```json
[
  {
    "definition": {
      "id": "payment-process:1:abc123",
      "key": "payment-process",
      "name": "Payment Process",
      "version": 1
    },
    "instances": 25,
    "running": 20,
    "incidents": 2
  }
]
```

### CSV Format
Comma-separated values for spreadsheet import:

```csv
Process Key,Process Name,Version,Total Instances,Running,Incidents
payment-process,Payment Process,1,25,20,2
```

## Authentication

### Basic Authentication
```bash
camunda-util config set authType basic
camunda-util config set username your-username
camunda-util config set password your-password
```

### Bearer Token Authentication
```bash
camunda-util config set authType bearer
camunda-util config set token your-jwt-token
```

### No Authentication
```bash
camunda-util config set authType none
```

## Error Handling

The tool provides clear error messages for common issues:

- **Connection errors**: Network connectivity problems
- **Authentication errors**: Invalid credentials or permissions
- **API errors**: Camunda REST API issues
- **Configuration errors**: Invalid settings or missing values

## Examples

### Monitor Production Environment
```bash
# Set up production config
camunda-util config set baseUrl https://camunda.prod.example.com/engine-rest
camunda-util config set authType bearer
camunda-util config set token $PROD_TOKEN

# Get overview and save to file
camunda-util overview --output daily-report.json --format json
```

### Troubleshoot Specific Process
```bash
# Check incidents for a specific process
camunda-util incidents --filter order-fulfillment --verbose

# Get detailed statistics
camunda-util stats --filter order-fulfillment --format json
```

### Export Data for Analysis
```bash
# Export all data to CSV
camunda-util overview --format csv --output camunda-report.csv

# Filter and export specific process data
camunda-util stats --filter payment --format csv --output payment-stats.csv
```

## Development

### DevContainer Support

This project includes comprehensive DevContainer support for consistent development environments. The DevContainer includes:

- **Pre-configured Development Environment**: Node.js 20, TypeScript, and all development tools
- **Integrated Camunda Engine**: Ready-to-use Camunda BPM Platform 7.20.0
- **VS Code Extensions**: All necessary extensions pre-installed
- **Shell Aliases**: Convenient shortcuts for common commands
- **Database Options**: H2 (default) and PostgreSQL for testing

#### Using DevContainers

1. **Prerequisites:**
   - Install [Docker](https://docs.docker.com/get-docker/)
   - Install [VS Code](https://code.visualstudio.com/)
   - Install the [Dev Containers extension](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers)

2. **Open in DevContainer:**
   ```bash
   git clone <repository-url>
   cd camunda-util
   code .
   # Click "Reopen in Container" when prompted, or use Command Palette: "Dev Containers: Reopen in Container"
   ```

3. **First-time Setup:**
   The DevContainer will automatically:
   - Install all dependencies
   - Build the project
   - Start Camunda engine
   - Configure development tools

4. **Available Services:**
   - **Camunda Engine**: http://localhost:8080/camunda (admin/admin)
   - **Camunda REST API**: http://localhost:8080/engine-rest
   - **PostgreSQL** (optional): localhost:5432
   - **Redis** (optional): localhost:6379

#### DevContainer Commands

**CLI Shortcuts:**
```bash
cu              # Run camunda-util CLI
cus             # Show process statistics
cui             # Show incidents
cuo             # Show overview
cuc             # Manage configuration
```

**Development Commands:**
```bash
dev             # Start development mode
build           # Build the project
test            # Run tests
lint            # Lint code
format          # Format code with Prettier
typecheck       # Run TypeScript checks
```

**Docker Management:**
```bash
dcup            # Start all services
dcdown          # Stop all services
dclogs          # View Camunda logs
dcstatus        # Check Camunda health
```

**NPM Scripts:**
```bash
npm run dev:watch          # Development with auto-restart
npm run test:watch         # Tests with auto-run
npm run test:coverage      # Generate coverage report
npm run camunda:start      # Start only Camunda
npm run camunda:stop       # Stop Camunda
npm run camunda:logs       # View Camunda logs
npm run camunda:status     # Check Camunda status
```

### Building from Source (Traditional)

If you prefer not to use DevContainers:

```bash
git clone <repository-url>
cd camunda-util
npm install
npm run build
```

### Running Tests
```bash
npm test                # Run once
npm run test:watch      # Watch mode
npm run test:coverage   # With coverage
```

### Code Quality
```bash
npm run lint           # ESLint
npm run lint:fix       # Auto-fix issues
npm run typecheck      # TypeScript checks
npm run format         # Prettier formatting
npm run format:check   # Check formatting
npm run precommit      # Run all checks
```

### Development Workflow

1. **Start Development Environment:**
   ```bash
   # In DevContainer
   dcup                    # Start services
   npm run dev:watch       # Start development mode
   
   # Or traditional
   npm run camunda:start   # Start Camunda
   npm run dev            # Start development
   ```

2. **Make Changes:**
   - Edit TypeScript files in `src/`
   - Tests auto-run in watch mode
   - Build auto-updates on save

3. **Test Your Changes:**
   ```bash
   cu stats --verbose     # Test stats command
   cui --format json      # Test incidents command
   cuo --host localhost   # Test overview command
   ```

4. **Quality Checks:**
   ```bash
   npm run precommit      # Run all checks before committing
   ```

### Testing with Real Camunda Instance

The DevContainer includes a fully functional Camunda engine for testing:

1. **Access Camunda Cockpit:**
   - URL: http://localhost:8080/camunda
   - Username: `admin`
   - Password: `admin`

2. **Deploy Test Processes:**
   - Use Camunda Modeler to create BPMN files
   - Deploy via Cockpit or REST API
   - Start process instances for testing

3. **Test CLI Commands:**
   ```bash
   # Configure CLI to use local Camunda
   cuc set baseUrl http://localhost:8080/engine-rest
   
   # Test commands
   cus --verbose          # View process statistics
   cui --format table     # Check for incidents
   cuo --format json      # Complete overview
   ```

### Debugging

VS Code is pre-configured with debug configurations:

- **Debug CLI**: Debug the CLI with breakpoints
- **Debug CLI Stats**: Debug stats command specifically
- **Debug CLI Incidents**: Debug incidents command
- **Debug Tests**: Debug Jest tests
- **Attach to Process**: Attach to running Node.js process

Use `F5` to start debugging or select from the Debug panel.

## Requirements

- Node.js >= 18.0.0
- Camunda BPM Platform 7.x with REST API enabled
- Network access to Camunda engine

## License

MIT License - see LICENSE file for details.

## Support

For issues and feature requests, please create an issue in the project repository.