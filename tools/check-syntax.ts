import fs from 'node:fs';
import path from 'node:path';
import { relPath, walkFiles } from './lib/fs-utils.ts';

interface SyntaxIssue {
  file: string;
  line: number;
  message: string;
}

/**
 * Scans a single Paradox/Jomini `.txt` script for illegal characters, unclosed quotes, and unbalanced braces.
 */
function scanScriptFile(filePath: string): SyntaxIssue[] {
  const raw = fs.readFileSync(filePath, 'utf8');
  const file = relPath(filePath);
  const issues: SyntaxIssue[] = [];
  const braceStack: number[] = [];

  let line = 1;
  let inQuotes = false;
  let quoteOpenLine = 1;
  let inComment = false;

  for (let i = 0; i < raw.length; i++) {
    const code = raw.charCodeAt(i);
    const ch = raw[i];

    // Check illegal control chars (allow \t=9, \n=10, \r=13) and U+FFFD replacement char
    if ((code < 0x20 && code !== 9 && code !== 10 && code !== 13) || code === 0xfffd) {
      issues.push({
        file,
        line,
        message: `Illegal character code 0x${code.toString(16).toUpperCase()}`,
      });
    }

    if (ch === '\n') {
      if (inQuotes) {
        issues.push({ file, line: quoteOpenLine, message: 'Unclosed string literal before newline' });
        inQuotes = false;
      }
      inComment = false;
      line++;
      continue;
    }

    if (inComment) continue;

    if (inQuotes) {
      if (ch === '\\' && i + 1 < raw.length && raw[i + 1] === '"') {
        i++;
        continue;
      }
      if (ch === '"') {
        inQuotes = false;
      }
      continue;
    }

    if (ch === '#') {
      inComment = true;
    } else if (ch === '"') {
      inQuotes = true;
      quoteOpenLine = line;
    } else if (ch === '{') {
      braceStack.push(line);
    } else if (ch === '}') {
      if (braceStack.length === 0) {
        issues.push({ file, line, message: 'Unexpected closing brace `}` with no matching `{`' });
      } else {
        braceStack.pop();
      }
    }
  }

  if (inQuotes) {
    issues.push({ file, line: quoteOpenLine, message: 'Unclosed string literal at EOF' });
  }
  for (const openLine of braceStack) {
    issues.push({ file, line: openLine, message: 'Unclosed opening brace `{`' });
  }

  return issues;
}

function main(): void {
  const modDir = path.resolve(process.cwd(), 'mod');
  const txtFiles = walkFiles(modDir, new Set(['.txt']));
  const allIssues: SyntaxIssue[] = [];

  for (const file of txtFiles) {
    allIssues.push(...scanScriptFile(file));
  }

  if (allIssues.length > 0) {
    console.error(`[check:syntax] FAILED with ${allIssues.length} error(s) across ${txtFiles.length} file(s):`);
    for (const issue of allIssues) {
      console.error(`  ${issue.file}:${issue.line} - ${issue.message}`);
    }
    process.exit(1);
  }

  console.log(`[check:syntax] PASS (${txtFiles.length} .txt file(s) scanned, 0 errors).`);
}

main();
