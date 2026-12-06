import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const allowedLineComment =
  /^\/\/\s*(SAFETY:|@ts-expect-error\s+--\s+\S|(oxlint|eslint)-disable[\w-]*\s+\S.*--\s+\S)/;

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

function lineCommentViolations(file: string, source: string): string[] {
  return source.split('\n').flatMap((line, index) => {
    const trimmed = line.trim();
    return trimmed.startsWith('//') && !allowedLineComment.test(trimmed)
      ? [`${file}:${index + 1}: ${trimmed}`]
      : [];
  });
}

const roots = process.argv.slice(2);
const violations = roots
  .flatMap(sourceFiles)
  .flatMap((file) => lineCommentViolations(file, readFileSync(file, 'utf8')));

if (violations.length > 0) {
  console.error(violations.join('\n'));
  console.error(
    `\n${violations.length} line comment(s) in package source. Comments drift from the code they describe. Fix: move the knowledge into a name, a type, or a test; a tool directive needs a reason after --, and a type assertion may carry one SAFETY: line. JSDoc on exports is allowed because it ships as API docs.`,
  );
  process.exit(1);
}
