import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(join(root, path), 'utf8');

const generatedDirectories = new Set(['node_modules', 'dist', '.turbo', 'coverage']);
const filesUnder = (directory) =>
  existsSync(join(root, directory))
    ? readdirSync(join(root, directory), { withFileTypes: true }).flatMap((entry) => {
        const path = join(directory, entry.name);
        if (entry.isDirectory()) return generatedDirectories.has(entry.name) ? [] : filesUnder(path);
        return [path];
      })
    : [];

test('changesets bump packages by patch or minor only', () => {
  for (const file of readdirSync(join(root, '.changeset')).filter((name) => name.endsWith('.md') && name !== 'README.md')) {
    const frontmatter = read(join('.changeset', file)).match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
    for (const line of frontmatter.split('\n').filter(Boolean)) {
      assert.match(line, /:\s*['"]?(patch|minor)['"]?\s*$/, `.changeset/${file}: "${line}" must bump patch or minor`);
    }
  }
});

test('the action and MCP server pin the SDK with workspace:*', () => {
  for (const manifest of ['packages/action/package.json', 'packages/mcp/package.json']) {
    const { dependencies = {} } = JSON.parse(read(manifest));
    assert.equal(dependencies['@cloudburn/sdk'], 'workspace:*', `${manifest} must depend on @cloudburn/sdk via workspace:*`);
  }
});

test('test fixtures use synthetic AWS account IDs', () => {
  const synthetic = /^(?:(\d)\1{11}|123456789012|210987654321)$/;
  const packages = readdirSync(join(root, 'packages'));
  for (const file of packages.flatMap((name) => filesUnder(join('packages', name, 'test')))) {
    for (const [index, line] of read(file).split('\n').entries()) {
      for (const [id] of line.matchAll(/(?<![\d.])\d{12}(?!\d)/g)) {
        assert.match(id, synthetic, `${file}:${index + 1}: use a synthetic account ID such as 123456789012, not ${id}`);
      }
    }
  }
});

test('the VS Code extension imports the SDK for types only', () => {
  for (const file of filesUnder('packages/vscode/src')) {
    const source = read(file);
    if (!source.includes('@cloudburn/sdk')) continue;
    for (const statement of source.match(/^(?:import|export)\b[^;]*?from\s+['"]@cloudburn\/sdk['"]/gms) ?? []) {
      assert.match(statement, /^(?:import|export) type\b/, `${file}: use import type for @cloudburn/sdk`);
    }
    assert.doesNotMatch(source, /\b(?:import|require)\(\s*['"]@cloudburn\/sdk['"]/, `${file}: do not load @cloudburn/sdk at runtime`);
  }
});
