
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export function encodingIssue(text) {
  if (text.includes('\uFFFD')) {
    return 'Unicode replacement character';
  }

  if (
    /\u00C3[\u0080-\u00BF]|\u00C2[\u0080-\u00BF]|\u00E2[\u0080\u20AC]/u.test(text)
  ) {
    return 'UTF-8 decoded as a legacy encoding';
  }

  const prose = text.replace(
    /(?:(?:https?:)?\/\/|mailto:)[^\s"'`<>]+/g,
    ''
  );

  if (/[\p{L}]\?[\p{L}]|\?\s*PROPOS/u.test(prose)) {
    return 'Question mark replacing a letter or apostrophe';
  }

  return null;
}

export async function checkEncoding(root = process.cwd()) {
  const files = [];

  async function visit(dir) {
    const entries = await fs.readdir(
      path.join(root, dir),
      { withFileTypes: true }
    );

    for (const entry of entries) {
      const file = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        await visit(file);
      } else if (/\.(?:tsx?|mjs|json|css|html|md)$/.test(file)) {
        files.push(file);
      }
    }
  }

  await visit('src');

  for (const dir of ['messages', 'scripts']) {
    try {
      await visit(dir);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }

  files.push(
    'public/index.html',
    'README.md',
    'package.json',
    'next.config.ts',
    'tsconfig.json'
  );

  const failures = [];

  const diagnosticScripts = new Set([
    'scripts/qa-site.mjs',
    'scripts/check-encoding.mjs'
  ]);

  for (const file of files) {
    const bytes = await fs.readFile(path.join(root, file));
    let text;

    try {
      text = new TextDecoder('utf-8', {
        fatal: true
      }).decode(bytes);
    } catch {
      failures.push(`${file}: invalid UTF-8 bytes`);
      continue;
    }

    if (
      bytes[0] === 0xef &&
      bytes[1] === 0xbb &&
      bytes[2] === 0xbf
    ) {
      failures.push(`${file}: remove the UTF-8 BOM`);
    }

    const normalizedFile = file.replace(/\\/g, '/');

    // Diagnostic scripts may contain intentional test patterns.
    // UTF-8 byte validation remains enabled for every file.
    if (!diagnosticScripts.has(normalizedFile)) {
      const issue = encodingIssue(text);

      if (issue) {
        failures.push(`${file}: ${issue}`);
      }
    }
  }

  if (failures.length) {
    throw new Error(
      `Encoding check failed:\n${failures.join('\n')}`
    );
  }

  return files.length;
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  console.log(
    `UTF-8 check passed (${await checkEncoding()} source files).`
  );
}
