import fs from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

describe('safety boundaries', () => {
  it('does not expose automation or client-inspection commands in the native layer', () => {
    const libPath = path.resolve(process.cwd(), 'src-tauri/src/lib.rs');
    const source = fs.readFileSync(libPath, 'utf8');

    expect(source).not.toContain('mouse');
    expect(source).not.toContain('keyboard');
    expect(source).not.toContain('packet');
    expect(source).not.toContain('memory');
    expect(source).not.toContain('watcher');
  });
});
