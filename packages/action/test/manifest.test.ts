import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

const { description } = parse(readFileSync(new URL('../action.yml', import.meta.url), 'utf8')) as {
  description: string;
};

describe('action.yml', () => {
  it('keeps the description within the Marketplace 125-character limit', () => {
    expect(description.length).toBeGreaterThan(0);
    expect(description.length).toBeLessThanOrEqual(125);
  });
});
