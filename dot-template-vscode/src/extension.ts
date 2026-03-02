import * as vscode from "vscode";

/**
 * doT Template VS Code Extension
 *
 * Provides:
 * - DocumentSymbolProvider for outline view (block definitions)
 * - FoldingRangeProvider for collapsible regions (conditionals, loops, blocks)
 */

const LANGUAGE_ID = "dot-template";

// Regex patterns for doT template constructs
const PATTERNS = {
  blockDefinition: /\[\[##\s*([a-zA-Z_][a-zA-Z0-9_.]*[a-zA-Z0-9_])\s*:/g,
  blockEnd: /#\]\]/g,
  conditionalStart: /\[\[\?(?!\?|\])/g,
  conditionalElse: /\[\[\?\?/g,
  conditionalEnd: /\[\[\?\]\]/g,
  loopStart: /\[\[~(?!\])/g,
  loopEnd: /\[\[~\]\]/g,
  interpolation: /\[\[=\s*(.*?)\s*\]\]/g,
  blockCall: /\[\[#(?!#)\s*(.*?)\s*\]\]/g,
};

/**
 * DocumentSymbolProvider for doT template files.
 *
 * Surfaces block definitions ([[## name : ... #]]) in the outline view,
 * along with interpolations, conditionals, loops, and block calls as children
 * of the document.
 */
class DotTemplateDocumentSymbolProvider
  implements vscode.DocumentSymbolProvider
{
  provideDocumentSymbols(
    document: vscode.TextDocument,
    _token: vscode.CancellationToken
  ): vscode.DocumentSymbol[] {
    const symbols: vscode.DocumentSymbol[] = [];
    const text = document.getText();

    // Find block definitions: [[## name : ... #]]
    const blockDefs = this.findBlockDefinitions(document, text);
    symbols.push(...blockDefs);

    // Find top-level conditionals
    const conditionals = this.findMatchedPairs(
      document,
      text,
      PATTERNS.conditionalStart,
      PATTERNS.conditionalEnd,
      "conditional",
      vscode.SymbolKind.Boolean
    );
    symbols.push(...conditionals);

    // Find top-level loops
    const loops = this.findMatchedPairs(
      document,
      text,
      PATTERNS.loopStart,
      PATTERNS.loopEnd,
      "loop",
      vscode.SymbolKind.Array
    );
    symbols.push(...loops);

    // Find interpolations
    const interpolationRegex = /\[\[=\s*(.*?)\s*\]\]/g;
    let match: RegExpExecArray | null;
    while ((match = interpolationRegex.exec(text)) !== null) {
      const startPos = document.positionAt(match.index);
      const endPos = document.positionAt(match.index + match[0].length);
      const range = new vscode.Range(startPos, endPos);
      const expr = match[1].trim();
      const name = expr.length > 40 ? expr.substring(0, 37) + "..." : expr;
      const symbol = new vscode.DocumentSymbol(
        `= ${name}`,
        "interpolation",
        vscode.SymbolKind.Variable,
        range,
        range
      );
      symbols.push(symbol);
    }

    // Find block calls
    const blockCallRegex = /\[\[#(?!#)\s*(.*?)\s*\]\]/g;
    while ((match = blockCallRegex.exec(text)) !== null) {
      const startPos = document.positionAt(match.index);
      const endPos = document.positionAt(match.index + match[0].length);
      const range = new vscode.Range(startPos, endPos);
      const name = match[1].trim();
      const symbol = new vscode.DocumentSymbol(
        `# ${name}`,
        "block call",
        vscode.SymbolKind.Function,
        range,
        range
      );
      symbols.push(symbol);
    }

    return symbols;
  }

  private findBlockDefinitions(
    document: vscode.TextDocument,
    text: string
  ): vscode.DocumentSymbol[] {
    const symbols: vscode.DocumentSymbol[] = [];
    const defRegex = /\[\[##\s*([a-zA-Z_][a-zA-Z0-9_.]*[a-zA-Z0-9_])\s*:/g;
    const endRegex = /#\]\]/g;

    const starts: { index: number; name: string; matchLength: number }[] = [];
    let match: RegExpExecArray | null;

    while ((match = defRegex.exec(text)) !== null) {
      starts.push({
        index: match.index,
        name: match[1],
        matchLength: match[0].length,
      });
    }

    const ends: number[] = [];
    while ((match = endRegex.exec(text)) !== null) {
      ends.push(match.index + match[0].length);
    }

    // Match each block start with the nearest following block end
    let endIdx = 0;
    for (const start of starts) {
      while (
        endIdx < ends.length &&
        ends[endIdx] <= start.index + start.matchLength
      ) {
        endIdx++;
      }
      if (endIdx < ends.length) {
        const startPos = document.positionAt(start.index);
        const endPos = document.positionAt(ends[endIdx]);
        const selectionRange = new vscode.Range(
          startPos,
          document.positionAt(start.index + start.matchLength)
        );
        const fullRange = new vscode.Range(startPos, endPos);

        const symbol = new vscode.DocumentSymbol(
          start.name,
          "block definition",
          vscode.SymbolKind.Module,
          fullRange,
          selectionRange
        );
        symbols.push(symbol);
        endIdx++;
      }
    }

    return symbols;
  }

  private findMatchedPairs(
    document: vscode.TextDocument,
    text: string,
    startPattern: RegExp,
    endPattern: RegExp,
    detail: string,
    kind: vscode.SymbolKind
  ): vscode.DocumentSymbol[] {
    const symbols: vscode.DocumentSymbol[] = [];

    // Reset regex lastIndex
    const startRegex = new RegExp(startPattern.source, "g");
    const endRegex = new RegExp(endPattern.source, "g");

    const starts: { index: number; length: number; content: string }[] = [];
    let match: RegExpExecArray | null;

    while ((match = startRegex.exec(text)) !== null) {
      // Grab everything from the tag to the closing ]]
      const rest = text.substring(match.index);
      const closingBracket = rest.indexOf("]]");
      const fullTag =
        closingBracket >= 0
          ? rest.substring(0, closingBracket + 2)
          : match[0];
      starts.push({
        index: match.index,
        length: fullTag.length,
        content: fullTag,
      });
    }

    const ends: { index: number; length: number }[] = [];
    while ((match = endRegex.exec(text)) !== null) {
      ends.push({ index: match.index, length: match[0].length });
    }

    // Simple nesting-aware matching using a stack
    type StartEntry = { index: number; length: number; content: string };
    const stack: StartEntry[] = [];

    // Merge start and end events, sorted by position
    const events: { pos: number; type: "start" | "end"; data: any }[] = [];
    for (const s of starts) {
      events.push({ pos: s.index, type: "start", data: s });
    }
    for (const e of ends) {
      events.push({ pos: e.index, type: "end", data: e });
    }
    events.sort((a, b) => a.pos - b.pos);

    for (const event of events) {
      if (event.type === "start") {
        stack.push(event.data);
      } else if (event.type === "end" && stack.length > 0) {
        const startEntry = stack.pop()!;
        const startPos = document.positionAt(startEntry.index);
        const endPos = document.positionAt(
          event.data.index + event.data.length
        );
        const selectionRange = new vscode.Range(
          startPos,
          document.positionAt(startEntry.index + startEntry.length)
        );
        const fullRange = new vscode.Range(startPos, endPos);

        // Extract a meaningful name from the directive content
        const inner = startEntry.content
          .replace(/^\[\[\??\??~?/, "")
          .replace(/\]\]$/, "")
          .trim();
        const name =
          inner.length > 40 ? inner.substring(0, 37) + "..." : inner || detail;

        const symbol = new vscode.DocumentSymbol(
          name,
          detail,
          kind,
          fullRange,
          selectionRange
        );
        symbols.push(symbol);
      }
    }

    return symbols;
  }
}

/**
 * FoldingRangeProvider for doT template files.
 *
 * Provides folding for:
 * - Block definitions: [[## name : ... #]]
 * - Conditionals: [[? ... ]] ... [[?]]
 * - Loops: [[~ ... ]] ... [[~]]
 * - Front matter: --- ... ---
 */
class DotTemplateFoldingRangeProvider implements vscode.FoldingRangeProvider {
  provideFoldingRanges(
    document: vscode.TextDocument,
    _context: vscode.FoldingContext,
    _token: vscode.CancellationToken
  ): vscode.FoldingRange[] {
    const ranges: vscode.FoldingRange[] = [];
    const text = document.getText();

    // Front matter folding
    this.addFrontMatterFolding(document, text, ranges);

    // Block definition folding: [[## ... #]]
    this.addMatchedFolding(
      document,
      text,
      /\[\[##\s*[a-zA-Z_][a-zA-Z0-9_.]*[a-zA-Z0-9_]\s*:/g,
      /#\]\]/g,
      vscode.FoldingRangeKind.Region,
      ranges
    );

    // Conditional folding: [[? ... [[?]]
    this.addMatchedFolding(
      document,
      text,
      /\[\[\?(?!\?|\])/g,
      /\[\[\?\]\]/g,
      vscode.FoldingRangeKind.Region,
      ranges
    );

    // Loop folding: [[~ ... [[~]]
    this.addMatchedFolding(
      document,
      text,
      /\[\[~(?!\])/g,
      /\[\[~\]\]/g,
      vscode.FoldingRangeKind.Region,
      ranges
    );

    return ranges;
  }

  private addFrontMatterFolding(
    document: vscode.TextDocument,
    text: string,
    ranges: vscode.FoldingRange[]
  ): void {
    const fmRegex = /^---\s*$/gm;
    const matches: number[] = [];
    let match: RegExpExecArray | null;

    while ((match = fmRegex.exec(text)) !== null) {
      matches.push(match.index);
      if (matches.length >= 2) break;
    }

    if (matches.length === 2) {
      const startLine = document.positionAt(matches[0]).line;
      const endLine = document.positionAt(matches[1]).line;
      if (endLine > startLine) {
        ranges.push(
          new vscode.FoldingRange(
            startLine,
            endLine,
            vscode.FoldingRangeKind.Region
          )
        );
      }
    }
  }

  private addMatchedFolding(
    document: vscode.TextDocument,
    text: string,
    startPattern: RegExp,
    endPattern: RegExp,
    kind: vscode.FoldingRangeKind,
    ranges: vscode.FoldingRange[]
  ): void {
    const startRegex = new RegExp(startPattern.source, "g");
    const endRegex = new RegExp(endPattern.source, "g");

    const starts: number[] = [];
    let match: RegExpExecArray | null;

    while ((match = startRegex.exec(text)) !== null) {
      starts.push(match.index);
    }

    const ends: number[] = [];
    while ((match = endRegex.exec(text)) !== null) {
      ends.push(match.index);
    }

    // Merge events sorted by position, use a stack for nesting
    const events: { pos: number; type: "start" | "end" }[] = [];
    for (const s of starts) {
      events.push({ pos: s, type: "start" });
    }
    for (const e of ends) {
      events.push({ pos: e, type: "end" });
    }
    events.sort((a, b) => a.pos - b.pos);

    const stack: number[] = [];
    for (const event of events) {
      if (event.type === "start") {
        stack.push(event.pos);
      } else if (event.type === "end" && stack.length > 0) {
        const startPos = stack.pop()!;
        const startLine = document.positionAt(startPos).line;
        const endLine = document.positionAt(event.pos).line;
        if (endLine > startLine) {
          ranges.push(new vscode.FoldingRange(startLine, endLine, kind));
        }
      }
    }
  }
}

export function activate(context: vscode.ExtensionContext): void {
  // Register DocumentSymbolProvider for outline view
  context.subscriptions.push(
    vscode.languages.registerDocumentSymbolProvider(
      { language: LANGUAGE_ID },
      new DotTemplateDocumentSymbolProvider()
    )
  );

  // Register FoldingRangeProvider
  context.subscriptions.push(
    vscode.languages.registerFoldingRangeProvider(
      { language: LANGUAGE_ID },
      new DotTemplateFoldingRangeProvider()
    )
  );
}

export function deactivate(): void {
  // Nothing to clean up
}
