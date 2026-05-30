import * as vscode from "vscode";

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

export class PackerOutlineProvider implements vscode.DocumentSymbolProvider {
  provideDocumentSymbols(
    document: vscode.TextDocument,
    _token: vscode.CancellationToken
  ): vscode.ProviderResult<vscode.SymbolInformation[] | vscode.DocumentSymbol[]> {
    const symbols: vscode.DocumentSymbol[] = [];

    for (let line = 0; line < document.lineCount; line++) {
      const lineText = document.lineAt(line).text;
      const match = this.matchBlock(lineText);

      if (match) {
        const [blockType, blockName] = match;
        const range = new vscode.Range(line, 0, line, lineText.length);
        const blockTypeIndex = lineText.indexOf(blockType);
        const selectionRange = new vscode.Range(
          line,
          blockTypeIndex,
          line,
          blockTypeIndex + blockType.length + (blockName ? blockName.length + 2 : 0)
        );

        const symbol = new vscode.DocumentSymbol(
          blockName ? `${blockType} "${blockName}"` : blockType,
          blockType,
          this.getSymbolKind(blockType),
          range,
          selectionRange
        );

        symbols.push(symbol);
      }
    }

    return symbols;
  }

  private matchBlock(line: string): [string, string | null] | null {
    const trimmed = line.trim();

    for (const blockType of BLOCK_TYPES) {
      // Match block type with optional name: block_type "name" {
      const regex = new RegExp(`^\\s*${blockType}\\s+["']?([\\w-]+)["']?\\s*\\{?`);
      const match = trimmed.match(regex);

      if (match) {
        return [blockType, match[1]];
      }
    }

    return null;
  }

  private getSymbolKind(blockType: string): vscode.SymbolKind {
    switch (blockType) {
      case "build":
        return vscode.SymbolKind.Class;
      case "source":
        return vscode.SymbolKind.Interface;
      case "provisioner":
        return vscode.SymbolKind.Method;
      case "variable":
        return vscode.SymbolKind.Variable;
      case "locals":
      case "local":
        return vscode.SymbolKind.Variable;
      case "data":
        return vscode.SymbolKind.Module;
      case "dynamic":
        return vscode.SymbolKind.Property;
      default:
        return vscode.SymbolKind.Variable;
    }
  }
}
