# Contributing to Packer Reloaded

Thank you for your interest in contributing to Packer Reloaded! This document provides guidelines for contributing to this VS Code extension.

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- npm or yarn
- VS Code (v1.85+)
- Packer (for testing)

### Setup

1. Fork the repository
2. Clone your fork: `git clone https://github.com/YOUR_USERNAME/packer-reloaded.git`
3. Install dependencies: `npm install`
4. Open in VS Code: `code packer-reloaded`
5. Press `F5` to launch the extension in a new Extension Development Host window

## Development

### Running the Extension

- Press `F5` in VS Code to launch in debug mode
- The Extension Development Host window will have your changes loaded

### Building

```bash
npm run compile    # Compile TypeScript to JavaScript
npm run watch      # Watch mode - auto-compile on changes
```

### Linting

```bash
npm run lint       # Run ESLint
```

### Testing

```bash
npm run pretest    # Compile and lint before tests
npm run test       # Run tests (requires VS Code test runner)
```

## Code Changes

### Adding Features

1. Create a new branch: `git checkout -b feature/your-feature-name`
2. Make your changes following the coding standards
3. Test your changes manually in the Extension Development Host
4. Run linting: `npm run lint`
5. Commit your changes: `git commit -m 'Add some feature'`
6. Push to your branch: `git push origin feature/your-feature-name`
7. Open a Pull Request

### Bug Fixes

1. Create a branch: `git checkout -b fix/your-bug-fix`
2. Fix the bug
3. Add a test if applicable
4. Run linting and tests
5. Commit with reference to the issue: `git commit -m 'Fix #123: Bug description'`
6. Push and open a PR

## Coding Standards

### TypeScript Guidelines

- Use strict mode (enabled in `tsconfig.json`)
- Explicitly type all function parameters and return values
- Use `const` and `let` instead of `var`
- Use async/await for async operations
- Follow naming conventions:
  - Classes: `PascalCase` (e.g., `PackerCompletionProvider`)
  - Functions/Variables: `camelCase` (e.g., `provideCompletionItems`)
  - Constants: `UPPER_SNAKE_CASE` (e.g., `BLOCK_TYPES`)

### File Organization

- Keep files focused on a single responsibility
- Group related providers in `src/providers/`
- Add new documentation JSON files to appropriate `src/docs/` subdirectories
- Follow existing file naming conventions

### Code Style

- Use 2 spaces for indentation
- Max 120 characters per line
- Use semicolons (configured in `.eslintrc.json`)
- Add JSDoc comments for public APIs
- Prefer early returns for error handling

### Error Handling

- Always handle errors from child processes
- Use `outputChannel.appendLine()` for debugging output
- Show user-friendly error messages via `vscode.window.showErrorMessage()`
- Include "Show Output" option for detailed errors

### Documentation

- Update `AGENTS.md` if adding new features
- Add JSON documentation for new blocks/attributes
- Update `README.md` for user-facing changes
- Add comments explaining non-obvious logic

## Adding Documentation

The extension provides hover tooltips and autocomplete using JSON documentation files.

### For a New Block

1. Create `src/docs/blocks/your-block.json`:
```json
{
  "description": "Description of your block",
  "url": "https://www.packer.io/docs/link/to/docs"
}
```

2. Import in `src/docs.ts`:
```typescript
import * as block_your_block from "./docs/blocks/your-block.json";
```

3. Add to `getBlockJSON()` function:
```typescript
case "your-block":
  return block_your_block;
```

### For a New Builder/Provisioner

1. Create argument JSON in appropriate directory:
   - `src/docs/arguments/source_builders/your-builder.json`
   - `src/docs/arguments/source_builders/your-provisioner.json`

2. Add to completion provider in `src/providers/completion.ts`:
```typescript
const BUILDER_NAMES = [
  // ... existing names
  "your-builder"
];

const BUILDER_ATTRIBUTES = {
  // ... existing
  "your-builder": ["attr1", "attr2"]
};
```

3. Add to `getBuilderArg()` in `src/docs.ts` for hover support

## Pull Request Process

1. Update all relevant documentation
2. Run linting: `npm run lint` (must pass)
3. Run tests: `npm run test` (if applicable)
4. Ensure all CI checks pass
5. A maintainer will review your PR
6. Address review comments
7. PR will be merged when approved

## PR Checklist

- [ ] Code follows project style
- [ ] Linting passes (`npm run lint`)
- [ ] Documentation updated
- [ ] Manual testing completed
- [ ] No sensitive data in code
- [ ] Commit messages are clear and descriptive

## Release Process

Releases are managed by maintainers. The current version is specified in `package.json`.

### Version Format

- Major.Minor.Patch (e.g., 0.5.0)
- Follows Semantic Versioning

### Release Notes

Release notes are maintained in `README.md` under "Release Notes".

## Questions?

- Check existing issues and PRs
- Review `AGENTS.md` for architecture details
- Ask in GitHub discussions or open an issue

Thank you for contributing!
