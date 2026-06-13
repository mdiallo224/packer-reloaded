# Packer Reloaded Testing Guide

## Overview

This guide covers testing practices for the Packer Reloaded VS Code extension. Since this is a language feature extension, most testing is manual verification of user-facing functionality.

## Testing Categories

### 1. Syntax Highlighting
### 2. Validation
### 3. Formatting
### 4. Hover Documentation
### 5. Autocomplete
### 6. Code Folding
### 7. Outline View
### 8. Quick Fixes
### 9. Commands
### 10. Snippets

---

## Manual Testing Procedures

### 1. Syntax Highlighting

**Test Files**:
- `examples/block-with-dash.pkr.hcl`
- `examples/extended.pkr.hcl`
- `examples/nested-blocks.pkr.hcl`

**Test Cases**:

| Element | Expected Color |
|---------|---------------|
| Block types (`build`, `source`, `provisioner`) | `entity.name.type.packer` |
| Block names (`"example"`) | `variable.other.enummember.hcl` |
| Attributes (`name`, `region`) | `variable.other.readwrite.hcl` |
| Strings | `string.quoted.double.hcl` |
| Comments (`# comment`) | `comment.line.numbered.hcl` |
| Numbers | `constant.numeric.hcl` |
| Keywords (`true`, `false`, `null`) | `constant.language.hcl` |
| Functions (`templatefile()`) | `meta.function.hcl` |

**Testing Steps**:
1. Open any `.pkr.hcl` file
2. Verify colors match the table above
3. Check blocks with dashes (`error-cleanup-provisioner`)
4. Verify nested blocks have correct highlighting
5. Check string interpolation syntax

---

### 2. Validation

**Prerequisites**:
- Packer must be installed and in PATH
- Test file with valid Packer template
- Test file with intentional errors

**Test Cases**:

#### Valid Template
```hcl
packer {
  required_plugins {
    amazon = {
      version = ">= 1.0.0"
      source  = "github.com/hashicorp/amazon"
    }
  }
}

source "amazon-ebs" "example" {
  ami_name = "test-ami"
  region   = "us-east-1"
  
  source_ami = "ami-12345678"
  instance_type = "t2.micro"
  ssh_username = "ec2-user"
}

build {
  name = "test"
  
  source "amazon-ebs.example" {}
  
  provisioner "shell" {
    inline = ["echo 'Hello'"]
  }
}
```

**Expected Behavior**:
- No diagnostics shown
- Information message: "Packer validation successful"
- Output channel shows validation completed

#### Invalid Template (Missing closing brace)
```hcl
build {
  name = "test"
  
  source "amazon-ebs" "example" {
    ami_name = "test"
```

**Expected Behavior**:
- Diagnostic error shown
- Error message matches Packer output
- Output channel shows validation errors

#### Invalid Template (Unknown block)
```hcl
invalid_block "test" {
  value = "test"
}
```

**Expected Behavior**:
- Diagnostic error shown
- Error message: unknown block type

**Testing Steps**:
1. Create a valid Packer template file
2. Save the file
3. Verify no diagnostics appear (if autoValidate enabled)
4. Create a template with intentional errors
5. Save the file
6. Check diagnostics panel for errors
7. Check "Packer Reloaded" output channel for details
8. Test with `packer validate <file>` manually to compare

---

### 3. Formatting

**Test Cases**:

#### Proper Formatting
```hcl
# Unformatted
build{name="test";source"amazon-ebs" "example"{ami_name="test";region="us-east-1"}}

# Expected formatted
build {
  name = "test"

  source "amazon-ebs" "example" {
    ami_name = "test"
    region   = "us-east-1"
  }
}
```

**Testing Steps**:
1. Create an unformatted Packer template
2. Right-click in editor → "Format Document"
3. OR use keyboard shortcut (Shift+Alt+F)
4. Verify indentation is 2 spaces
5. Verify proper spacing around `=`
6. Check block structure is preserved

**Expected Behavior**:
- No errors shown
- Document is formatted per Packer standards
- Output channel shows "Formatting completed successfully"

---

### 4. Hover Documentation

**Test Cases**:

#### Block Type Hover
```hcl
build {
```
**Expected**: Hover shows block documentation

#### Block Name Hover
```hcl
source "amazon-ebs" "my-builder" {
```
**Expected**: Hover shows builder name documentation

#### Attribute Hover
```hcl
ami_name = "test"
```
**Expected**: Hover shows attribute documentation

#### Function Hover
```hcl
ami_name = templatefile("template.tpl", { var = "value" })
```
**Expected**: Hover shows function documentation

#### Context Variable Hover
```hcl
source "amazon-ebs" "example" {
  ami_name = build.AMI_ID
```
**Expected**: Hover shows context variable documentation

**Testing Steps**:
1. Create a Packer template with various elements
2. Hover over each element type
3. Verify documentation appears in tooltip
4. Check that URLs are correct
5. Verify descriptions are accurate

---

### 5. Autocomplete

**Test Cases**:

#### Block Type Completion
**Trigger**: Start typing at beginning of line

**Input**: `b`
**Expected**: Suggests `build`

**Input**: `s`
**Expected**: Suggests `source`

#### Attribute Completion
**Trigger**: Inside block after typing attribute name

**Input**: `source "amazon-ebs" "example" {\n  am`
**Expected**: Suggests `ami_name`

#### Builder Name Completion
**Trigger**: After `source` block type

**Input**: `source "`
**Expected**: Suggests builder names (amazon-ebs, docker, file, etc.)

#### Provisioner Name Completion
**Trigger**: After `provisioner` block type

**Input**: `provisioner "`
**Expected**: Suggests provisioner names (ansible, shell, etc.)

#### Context Variable Completion
**Trigger**: After typing context variable name

**Input**: `build.`
**Expected**: Suggests build context variables

**Testing Steps**:
1. Create a Packer template
2. Trigger autocomplete with trigger characters: `.`, `"`, `'`, ` `, `=`
3. Verify relevant suggestions appear
4. Test each completion type
5. Verify snippets work correctly

---

### 6. Code Folding

**Test Cases**:

#### Block Folding
```hcl
source "amazon-ebs" "example" {
  ami_name = "test"
  region   = "us-east-1"
}
```
**Expected**: ± icon in gutter, can collapse the block

#### Nested Block Folding
```hcl
build {
  source "amazon-ebs" "example" {
    # content
  }
  
  provisioner "shell" {
    # content
  }
}
```
**Expected**: Multiple fold ranges

**Testing Steps**:
1. Open a Packer template with nested blocks
2. Check for ± icons in gutter
3. Click to expand/collapse
4. Verify nested blocks fold independently
5. Check region markers (`#region` / `#endregion`)

---

### 7. Outline View

**Test Cases**:

#### Block Outline
```hcl
build {
  name = "test"
}

source "amazon-ebs" "example" {
  ami_name = "test"
}

provisioner "shell" {
  inline = ["echo 'test'"]
}
```

**Expected in Outline**:
- build "test"
- source "amazon-ebs" "example"
- provisioner "shell"

**Testing Steps**:
1. Open a Packer template
2. Open Outline view (View → Outline)
3. Verify all blocks appear
4. Click entries to navigate
5. Verify block names are correct

---

### 8. Quick Fixes

**Test Cases**:

#### Missing Closing Brace
```hcl
build {
  name = "test"
  
  source "amazon-ebs" "example" {
```

**Expected**: `Ctrl+.` shows quick fix to add closing brace

#### Invalid Block Type
```hcl
invalid_block "test" {
```

**Expected**: `Ctrl+.` shows quick fix to suggest valid block type

#### Missing Type Attribute
```hcl
source "example" {
```

**Expected**: `Ctrl+.` shows quick fix to add type attribute

**Testing Steps**:
1. Create template with issues
2. Press `Ctrl+.` (or `Cmd+.` on Mac)
3. Verify quick fixes appear
4. Apply fixes
5. Verify fixes are correct

---

### 9. Commands

**Commands to Test**:

| Command | Expected Behavior |
|---------|-------------------|
| `packer.init` | Terminal opens, runs `packer init .` |
| `packer.build` | Terminal opens, runs `packer build <file>` |
| `packer.inspect` | Terminal opens, runs `packer inspect <file>` |

**Testing Steps**:
1. Open Command Palette (Ctrl+Shift+P)
2. Type "Packer:"
3. Select each command
4. Verify terminal opens
5. Verify command runs correctly
6. Verify file path is correct

---

### 10. Snippets

**Test Snippets**:

| Prefix | Expected Output |
|--------|-----------------|
| `packer-build` | Basic build template |
| `packer-amazon-ebs` | Amazon EBS builder |
| `packer-ansible` | Ansible provisioner |
| `packer-ansible-local` | Ansible-local provisioner |
| `packer-locals` | Locals and outputs |
| `packer-data` | Data source template |
| `packer-full` | Full template with HCP registry |
| `packer-file` | File builder |
| `packer-docker` | Docker builder |

**Testing Steps**:
1. Create a new Packer file
2. Type snippet prefix
3. Press Tab to accept
4. Verify snippet expands correctly
5. Verify tab stops are in correct positions
6. Verify placeholders are correct

---

## Test Files

### examples/block-with-dash.pkr.hcl

Tests blocks with dashes in names (e.g., `error-cleanup-provisioner`).

### examples/extended.pkr.hcl

Tests extended Packer templates with multiple blocks.

### examples/nested-blocks.pkr.hcl

Tests nested block structures and folding.

---

## Automated Testing

### Current Setup

The extension uses the VS Code Test Runner. Tests are located in:

```
src/test/
├── runTest.ts
└── (test files)
```

### Running Tests

```bash
npm run pretest   # Compile and lint
npm run test      # Run tests
```

### Test Structure

Tests should follow this pattern:

```typescript
import * as assert from 'assert';
import * as vscode from 'vscode';

suite('Extension Test Suite', () => {
  suiteSetup(() => {
    // Setup before all tests
  });

  test('Sample test', () => {
    assert.strictEqual(true, true);
  });
});
```

---

## Regression Testing Checklist

Before releasing a new version, verify:

- [ ] Syntax highlighting works for all block types
- [ ] Validation catches and reports errors correctly
- [ ] Formatting preserves structure and adds proper indentation
- [ ] Hover shows documentation for all supported elements
- [ ] Autocomplete suggests correct items
- [ ] Code folding works for nested blocks
- [ ] Outline view shows all blocks
- [ ] Quick fixes resolve issues correctly
- [ ] All commands work in terminal
- [ ] All snippets expand correctly
- [ ] Documentation JSON files are properly loaded
- [ ] Error handling shows user-friendly messages
- [ ] Output channel logs are clear and helpful

---

## Debugging Tests

### Enable Debug Logging

Add to code:
```typescript
console.log("Debug message");
outputChannel.appendLine("Debug message");
```

### View Output

1. View → Output
2. Select "Packer Reloaded" from dropdown

### Debug Test Suite

1. Open Test Explorer
2. Click debug icon
3. VS Code will launch Extension Development Host
4. Run tests with debugger attached

---

## Performance Testing

### Large File Test

Test with a large Packer template (>1000 lines):

- [ ] Syntax highlighting doesn't lag
- [ ] Validation completes in reasonable time
- [ ] Autocomplete is responsive
- [ ] Code folding works

### Memory Test

Monitor memory usage:

- [ ] Extension doesn't leak memory
- [ ] Multiple files can be opened
- [ ] Closing files frees memory

---

## Common Issues and Solutions

### Issue: Validation Not Working

**Symptoms**: No diagnostics shown for invalid templates

**Solutions**:
1. Verify Packer is installed: `packer --version`
2. Check Packer is in PATH
3. Check output channel for errors
4. Verify file has `.pkr.hcl` extension
5. Check `packer validate` runs manually

### Issue: Hover Not Working

**Symptoms**: No tooltip on hover

**Solutions**:
1. Check `src/docs/` JSON files exist
2. Verify imports in `src/docs.ts`
3. Check JSON file paths are correct
4. Verify language is set to "packer"

### Issue: Autocomplete Not Working

**Symptoms**: No suggestions on trigger

**Solutions**:
1. Check trigger characters in `package.json`
2. Verify completion provider is registered
3. Check `src/docs/` JSON files have data
4. Verify block types are in completion arrays

---

## CI/CD Testing

The repository should include GitHub Actions for:

1. **Linting**: Run ESLint on all TypeScript files
2. **Compilation**: Compile TypeScript to verify no errors
3. **Tests**: Run test suite with VS Code Test Runner

### Example CI Workflow

```yaml
name: CI
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm ci
      - run: npm run lint
      - run: npm run compile
      - run: npm test
```

---

## Release Testing

Before publishing a new version:

1. Run full manual test suite (all 10 categories)
2. Test with multiple Packer versions
3. Test on different platforms (Windows, macOS, Linux)
4. Test with various Packer templates
5. Verify upgrade from previous version
6. Check release notes in README.md

---

## Troubleshooting

### Test Hangs

- Increase timeout in test configuration
- Check for infinite loops in code
- Verify child processes are properly closed

### Test Fails Silently

- Check output channel for errors
- Verify test file is included in `runTest.ts`
- Check test assertions are correct

### Extension Not Loading

- Check `package.json` activation events
- Verify `main` points to correct output file
- Check `tsconfig.json` includes all source files
