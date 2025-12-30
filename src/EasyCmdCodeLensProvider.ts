import * as vscode from "vscode";

import { getContentToCheck } from "./helpers";

const SHELL_CODE_FENCE_LANGUAGES = new Set([
    "bash",
    "sh",
    "shell",
    "zsh",
    "powershell",
    "pwsh",
    "ps1",
    "posh",
    "cmd",
    "bat",
    "batch",
    "fish",
    "ksh",
    "csh",
    "tcsh",
    "term",
    "terminal",
]);

export class EasyCmdCodeLensProvider implements vscode.CodeLensProvider {
    private attachCodeLens(codeLenses: vscode.CodeLens[], range: vscode.Range, commandText: string) {
        // copyToClipboard,
        // pasteInCurrentTerminal,
        // runInCurrentTerminal,
        // runInNewTerminalVSCode,
        // runInNewTerminalExternal,

        codeLenses.push(
            new vscode.CodeLens(range, {
                title: "📋 Copy",
                command: "easycmd.copyToClipboard",
                arguments: [commandText],
            }),
        );
        codeLenses.push(
            new vscode.CodeLens(range, {
                title: "⌨️ PasteHere",
                command: "easycmd.pasteInCurrentTerminal",
                arguments: [commandText],
            }),
        );

        codeLenses.push(
            new vscode.CodeLens(range, {
                title: "▶️ RunHere",
                command: "easycmd.runInCurrentTerminal",
                arguments: [commandText],
            }),
        );
        codeLenses.push(
            new vscode.CodeLens(range, {
                title: "⚡ RunNew",
                command: "easycmd.runInNewTerminalVSCode",
                arguments: [commandText],
            }),
        );
        codeLenses.push(
            new vscode.CodeLens(range, {
                title: "🪟 RunExternal",
                command: "easycmd.runInNewTerminalExternal",
                arguments: [commandText],
            }),
        );
    }
    public async provideCodeLenses(document: vscode.TextDocument): Promise<vscode.CodeLens[]> {
        // Define patterns based on document type
        let targetPatterns: string[] = [];
        if (document.languageId === "easycmd") {
            targetPatterns = [">"];
        } else {
            targetPatterns = ["easycmd>", "cmd>", "bash>"];
        }

        const codeLenses: vscode.CodeLens[] = [];
        const text = document.getText();
        const lines = text.split("\n");
        let shellCodeFenceActive = false;

        for (let i = 0; i < lines.length; i++) {
            const originalLine = lines[i];
            const contentToCheck = getContentToCheck(originalLine);
            const trimmedContent = contentToCheck.trim();

            if (trimmedContent.startsWith("```")) {
                if (shellCodeFenceActive) {
                    shellCodeFenceActive = false;
                    continue;
                }

                const fenceLanguage = getFenceLanguage(trimmedContent);

                if (fenceLanguage && SHELL_CODE_FENCE_LANGUAGES.has(fenceLanguage)) {
                    shellCodeFenceActive = true;
                }

                continue;
            }

            if (shellCodeFenceActive) {
                const trimmedLine = originalLine.trim();

                if (
                    !trimmedLine ||
                    trimmedLine.startsWith("#") ||
                    trimmedLine.startsWith("//") ||
                    trimmedLine.startsWith("/*")
                ) {
                    continue;
                }

                const range = new vscode.Range(i, 0, i, originalLine.length);
                this.attachCodeLens(codeLenses, range, trimmedLine);
                continue;
            }

            // Check for patterns in comments or direct in line
            // Skip if no content after parsing (robust guard)
            if (!trimmedContent) {
                continue;
            }

            // Check if any of our patterns match
            const matchedPattern = targetPatterns.find(pattern => trimmedContent.startsWith(pattern));

            if (matchedPattern) {
                const commandText = trimmedContent.substring(matchedPattern.length).trim();
                const range = new vscode.Range(i, 0, i, originalLine.length);

                this.attachCodeLens(codeLenses, range, commandText);
            }
        }

        return codeLenses;
    }
}

function getFenceLanguage(line: string): string | undefined {
    const afterFence = line.slice(3).trim();

    if (!afterFence) {
        return undefined;
    }

    return afterFence.split(/\s+/)[0].toLowerCase();
}
