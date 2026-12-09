import fs from 'node:fs';
import path from 'node:path';

const IGNORED_DIRS = new Set(['node_modules', '.git', 'dist']);

/**
 * Recursively collects file paths under `dir`, optionally filtered by extension (lowercase, with leading dot).
 * Returns `[]` cleanly if `dir` does not exist.
 */
export function walkFiles(dir: string, exts?: Set<string>): string[] {
  if (!fs.existsSync(dir)) {
    return [];
  }
  const results: string[] = [];
  const stack: string[] = [dir];

  while (stack.length > 0) {
    const current = stack.pop();
    if (!current) continue;

    const entries = fs.readdirSync(current, { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name));

    for (const entry of entries) {
      if (IGNORED_DIRS.has(entry.name)) continue;
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        stack.push(fullPath);
      } else if (entry.isFile()) {
        if (!exts || exts.has(path.extname(entry.name).toLowerCase())) {
          results.push(fullPath);
        }
      }
    }
  }

  return results.sort((a, b) => a.localeCompare(b));
}

/**
 * Counts logical lines in text, normalizing CRLF and ignoring a single trailing newline.
 */
export function countLines(content: string): number {
  if (content.length === 0) return 0;
  const normalized = content.replace(/\r\n/g, '\n');
  const trimmed = normalized.endsWith('\n') ? normalized.slice(0, -1) : normalized;
  if (trimmed.length === 0) return 0;
  return trimmed.split('\n').length;
}

/**
 * Formats a path relative to the current workspace root with forward slashes.
 */
export function relPath(fullPath: string): string {
  return path.relative(process.cwd(), fullPath).split(path.sep).join('/');
}
