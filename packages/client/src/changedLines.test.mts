import { describe, expect, test, vi } from 'vitest';

import { changedLines } from './changedLines.mjs';

vi.mock('vscode');

describe('changedLines', () => {
    test('uses zero-based saved document coordinates and ignores context', () => {
        const patch = '--- a/test\n+++ b/test\n@@ -2,2 +2,2 @@\n context\n-old\n+++counter\n@@ -8,0 +9 @@\n+new';
        expect([...changedLines(patch)]).toEqual([2, 8]);
    });
    test('ignores removed lines', () => {
        expect(changedLines('@@ -4 +3,0 @@\n-gone').size).toBe(0);
        expect(changedLines('').size).toBe(0);
    });
});
