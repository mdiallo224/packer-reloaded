import * as vscode from "vscode";
import { workspace, TextEdit } from "vscode";
import path = require("path");
import child_process = require("child_process");

export function format(
  filePath: string,
  outputChannel: vscode.OutputChannel,
  config: vscode.WorkspaceConfiguration
): Promise<TextEdit[]> {
  return new Promise((resolve, reject) => {
    const workspaceRootPath = workspace.workspaceFolders?.[0].uri.fsPath ?? "";
    const currentWorkingDirectory = path.resolve(workspaceRootPath);

    const packerPath = config.get<string>("packerPath", "packer");
    const args = ["fmt", filePath];

    outputChannel.appendLine(`formatting: ${filePath}`);

    const formatter = child_process.spawn(packerPath, args, {
      cwd: currentWorkingDirectory,
    });

    formatter.on("error", (err: Error) => {
      outputChannel.appendLine(`Error running packer fmt: ${err.message}`);
      vscode.window.showErrorMessage(
        `Failed to run packer fmt: ${err.message}`,
        "Show Output"
      ).then((selection) => {
        if (selection === "Show Output") {
          outputChannel.show();
        }
      });
      reject(err);
    });

    formatter.on("message", (msg: string) => {
      outputChannel.appendLine(`Message: ${msg}`);
    });

    formatter.stderr.on("data", (data: string) => {
      outputChannel.appendLine(`STDERR: ${data}`);
      // Show formatting errors to user
      if (data.toString().trim()) {
        const errorMsg = data.toString().trim();
        if (errorMsg.includes("no such file") || errorMsg.includes("cannot find")) {
          vscode.window.showErrorMessage(
            `File not found: ${filePath}`,
            "Show Output"
          ).then((selection) => {
            if (selection === "Show Output") {
              outputChannel.show();
            }
          });
        } else {
          vscode.window.showErrorMessage(
            `Packer formatting error: ${errorMsg}`,
            "Show Output"
          ).then((selection) => {
            if (selection === "Show Output") {
              outputChannel.show();
            }
          });
        }
      }
    });

    formatter.stdout.on("data", (data: string) => {
      outputChannel.appendLine(`STDOUT: ${data}`);
    });

    formatter.on("close", (code) => {
      if (code === 0) {
        outputChannel.appendLine("Formatting completed successfully");
        vscode.window.showInformationMessage(
          "Packer formatting completed successfully",
          "Show Output"
        ).then((selection) => {
          if (selection === "Show Output") {
            outputChannel.show();
          }
        });
        resolve([]);
      } else {
        outputChannel.appendLine(`Formatter exited with code ${code}`);
        reject(new Error(`Formatter exited with code ${code}`));
      }
    });
  });
}
