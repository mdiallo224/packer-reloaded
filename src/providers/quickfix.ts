import * as vscode from "vscode";

// Common Packer block types
const BLOCK_TYPES = [
  "build",
  "source",
  "provisioner",
  "variable",
  "locals",
  "data",
  "local",
  "dynamic",
];

// Common builder names
const BUILDER_NAMES = [
  "amazon-ebs",
  "amazon-chroot",
  "amazon-instance",
  "azure-arm",
  "azure-chroot",
  "azure-compute",
  "cloudstack",
  "digitalocean",
  "docker",
  "file",
  "googlecompute",
  "hcloud",
  "hyperv-iso",
  "hyperv-vm",
  "lxc",
  "openstack",
  "oracle-oci",
  "parallels-iso",
  "parallels-pvm",
  "proxmox",
  "qemu",
  "tencentcloud-cvm",
  "vagrant",
  "virtualbox-iso",
  "virtualbox-ovf",
  "vmware-iso",
  "vmware-vmx",
];

// Common provisioner names
const PROVISIONER_NAMES = [
  "ansible",
  "ansible-local",
  "chef-client",
  "chef-solo",
  "chef-zero",
  "converge",
  "file",
  "powershell",
  "salt-masterless",
  "shell",
  "shell-local",
];

export class PackerQuickFixProvider implements vscode.CodeActionProvider {
  static readonly providedCodeActionKinds = [
    vscode.CodeActionKind.QuickFix,
    vscode.CodeActionKind.RefactorExtract,
  ];

  provideCodeActions(
    document: vscode.TextDocument,
    range: vscode.Range,
    context: vscode.CodeActionContext,
    _token: vscode.CancellationToken
  ): vscode.ProviderResult<vscode.CodeAction[] | vscode.Command[]> {
    const actions: vscode.CodeAction[] = [];

    // Check for missing closing brace
    if (this.hasUnclosedBrace(document)) {
      const fixBraceAction = new vscode.CodeAction(
        "Add missing closing brace",
        vscode.CodeActionKind.QuickFix
      );
      fixBraceAction.edit = new vscode.WorkspaceEdit();
      fixBraceAction.isPreferred = true;
      fixBraceAction.command = {
        command: "editor.action.insertSnippet",
        arguments: [
          {
            snippet: "\n}",
          },
        ],
        title: "Insert closing brace",
      };
      actions.push(fixBraceAction);
    }

    // Check for invalid block type
    const invalidBlockAction = this.createInvalidBlockFix(document, range, context);
    if (invalidBlockAction) {
      actions.push(invalidBlockAction);
    }

    // Check for missing required attributes
    const missingAttrAction = this.createMissingAttributeFix(document, range, context);
    if (missingAttrAction) {
      actions.push(missingAttrAction);
    }

    // Check for unused variables
    const unusedVarAction = this.createUnusedVariableFix(document, range, context);
    if (unusedVarAction) {
      actions.push(unusedVarAction);
    }

    return actions;
  }

  private hasUnclosedBrace(document: vscode.TextDocument): boolean {
    let openBraces = 0;
    let closeBraces = 0;

    for (let line = 0; line < document.lineCount; line++) {
      const lineText = document.lineAt(line).text;
      for (const char of lineText) {
        if (char === "{") {
          openBraces++;
        } else if (char === "}") {
          closeBraces++;
        }
      }
    }

    return openBraces !== closeBraces;
  }

  private createInvalidBlockFix(
    document: vscode.TextDocument,
    range: vscode.Range,
    _context: vscode.CodeActionContext
  ): vscode.CodeAction | null {
    const line = document.lineAt(range.start.line).text.trim();
    const match = line.match(/^(\w+)\s*/);

    if (match) {
      const blockType = match[1];
      if (!BLOCK_TYPES.includes(blockType)) {
        const fixAction = new vscode.CodeAction(
          `Fix invalid block type: "${blockType}"`,
          vscode.CodeActionKind.QuickFix
        );
        fixAction.edit = new vscode.WorkspaceEdit();
        fixAction.isPreferred = true;

        // Suggest the closest matching block type
        const suggestion = this.getSuggestion(blockType, BLOCK_TYPES);
        if (suggestion) {
          fixAction.edit.replace(
            document.uri,
            new vscode.Range(
              range.start.line,
              0,
              range.start.line,
              blockType.length
            ),
            suggestion
          );
          fixAction.kind = vscode.CodeActionKind.QuickFix;
        }
        return fixAction;
      }
    }

    return null;
  }

  private createMissingAttributeFix(
    document: vscode.TextDocument,
    range: vscode.Range,
    _context: vscode.CodeActionContext
  ): vscode.CodeAction | null {
    const line = document.lineAt(range.start.line).text.trim();

    // Check for source block without type
    if (line.startsWith("source") && !line.includes("type")) {
      const fixAction = new vscode.CodeAction(
        "Add missing 'type' attribute",
        vscode.CodeActionKind.QuickFix
      );
      fixAction.edit = new vscode.WorkspaceEdit();
      fixAction.isPreferred = true;

      // Get the block name if present
      const nameMatch = line.match(/source\s+["']?([\w-]+)["']?/);
      const blockName = nameMatch ? nameMatch[1] : "";

      // Suggest a builder based on the block name
      let suggestedBuilder = "amazon-ebs";
      if (blockName.toLowerCase().includes("amazon")) {
        suggestedBuilder = "amazon-ebs";
      } else if (blockName.toLowerCase().includes("docker")) {
        suggestedBuilder = "docker";
      } else if (blockName.toLowerCase().includes("file")) {
        suggestedBuilder = "file";
      }

      fixAction.edit.insert(
        document.uri,
        range.start,
        `\n  type = "${suggestedBuilder}"`
      );
      return fixAction;
    }

    // Check for provisioner block without type
    if (line.startsWith("provisioner") && !line.includes("type")) {
      const fixAction = new vscode.CodeAction(
        "Add missing 'type' attribute",
        vscode.CodeActionKind.QuickFix
      );
      fixAction.edit = new vscode.WorkspaceEdit();
      fixAction.isPreferred = true;

      fixAction.edit.insert(document.uri, range.start, `\n  type = "shell"`);
      return fixAction;
    }

    return null;
  }

  private createUnusedVariableFix(
    document: vscode.TextDocument,
    range: vscode.Range,
    _context: vscode.CodeActionContext
  ): vscode.CodeAction | null {
    const line = document.lineAt(range.start.line).text.trim();

    // Check for variable declaration
    if (line.startsWith("variable")) {
      const fixAction = new vscode.CodeAction(
        "Remove unused variable",
        vscode.CodeActionKind.QuickFix
      );
      fixAction.edit = new vscode.WorkspaceEdit();
      fixAction.isPreferred = true;

      // Find the variable block range
      const startLine = range.start.line;
      let endLine = startLine;

      // Count braces to find the end of the block
      let braceCount = 0;
      let foundOpen = false;

      for (let i = startLine; i < document.lineCount; i++) {
        const text = document.lineAt(i).text;
        for (const char of text) {
          if (char === "{") {
            braceCount++;
            foundOpen = true;
          } else if (char === "}") {
            braceCount--;
          }
        }
        if (foundOpen && braceCount === 0) {
          endLine = i;
          break;
        }
      }

      // Delete the entire variable block
      fixAction.edit.delete(
        document.uri,
        new vscode.Range(
          new vscode.Position(startLine, 0),
          new vscode.Position(endLine + 1, 0)
        )
      );
      return fixAction;
    }

    return null;
  }

  private getSuggestion(input: string, options: string[]): string | null {
    // Simple fuzzy matching - find the closest match
    let bestMatch: string | null = null;
    let bestScore = Infinity;

    for (const option of options) {
      const score = this.levenshteinDistance(input, option);
      if (score < bestScore) {
        bestScore = score;
        bestMatch = option;
      }
    }

    return bestMatch;
  }

  private levenshteinDistance(a: string, b: string): number {
    const matrix: number[][] = [];

    for (let i = 0; i <= b.length; i++) {
      matrix[i] = [i];
    }

    for (let j = 0; j <= a.length; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        if (b.charAt(i - 1) === a.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1, // substitution
            Math.min(
              matrix[i][j - 1] + 1, // insertion
              matrix[i - 1][j] + 1 // deletion
            )
          );
        }
      }
    }

    return matrix[b.length][a.length];
  }
}
