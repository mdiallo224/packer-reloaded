# Packer Reloaded Style Guide

## Overview

This style guide defines the coding standards for the Packer Reloaded VS Code extension. Following these guidelines ensures consistency and maintainability.

## TypeScript Conventions

### File Structure

```typescript
// 1. Imports (grouped: external, internal, JSON)
import * as vscode from "vscode";
import { SomeClass } from "./some-class";

// 2. Constants (UPPER_SNAKE_CASE)
const MAX_RETRIES = 3;
const DEFAULT_TIMEOUT = 5000;

// 3. Type definitions (if any)
interface MyType {
  property: string;
}

// 4. Classes and functions
export class MyClass {
  // ...
}
```

### Naming Conventions

| Entity | Case | Example |
|--------|------|---------|
| Classes | PascalCase | `PackerCompletionProvider` |
| Interfaces | PascalCase (no prefix) | `ParentBlock` |
| Types | PascalCase | `ErrorLevel` |
| Functions | camelCase | `provideCompletionItems` |
| Variables | camelCase | `diagnosticCollection` |
| Constants | UPPER_SNAKE_CASE | `BLOCK_TYPES` |
| Properties | camelCase | `blockName` |
| Methods | camelCase | `getAttributesForBlock` |

### Imports

- Group imports: external libraries first, then internal
- Use `import * as` for modules with multiple exports
- Use named imports for single exports
- Avoid wildcard imports (`import * from`)

```typescript
// Good
import * as vscode from "vscode";
import { TextEdit } from "vscode";
import { format } from "./format";

// Avoid
import * from "./format";
```

### Types and Interfaces

- Prefer interfaces over types for object shapes
- Use explicit types for function parameters and return values
- Use `void` for functions that don't return
- Use `Promise<T>` for async functions

```typescript
// Good
interface BlockInfo {
  type: string;
  name: string | null;
}

function provideCompletionItems(
  document: vscode.TextDocument,
  position: vscode.Position
): vscode.ProviderResult<vscode.CompletionItem[] | vscode.CompletionList> {
  // ...
}

// Avoid
function provideCompletionItems(document, position) {
  // ...
}
```

## Code Style

### Formatting

- **Indentation**: 2 spaces (no tabs)
- **Line length**: Max 120 characters
- **Semicolons**: Required (configured in `.eslintrc.json`)
- **Quotes**: Double quotes for strings
- **Template literals**: Use backticks for multi-line or interpolated strings

### Block Styling

```typescript
// Good
if (condition) {
  // do something
} else {
  // do something else
}

for (const item of items) {
  // process item
}

switch (value) {
  case "a":
    doA();
    break;
  case "b":
    doB();
    break;
  default:
    doDefault();
}
```

### Function Definitions

```typescript
// Named function
export function format(
  filePath: string,
  outputChannel: vscode.OutputChannel,
  config: vscode.WorkspaceConfiguration
): Promise<TextEdit[]> {
  return new Promise((resolve, reject) => {
    // implementation
  });
}

// Arrow function
const getAttributesForBlock = (blockType: string, blockName?: string): string[] => {
  const baseAttrs = BLOCK_ATTRIBUTES[blockType] || [];
  return baseAttrs;
};

// Async/await
export async function init(): Promise<void> {
  const terminal = getTerminal();
  await terminal.sendText("packer init .");
}
```

### Error Handling

```typescript
// Prefer try/catch for async operations
try {
  await someAsyncOperation();
} catch (error) {
  console.error("Operation failed:", error);
  vscode.window.showErrorMessage(`Failed: ${error.message}`);
  throw error; // Re-throw if needed
}

// Early returns for error cases
function validateFilePath(filePath: string): void {
  if (!filePath) {
    throw new Error("File path is required");
  }
  
  if (!filePath.endsWith(".pkr.hcl")) {
    throw new Error("File must have .pkr.hcl extension");
  }
  
  // Continue with valid path
}

// Check for null/undefined
if (!document) {
  return null;
}
```

### String Handling

```typescript
// Use template literals for multi-line strings
const markdown = `**${word}** *${secondaryText}*

${json.description}`;

// Use string concatenation for simple cases
const message = "Error: " + error.message;

// Use string interpolation in templates
terminal.sendText(`packer validate ${filePath}`);
```

### Comments

```typescript
// Single-line comments: Explain why, not what
// Use this pattern for complex logic
// TODO: Implement caching for better performance

// Multi-line comments for detailed explanations
/**
 * Validates a Packer template file using the packer validate command.
 * Parses machine-readable output and converts it to VS Code diagnostics.
 * 
 * @param textDocument - The document to validate
 * @returns Array of diagnostic errors
 */
function validate(textDocument: vscode.TextDocument): void {
  // implementation
}

// Don't comment obvious code
const x = 1; // Set x to 1  // Bad
```

### Conditional Logic

```typescript
// Prefer ternary for simple conditions
const requiredText = json.required ? "required" : "optional";

// Use if/else for complex logic
if (error.level === "error") {
  return vscode.DiagnosticSeverity.Error;
} else {
  return vscode.DiagnosticSeverity.Warning;
}

// Use switch for multiple discrete values
switch (blockType) {
  case "build":
    return vscode.SymbolKind.Class;
  case "source":
    return vscode.SymbolKind.Interface;
  // ...
}
```

## File-Specific Guidelines

### Provider Files (`src/providers/*.ts`)

```typescript
// Export class as default
export class PackerCompletionProvider implements vscode.CompletionItemProvider {
  // Implement required methods
  provideCompletionItems(
    document: vscode.TextDocument,
    position: vscode.Position,
    token: vscode.CancellationToken,
    context: vscode.CompletionContext
  ): vscode.ProviderResult<vscode.CompletionItem[] | vscode.CompletionList> {
    // implementation
  }

  // Optional method
  resolveCompletionItem?(
    item: vscode.CompletionItem,
    token: vscode.CancellationToken
  ): vscode.ProviderResult<vscode.CompletionItem> {
    return item;
  }
}
```

### Documentation Files (`src/docs.ts`)

```typescript
// Import all JSON docs
import * as block_build from "./docs/blocks/build.json";
// ... more imports

// Use switch statements for dispatch
function getBlockJSON(blockName: string): BlockTooltipInfo {
  switch (blockName) {
    case "build":
      return block_build;
    case "source":
      return block_source;
    default:
      throw new Error(`Block not found: ${blockName}`);
  }
}

// Handle reserved words
if (argumentName === "default") {
  argumentName = "defaultArg";
}
```

### Command Files (`src/command.ts`)

```typescript
// Use async/await for terminal commands
export async function init(): Promise<void> {
  const terminal = getTerminal();
  terminal.sendText("packer init .");
  terminal.show();
}

// Always check for active editor
export async function build(): Promise<void> {
  const activeTextEditor = vscode.window.activeTextEditor;
  if (!activeTextEditor) {
    vscode.window.showWarningMessage("You must open a Packer template file");
    return;
  }
  
  const terminal = getTerminal();
  const path = activeTextEditor.document.fileName;
  terminal.sendText(`packer build ${path}`);
  terminal.show();
}
```

### Validation Files (`src/validate.ts`)

```typescript
// Use diagnostic collection for errors
let diagnosticCollection: vscode.DiagnosticCollection =
  vscode.languages.createDiagnosticCollection();

function createDiagnostic(
  error: Error,
  textDocument: vscode.TextDocument
): vscode.Diagnostic {
  const range = getRange(error, textDocument);
  const message = getMessage(error);
  const severity = getSeverity(error);

  const diagnostic = new vscode.Diagnostic(range, message, severity);
  diagnostic.source = "packer validate";

  return diagnostic;
}
```

### Snippet Files (`src/snippets.ts`)

```typescript
// Export snippets as Record
export const PACKER_SNIPPETS: Record<string, vscode.SnippetString> = {
  "basic-build": new vscode.SnippetString(
    "build {\n  name = \"$1\"\n  source \"$2\" \"$3\" {\n    $4\n  }\n}"
  ),
  
  "amazon-ebs": new vscode.SnippetString(
    "source \"amazon-ebs\" \"$1\" {\n  ami_name = \"$2\"\n}\n\nbuild {\n  name = \"$1\"\n}"
  ),
};

// Export helpers
export function getSnippetNames(): string[] {
  return Object.keys(PACKER_SNIPPETS);
}

export function getSnippet(name: string): vscode.SnippetString | undefined {
  return PACKER_SNIPPETS[name];
}
```

## Common Patterns

### Pattern: Document Scanning

```typescript
// Scan document line by line
for (let line = 0; line < document.lineCount; line++) {
  const lineText = document.lineAt(line).text;
  
  if (lineText.includes("{")) {
    // Found opening brace
  }
}
```

### Pattern: Block Finding

```typescript
// Find parent block by scanning backwards
function findParentBlock(
  word: string,
  line: vscode.TextLine,
  document: vscode.TextDocument
): ParentBlock | null {
  const matches = STARTS_WITH_WHITESPACE_REGEX.exec(line.text);
  const whitespaceLength = matches ? matches[0].length : 0;
  
  let nextSearchLineNum = line.lineNumber;
  while (nextSearchLineNum > 0) {
    nextSearchLineNum -= 1;
    const parentLine = document.lineAt(nextSearchLineNum);
    
    if (parentLine.text.indexOf("{") >= 0) {
      const parentMatches = STARTS_WITH_WHITESPACE_REGEX.exec(parentLine.text);
      if (!parentMatches || parentMatches[0].length < whitespaceLength) {
        // Found parent block
        return parseParentBlock(parentLine);
      }
    }
  }
  
  return null;
}
```

### Pattern: Child Process Management

```typescript
export function format(
  filePath: string,
  outputChannel: vscode.OutputChannel,
  config: vscode.WorkspaceConfiguration
): Promise<TextEdit[]> {
  return new Promise((resolve, reject) => {
    const packerPath = config.get<string>("packerPath", "packer");
    const args = ["fmt", filePath];
    
    const formatter = child_process.spawn(packerPath, args, {
      cwd: currentWorkingDirectory,
    });
    
    formatter.on("error", (err: Error) => {
      outputChannel.appendLine(`Error: ${err.message}`);
      reject(err);
    });
    
    formatter.stderr.on("data", (data: string) => {
      outputChannel.appendLine(`STDERR: ${data}`);
    });
    
    formatter.stdout.on("data", (data: string) => {
      outputChannel.appendLine(`STDOUT: ${data}`);
    });
    
    formatter.on("close", (code) => {
      if (code === 0) {
        resolve([]);
      } else {
        reject(new Error(`Formatter exited with code ${code}`));
      }
    });
  });
}
```

## ESLint Configuration

The project uses the following rules:

```json
{
  "@typescript-eslint/naming-convention": "warn",
  "@typescript-eslint/semi": "warn",
  "curly": "warn",
  "eqeqeq": "warn",
  "no-throw-literal": "warn",
  "semi": "off"
}
```

## Linting Commands

```bash
npm run lint  # Run ESLint
```

## IDE Setup

### VS Code Settings

```json
{
  "editor.tabSize": 2,
  "editor.insertSpaces": true,
  "editor.formatOnSave": false,
  "editor.formatOnType": false,
  "editor.rulers": [120],
  "files.eol": "\n",
  "typescript.format.semicolon": "ignore",
  "typescript.preferences.quoteStyle": "double"
}
```

## Review Checklist

Before submitting code:

- [ ] Code follows project style
- [ ] No ESLint errors (`npm run lint`)
- [ ] TypeScript compiles (`npm run compile`)
- [ ] Types are explicit
- [ ] Error handling is present
- [ ] Comments explain non-obvious logic
- [ ] Constants are uppercase
- [ ] Functions are named clearly
- [ ] No console.log statements left in production code
- [ ] Output goes to `outputChannel` for debugging
