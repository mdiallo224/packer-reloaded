import * as vscode from "vscode";
import { TextDocument, TextEdit } from "vscode";
import { build, init, inspect } from "./command";
import { hoverProvider } from "./docs";
import { format } from "./format";
import { activateValidation } from "./validate";
import { PackerOutlineProvider } from "./providers/outline";
import { PackerFoldingProvider } from "./providers/folding";
import { PackerCompletionProvider } from "./providers/completion";
import { PackerQuickFixProvider } from "./providers/quickfix";

// this method is called when your extension is activated
// your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {
  // A channel to write debug messages for this extension
  const outputChannel = vscode.window.createOutputChannel("Packer Reloaded");

  // Get configuration
  const config = vscode.workspace.getConfiguration("packerReloaded");

  // Formatting
  vscode.languages.registerDocumentFormattingEditProvider("packer", {
    provideDocumentFormattingEdits(
      document: TextDocument
    ): Thenable<TextEdit[]> {
      return format(document.fileName, outputChannel, config);
    },
  });

  // Validation
  const diagnosticCollection: vscode.DiagnosticCollection =
    vscode.languages.createDiagnosticCollection();
  activateValidation(
    context.subscriptions,
    diagnosticCollection,
    outputChannel,
    config
  );

  // Commands
  context.subscriptions.push(
    vscode.commands.registerCommand("packer.init", async () => {
      await init();
    }),
    vscode.commands.registerCommand("packer.build", async () => {
      await build();
    }),
    vscode.commands.registerCommand("packer.inspect", async () => {
      await inspect();
    })
  );

  // Hover documentation
  context.subscriptions.push(
    vscode.languages.registerHoverProvider(DOCUMENT_SELECTOR, hoverProvider)
  );

  // Outline provider
  context.subscriptions.push(
    vscode.languages.registerDocumentSymbolProvider(
      DOCUMENT_SELECTOR,
      new PackerOutlineProvider()
    )
  );

  // Folding provider
  context.subscriptions.push(
    vscode.languages.registerFoldingRangeProvider(
      DOCUMENT_SELECTOR,
      new PackerFoldingProvider()
    )
  );

  // Completion provider
  const completionProvider = new PackerCompletionProvider();
  context.subscriptions.push(
    vscode.languages.registerCompletionItemProvider(
      DOCUMENT_SELECTOR,
      completionProvider,
      ".",
      "\"",
      "'",
      " ",
      "="
    )
  );

  // Quick fix provider
  const quickFixProvider = new PackerQuickFixProvider();
  context.subscriptions.push(
    vscode.languages.registerCodeActionsProvider(
      DOCUMENT_SELECTOR,
      quickFixProvider
    )
  );

  // Register output channel for proper disposal
  context.subscriptions.push(outputChannel);
}

// this method is called when your extension is deactivated
export function deactivate() {}

const DOCUMENT_SELECTOR: vscode.DocumentFilter = {
  language: "packer",
  pattern: "**/*.pkr.hcl",
  scheme: "file",
};
