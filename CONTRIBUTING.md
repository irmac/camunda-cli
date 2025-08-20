# Contributing to Camunda Util

Thank you for your interest in contributing to Camunda Util! This guide will help you get started with development using our DevContainer setup.

## Getting Started

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/)
- [VS Code](https://code.visualstudio.com/)
- [Dev Containers extension](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers)

### Development Setup

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd camunda-util
   ```

2. **Open in DevContainer:**
   ```bash
   code .
   # When prompted, click "Reopen in Container"
   # Or use Command Palette: "Dev Containers: Reopen in Container"
   ```

3. **Wait for setup:**
   The DevContainer will automatically:
   - Install dependencies
   - Build the project
   - Start Camunda engine
   - Configure development environment

## Development Workflow

### Making Changes

1. **Create a feature branch:**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Start development environment:**
   ```bash
   dcup              # Start all services
   npm run dev:watch # Start development with auto-rebuild
   npm run test:watch # Start tests in watch mode
   ```

3. **Make your changes:**
   - Edit files in `src/`
   - Add tests for new functionality
   - Update documentation as needed

4. **Test your changes:**
   ```bash
   # Test CLI commands
   cu stats --verbose
   cui --format json
   cuo --host localhost:8080
   
   # Run quality checks
   npm run precommit
   ```

### Code Standards

#### TypeScript Guidelines
- Use strict TypeScript mode (already configured)
- No `any` types - use `unknown` if type is truly unknown
- Use explicit typing where it aids clarity
- Follow existing patterns and conventions

#### Code Style
- Use Prettier for formatting (configured to run on save)
- Follow ESLint rules (configured in `.eslintrc.js`)
- Use meaningful variable and function names
- Keep functions small and focused

#### Testing
- Write tests for all new functionality
- Test behavior, not implementation details
- Use the existing test patterns
- Aim for comprehensive test coverage

### Commit Guidelines

1. **Run pre-commit checks:**
   ```bash
   npm run precommit
   ```

2. **Use conventional commit messages:**
   ```
   feat: add new feature
   fix: correct bug
   docs: update documentation
   refactor: improve code structure
   test: add or update tests
   chore: maintenance tasks
   ```

3. **Keep commits focused:**
   - One logical change per commit
   - Include relevant tests with feature commits
   - Update documentation with user-facing changes

## Testing

### Running Tests

```bash
npm test                # Run all tests once
npm run test:watch      # Run tests in watch mode
npm run test:coverage   # Generate coverage report
```

### Writing Tests

- Place test files alongside source files with `.test.ts` extension
- Use descriptive test names that explain the behavior
- Follow the existing test patterns and utilities
- Test both success and error scenarios

### Testing with Camunda

The DevContainer includes a full Camunda instance for integration testing:

1. **Access Camunda:**
   - Cockpit: http://localhost:8080/camunda (admin/admin)
   - REST API: http://localhost:8080/engine-rest

2. **Create test scenarios:**
   - Deploy test processes via Cockpit
   - Create process instances
   - Test CLI commands against real data

3. **Use development shortcuts:**
   ```bash
   cuc set baseUrl http://localhost:8080/engine-rest
   cus --verbose    # Test with real data
   ```

## Project Structure

```
src/
├── commands/        # CLI command implementations
│   ├── stats.ts    # Process statistics command
│   ├── incidents.ts # Incident reporting command
│   ├── overview.ts # Combined overview command
│   └── config.ts   # Configuration management
├── services/        # External service clients
│   └── camunda-client.ts # Camunda API client
├── types/          # TypeScript type definitions
│   └── camunda.ts  # Camunda-specific types
├── utils/          # Utility functions
│   ├── config.ts   # Configuration management
│   ├── errors.ts   # Error handling
│   └── formatters.ts # Output formatting
├── cli.ts          # Main CLI entry point
└── index.ts        # Library exports
```

## Adding Features

### New Commands

1. **Create command file** in `src/commands/`:
   ```typescript
   // src/commands/my-command.ts
   import { Command } from 'commander';
   
   export const createMyCommand = (): Command => {
     // Implementation
   };
   ```

2. **Add to CLI** in `src/cli.ts`:
   ```typescript
   import { createMyCommand } from './commands/my-command';
   
   program.addCommand(createMyCommand());
   ```

3. **Add tests**:
   ```typescript
   // src/commands/my-command.test.ts
   describe('My Command', () => {
     // Tests
   });
   ```

### API Endpoints

1. **Add types** in `src/types/camunda.ts`
2. **Extend client** in `src/services/camunda-client.ts`
3. **Add error handling** in `src/utils/errors.ts`
4. **Write comprehensive tests**

### Output Formats

1. **Extend formatters** in `src/utils/formatters.ts`
2. **Support all formats**: table, JSON, CSV
3. **Add color support** using Chalk
4. **Test output formats**

## Debugging

VS Code is configured with debug configurations:

- **Debug CLI**: Debug CLI commands with breakpoints
- **Debug Tests**: Debug Jest tests
- **Attach to Process**: Attach to running Node.js process

Use `F5` or the Debug panel to start debugging.

## Documentation

### Code Documentation
- Use clear, descriptive comments when needed
- Document complex logic and business rules
- Keep README updated with new features

### API Documentation
- Document new configuration options
- Update command help text
- Include usage examples

## Pull Requests

### Before Submitting

1. **Ensure all checks pass:**
   ```bash
   npm run precommit
   ```

2. **Test thoroughly:**
   - Unit tests pass
   - Integration tests with real Camunda
   - Manual testing of CLI commands

3. **Update documentation:**
   - README for user-facing changes
   - Code comments for complex logic
   - CONTRIBUTING.md for development changes

### PR Guidelines

- **Clear title**: Describe what the PR does
- **Detailed description**: Explain the changes and why
- **Link issues**: Reference related issues
- **Include tests**: All new functionality should have tests
- **Update docs**: Keep documentation current

### Review Process

1. Automated checks must pass
2. Code review by maintainers
3. Manual testing if needed
4. Documentation review
5. Merge after approval

## Getting Help

- **Issues**: For bugs and feature requests
- **Discussions**: For questions and general discussion
- **Code**: Comment in PR or issue threads

## DevContainer Commands Reference

### CLI Shortcuts
```bash
cu              # camunda-util
cus             # camunda-util stats
cui             # camunda-util incidents
cuo             # camunda-util overview
cuc             # camunda-util config
```

### Development
```bash
dev             # npm run dev
build           # npm run build
test            # npm test
lint            # npm run lint
format          # npm run format
typecheck       # npm run typecheck
```

### Docker
```bash
dcup            # docker-compose up -d
dcdown          # docker-compose down
dclogs          # docker-compose logs -f
dcstatus        # Check Camunda health
```

Thank you for contributing to Camunda Util! 🚀