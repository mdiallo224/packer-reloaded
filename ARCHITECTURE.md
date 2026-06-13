# Packer Reloaded Architecture

## Overview

This document describes the internal architecture of the Packer Reloaded VS Code extension.

## Architecture Patterns

### Extension Pattern

Packer Reloaded follows the standard VS Code extension pattern:

```
activation → initialization → provider registration → feature delivery
```

The extension activates when:
- A file with language `packer` is opened (`onLanguage:packer`)
- A `.pkr.hcl` file exists in the workspace (`workspaceContains:**/*.pkr.hcl`)

### Provider Pattern

All language features are implemented as VS Code Language Providers:

| Provider | Interface | Purpose |
|----------|-----------|---------|
| Completion | `CompletionItemProvider` | Autocomplete suggestions |
| Hover | `HoverProvider` | Documentation tooltips |
| Outline | `DocumentSymbolProvider` | Outline view |
| Folding | `FoldingRangeProvider` | Code folding |
| Quick Fix | `CodeActionProvider` | Quick fixes |
| Formatting | `DocumentFormattingEditProvider` | Code formatting |

## Component Details

### Extension Entry Point

**File**: `src/extension.ts`

The `activate()` function:

1. Creates an output channel for logging
2. Reads configuration from VS Code
3. Registers all providers
4. Registers commands
5. Adds disposables to context subscriptions

```typescript
export function activate(context: vscode.ExtensionContext) {
  const outputChannel = vscode.window.createOutputChannel("Packer Reloaded");
  const config = vscode.workspace.getConfiguration("packerReloaded");
  
  // Register providers
  context.subscriptions.push(
    vscode.languages.registerDocumentFormattingEditProvider("packer", {...}),
    vscode.languages.registerHoverProvider(DOCUMENT_SELECTOR, hoverProvider),
    // ... more providers
  );
}
```

### Document Selector

All providers use the same document selector:

```typescript
const DOCUMENT_SELECTOR: vscode.DocumentFilter = {
  language: "packer",
  pattern: "**/*.pkr.hcl",
  scheme: "file",
};
```

This ensures features only apply to:
- Files with language ID `packer` (defined in `package.json`)
- Files matching `**/*.pkr.hcl` pattern
- Files in the filesystem (not untitled/scope files)

### Data Flow

```
User Action
    ↓
VS Code Extension API
    ↓
Extension Provider
    ↓
Internal Logic
    ↓
Result/Action
```

## Feature Implementation

### Validation (`src/validate.ts`)

**Purpose**: Run `packer validate` and display diagnostics

**Flow**:
1. Triggered on document open (always) and save (if `autoValidate` enabled)
2. Spawn `packer validate <file> -machine-readable`
3. Parse machine-readable output
4. Create diagnostics from errors
5. Update diagnostic collection

**Key Functions**:
- `activateValidation()` - Sets up event listeners
- `validate()` - Validates a document
- `getErrors()` - Parses machine-readable output
- `createDiagnostic()` - Creates VS Code diagnostic

**Output Format** (machine-readable):
```
Error: some error
  on file.pkr.hcl line 10
  in source "amazon-ebs" "example": ...
  Explanation of error
```

### Formatting (`src/format.ts`)

**Purpose**: Run `packer fmt` on the document

**Flow**:
1. Triggered via "Format Document" command
2. Spawn `packer fmt <file>`
3. Capture output/errors
4. Return empty edits (packer fmt writes in-place)

**Note**: Packer's `fmt` writes changes directly to the file; the extension just triggers it.

### Hover Documentation (`src/docs.ts`)

**Purpose**: Show documentation on hover

**Flow**:
1. User hovers over a word/element
2. `provideHover()` is called
3. Analyze context:
   - Is it a function? → Show function docs
   - Is it an attribute? → Show attribute docs
   - Is it a block? → Show block docs
   - Is it a context variable? → Show variable docs
4. Look up documentation in JSON files
5. Return markdown hover content

**Context Detection**:
- Functions: Word followed by `(`
- Attributes: Line contains `=`, cursor before `=`
- Blocks: Line ends with `{`
- Context variables: Preceded by `.`, matches known context types

**Documentation Sources**:
- Blocks: `src/docs/blocks/*.json`
- Nested blocks: `src/docs/blocks/nested/**/*.json`
- Arguments: `src/docs/arguments/**/*.json`
- Context vars: `src/docs/context-variables/*.json`
- Functions: `src/docs/functions.json`
- Builder args: `src/docs/arguments/source_builders/*.json`

### Completion (`src/providers/completion.ts`)

**Purpose**: Provide autocomplete suggestions

**Triggers**: `.`, `"`, `'`, ` `, `=`

**Completion Types**:
1. Block types at start of line
2. Attributes inside blocks
3. Builder names for `source` blocks
4. Provisioner names for `provisioner` blocks
5. Context variables after `.`

**Key Methods**:
- `provideCompletionItems()` - Main completion logic
- `getCurrentBlockType()` - Find enclosing block
- `getAttributesForBlock()` - Get relevant attributes

**Data Sources**:
- `BLOCK_TYPES` - Array of block type strings
- `BUILDER_NAMES` - Array of builder names
- `PROVISIONER_NAMES` - Array of provisioner names
- `CONTEXT_VARS` - Array of context variable names
- `BLOCK_ATTRIBUTES` - Map of block → attributes
- `BUILDER_ATTRIBUTES` - Map of builder → attributes
- `PROVISIONER_ATTRIBUTES` - Map of provisioner → attributes

### Outline View (`src/providers/outline.ts`)

**Purpose**: Show document symbols in Outline panel

**Implementation**:
- Scan each line for block patterns
- Match: `block_type "name" {` or `block_type {`
- Create document symbols with ranges
- Return array of symbols

**Block Types Supported**:
- `build`, `source`, `provisioner`, `variable`, `locals`, `data`, `local`, `dynamic`

### Code Folding (`src/providers/folding.ts`)

**Purpose**: Enable code folding for blocks

**Algorithm**:
1. Track brace counts as we scan lines
2. Push opening braces to stack
3. Pop when closing brace found
4. Create folding range from start to end line

**Range Kind**: `Region` - Regular collapsible regions

### Quick Fixes (`src/providers/quickfix.ts`)

**Purpose**: Provide automatic fixes for common issues

**Fixes Implemented**:
1. Add missing closing brace
2. Fix invalid block type (with fuzzy matching)
3. Add missing `type` attribute
4. Remove unused variable

**Pattern Matching**:
- Uses regex to identify issues
- Calculates ranges for fixes
- Uses `WorkspaceEdit` to apply changes

## Configuration

### Extension Configuration

Defined in `package.json` → `contributes.configuration`:

```json
{
  "packerReloaded.packerPath": {
    "type": "string",
    "default": "packer",
    "description": "Path to the Packer executable"
  },
  "packerReloaded.autoValidate": {
    "type": "boolean",
    "default": true,
    "description": "Automatically validate on save"
  }
}
```

**Access**:
```typescript
const config = vscode.workspace.getConfiguration("packerReloaded");
const packerPath = config.get<string>("packerPath", "packer");
const autoValidate = config.get<boolean>("autoValidate", true);
```

## Documentation Data Structure

### Block Documentation (`src/docs/blocks/*.json`)

```json
{
  "description": "Description text",
  "url": "https://link.to/documentation"
}
```

### Argument Documentation (`src/docs/arguments/**/*.json`)

```json
{
  "description": "Attribute description",
  "required": true,
  "type": "string",
  "url": "https://link.to/documentation"
}
```

### Context Variable Documentation (`src/docs/context-variables/*.json`)

```json
{
  "description": "Variable description",
  "type": "object",
  "url": "https://link.to/documentation"
}
```

### Function Documentation (`src/docs/functions.json`)

```json
{
  "functionName": {
    "description": "Function description",
    "signature": "functionName(arg1, arg2)",
    "type": "string",
    "url": "https://link.to/documentation"
  }
}
```

## Command Implementation (`src/command.ts`)

**Commands**:
- `packer.init` - Run `packer init`
- `packer.build` - Run `packer build` on active file
- `packer.inspect` - Run `packer inspect` on active file

**Pattern**:
1. Get active text editor
2. Get or create terminal
3. Send command to terminal
4. Show terminal

**Note**: Commands run in the terminal, not in the output channel.

## Child Process Management

**Error Handling**:
- `error` event - Process failed to spawn
- `stderr` data - Error output
- `stdout` data - Success output
- `close` event - Process finished (check exit code)

**Output Channels**:
- Use `vscode.OutputChannel` for extension logging
- Show to user with "Show Output" option

## File Pattern Matching

**Language Files**: `**/*.pkr.hcl`

**Syntax Definition**: `syntaxes/packer.json`

**Scope Name**: `source.packer`

## Testing Architecture

### Manual Testing Strategy

1. **Syntax Highlighting**: Open `.pkr.hcl` files, verify colors
2. **Validation**: Save file, check diagnostics panel
3. **Formatting**: Right-click → Format Document
4. **Hover**: Hover over elements, check tooltip appears
5. **Completion**: Type and trigger with `.`, `"`, etc.
6. **Folding**: Check ± icons in gutter
7. **Outline**: Open Outline view
8. **Quick Fixes**: Add `Ctrl+.` on errors

### Test Files

Examples in `examples/` directory:
- `block-with-dash.pkr.hcl` - Tests blocks with dashes in names
- `extended.pkr.hcl` - Extended template
- `nested-blocks.pkr.hcl` - Nested block structures

## Known Limitations

1. **Documentation Coverage**: Only amazon-ebs builder and ansible provisioners are fully documented
2. **Validation**: Only runs on save (if enabled) or open, not on type
3. **Formatting**: Uses `packer fmt` in-place, doesn't show preview
4. **Parser**: Custom parsing logic instead of full HCL parser

## Performance Considerations

1. **Debounce**: Validation could be debounced for large files
2. **Caching**: Documentation could be cached for faster hover
3. **Scope**: Only processes visible files, not workspace-wide

## Future Architecture Improvements

1. Add debounce to validation
2. Implement LSP for better performance
3. Cache parsed documents
4. Support incremental validation
5. Add more comprehensive tests

## Debugging

### Enable Debug Logging

Add to extension code:
```typescript
console.log("message");
outputChannel.appendLine("message");
```

### View Output

1. View → Output
2. Select "Packer Reloaded" from dropdown

### Debug Extension

1. Press `F5` in VS Code
2. Use VS Code debugger
3. Breakpoints work in TypeScript source
