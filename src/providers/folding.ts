import * as vscode from "vscode";

export class PackerFoldingProvider implements vscode.FoldingRangeProvider {
  provideFoldingRanges(
    document: vscode.TextDocument,
    _context: vscode.FoldingContext,
    _token: vscode.CancellationToken
  ): vscode.ProviderResult<vscode.FoldingRange[]> {
    const ranges: vscode.FoldingRange[] = [];
    const stack: { line: number; braceCount: number }[] = [];

    for (let line = 0; line < document.lineCount; line++) {
      const lineText = document.lineAt(line).text;

      // Count opening braces
      const openMatches = lineText.match(/\{/g);
      const openCount = openMatches ? openMatches.length : 0;

      // Count closing braces
      const closeMatches = lineText.match(/\}/g);
      const closeCount = closeMatches ? closeMatches.length : 0;

      if (openCount > 0) {
        // Check if this line contains both opening and closing braces
        if (openCount === closeCount && closeCount > 0) {
          // Same line folding - check if there's content between braces
          const openIndex = lineText.indexOf("{");
          const closeIndex = lineText.lastIndexOf("}");
          if (closeIndex > openIndex) {
            const content = lineText.substring(openIndex + 1, closeIndex).trim();
            if (content.length > 0) {
              ranges.push(
                new vscode.FoldingRange(line, line, vscode.FoldingRangeKind.Region)
              );
            }
          }
        } else {
          // Push to stack for multi-line folding
          stack.push({ line, braceCount: openCount - closeCount });
        }
      } else if (closeCount > 0 && stack.length > 0) {
        // Pop from stack and create folding range
        const start = stack.pop();
        if (start) {
          // Adjust brace count for nested blocks
          let remainingBraces = start.braceCount - closeCount;
          if (remainingBraces <= 0) {
            ranges.push(
              new vscode.FoldingRange(start.line, line, vscode.FoldingRangeKind.Region)
            );
          } else {
            // Push back with adjusted count
            stack.push({ line: start.line, braceCount: remainingBraces });
          }
        }
      }
    }

    return ranges;
  }
}
