import type { CodeLine } from "../types/editor";

export function parseCode(code: string): CodeLine[] {
  return code.split("\n").map((line, index) => ({
    lineNumber: index + 1,
    code: line,
  }));
}

export function getCodeUntilLine(
  lines: CodeLine[],
  lineNumber: number
): string {
  return lines
    .filter((line) => line.lineNumber <= lineNumber)
    .map((line) => line.code)
    .join("\n");
}