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

const DEFAULT_SHELL_COMMENT_PREFIXES = ["#"];

const SHELL_LANGUAGE_COMMENT_PREFIXES: Record<string, string[]> = {
    cmd: ["::", "rem", "@rem"],
    bat: ["::", "rem", "@rem"],
    batch: ["::", "rem", "@rem"],
};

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
        let activeShellFenceLanguage: string | undefined;

        for (let i = 0; i < lines.length; i++) {
            const originalLine = lines[i];
            const contentToCheck = getContentToCheck(originalLine);
            const trimmedContent = contentToCheck.trim();

            if (trimmedContent.startsWith("```")) {
                if (shellCodeFenceActive) {
                    shellCodeFenceActive = false;
                    activeShellFenceLanguage = undefined;
                    continue;
                }

                const fenceLanguage = getFenceLanguage(trimmedContent);

                if (fenceLanguage && SHELL_CODE_FENCE_LANGUAGES.has(fenceLanguage)) {
                    shellCodeFenceActive = true;
                    activeShellFenceLanguage = fenceLanguage;
                }

                continue;
            }

            if (shellCodeFenceActive) {
                const lineToInspect = getContentToCheck(originalLine);
                const trimmedLine = lineToInspect.trim();

                if (!trimmedLine || isShellCommentLine(trimmedLine, activeShellFenceLanguage)) {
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

function isShellCommentLine(line: string, language?: string): boolean {
    const trimmed = line.trim();
    if (!trimmed) {
        return false;
    }

    const prefixes = new Set<string>(DEFAULT_SHELL_COMMENT_PREFIXES);
    if (language) {
        const extra = SHELL_LANGUAGE_COMMENT_PREFIXES[language];
        if (extra) {
            for (const prefix of extra) {
                prefixes.add(prefix);
            }
        }
    }

    const lower = trimmed.toLowerCase();

    for (const prefix of prefixes) {
        const normalized = prefix.toLowerCase();

        if (normalized === "::") {
            if (lower.startsWith("::")) {
                return true;
            }
            continue;
        }

        if (!lower.startsWith(normalized)) {
            continue;
        }

        const remainder = lower.slice(normalized.length);
        if (!remainder || /^\s/.test(remainder)) {
            return true;
        }
    }

    return false;
}
