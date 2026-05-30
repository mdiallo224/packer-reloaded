# <img src="./images/icon.png" width="24"> Packer Reloaded

VS Code extension for Packer with code formatting, inline error messages, syntax highlighting, code folding, outline view, autocomplete suggestions, quick fixes, and command palette integration.

Also has tooltip popups with documentation. Currently supports it for the base Packer feature set, as well as for these builders:

- amazon-ebs

and these provisioners:

- ansible
- ansible-local

If you want tooltip support for another builder or provisioner, create an issue on the Github site and I'll add them in the order of most requested.

## Features

### Code Formatting

Automatically formats Packer HCL files with proper indentation and structure.

![Code formatting](./images/code-formatting.gif)

### Validation

Real-time validation of Packer templates with inline error messages and validation summary.

![Validation](./images/validation.png)

### Syntax Highlighting

Full syntax highlighting for Packer HCL files with support for all block types and attributes.

![Syntax highlighting](./images/syntax-highlighting.png)

### Code Folding

Intelligent code folding for Packer blocks and nested structures.

![Code folding](./images/code-folding.gif)

### Toggle Comments

Quickly toggle comments for selected lines or blocks.

![Toggle comments](./images/toggle-comments.gif)

### Outline View

Shows all Packer blocks in the Outline panel for easy navigation.

### Autocomplete Suggestions

Context-aware autocomplete for:

- Block types (build, source, provisioner, variable, data, locals, local, dynamic, packer)
- Attribute names for each block type
- Builder names (amazon-ebs, file, docker, null, etc.)
- Provisioner names (ansible, ansible-local, shell, etc.)
- Context variables (build, packer, path, source)

### Quick Fixes

Automatic fixes for common issues:

- Add missing closing brace
- Fix invalid block type
- Add missing 'type' attribute
- Remove unused variable

### Packer Snippets

Pre-built templates for common Packer configurations:

- Basic build template
- Amazon-EBS builder with common settings
- Ansible provisioner configuration
- Ansible-local provisioner configuration
- Local variables and outputs
- Data source template
- Full Packer template with HCP registry
- File builder
- Docker builder

### Commands

- `packer init` - Initialize Packer configuration
- `packer build` - Build Packer template
- `packer inspect` - Inspect Packer template

![Commands](./images/commands.gif)

## Requirements

You must have Packer installed and in your system `PATH`.

## Configuration

The extension supports the following configuration settings:

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `packerReloaded.packerPath` | string | `packer` | Path to the Packer executable |
| `packerReloaded.autoValidate` | boolean | `true` | Automatically validate on save |

### Configuration Example

```json
{
  "packerReloaded.packerPath": "/usr/local/bin/packer",
  "packerReloaded.autoValidate": true
}
```

## Snippets

The extension provides the following snippets (prefixes shown in parentheses):

| Snippet | Prefix | Description |
|---------|--------|-------------|
| Basic Build Template | `packer-build` | Basic Packer build template |
| Amazon EBS Builder | `packer-amazon-ebs` | Amazon EBS builder with common settings |
| Ansible Provisioner | `packer-ansible` | Ansible provisioner configuration |
| Ansible Local Provisioner | `packer-ansible-local` | Ansible local provisioner configuration |
| Locals and Outputs | `packer-locals` | Local variables and outputs |
| Data Source | `packer-data` | Data source template |
| Full Packer Template | `packer-full` | Full Packer template with HCP registry |
| File Builder | `packer-file` | File builder template |
| Docker Builder | `packer-docker` | Docker builder template |

## Release Notes

### 0.5.0

- **Initial Stable Release - Continuation of packer-powertools**
- This is a continuation of the original [packer-powertools](https://github.com/szTheory/vscode-packer-powertools) extension which has been stale for 4+ years
- All features from Phase 1: Modernization (TypeScript 5.x, VS Code API 1.85+, fixed deprecated APIs)
- All features from Phase 2: Configuration settings, Outline View, Improved HCL Block Folding
- All features from Phase 3: Autocomplete Suggestions, Quick Fixes, 9+ Packer Snippets, Improved Error Handling

### 0.4.0

- **Phase 3 - Autocomplete, Quick Fixes, and Snippets:**
  - Added autocomplete suggestions for block types, attributes, builders, provisioners, and context variables
  - Added quick fixes for common issues (missing braces, invalid block types, etc.)
  - Added 9 Packer snippets for common configurations
  - Improved error handling with user-friendly messages
  - Added proper output channel cleanup

- **Phase 2 - Configuration and Outline View:**
  - Added extension configuration settings (`packerReloaded.packerPath`, `packerReloaded.autoValidate`)
  - Added Outline View support for Packer blocks
  - Improved HCL block folding

- **Phase 1 - Modernization:**
  - Updated to modern TypeScript 5.x and VS Code API 1.85+
  - Fixed deprecated `workspace.rootPath` usage

- Add documentation hover tooltips
- Fix syntax highlighting bug for blocks with dashes (-) in them, such as `error-cleanup-provisioner`
- Update syntax definition file to use top-level blocks for Packer instead of Terraform
- Update syntax definition file to use Packer built-in functions instead of Terraform

### 0.3.0

- Update to the latest syntax highlighting file from the [HashiCorp Syntax](https://github.com/hashicorp/syntax) repo

### 0.2.0

- Add `packer inspect` command
- Update syntax highlighting to look the same as the official Terraform plugin

### 0.1.0

- Initial release
