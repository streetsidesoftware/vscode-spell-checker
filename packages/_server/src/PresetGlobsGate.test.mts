import { describe, expect, test } from 'vitest';

import { PresetGlobsGate } from './PresetGlobsGate.mjs';

const matched = 'file:///repo/.claude/worktrees/wt/README.md';
const otherMatched = 'file:///repo/.git/config';
const notMatched = 'file:///repo/README.md';

describe('PresetGlobsGate', () => {
    test.each`
        uri           | visible         | expected
        ${matched}    | ${[]}           | ${true}
        ${matched}    | ${[matched]}    | ${false}
        ${matched}    | ${[notMatched]} | ${true}
        ${notMatched} | ${[]}           | ${false}
        ${notMatched} | ${[notMatched]} | ${false}
    `('isSkipped $uri with visible $visible is $expected', async ({ uri, visible, expected }) => {
        const gate = createGate();
        await gate.setVisibleUris(visible);
        expect(await gate.isSkipped(uri)).toBe(expected);
    });

    test('a matched document that leaves the visible list is skipped again', async () => {
        const gate = createGate();
        await gate.setVisibleUris([matched]);
        await gate.setVisibleUris([]);
        expect(await gate.isSkipped(matched)).toBe(true);
    });

    test('setVisibleUris returns only the matched documents that just became visible', async () => {
        const gate = createGate();
        expect(await gate.setVisibleUris([matched, notMatched])).toEqual([matched]);
        expect(await gate.setVisibleUris([matched, notMatched, otherMatched])).toEqual([otherMatched]);
        expect(await gate.setVisibleUris([otherMatched])).toEqual([]);
        expect(await gate.setVisibleUris([matched, otherMatched])).toEqual([matched]);
    });

    test('a failed match check returns the document, so it is checked', async () => {
        const failing = 'file:///repo/failing.md';
        const gate = new PresetGlobsGate(async (uri) => {
            if (uri === failing) throw new Error('fetch failed');
            return uri === matched;
        });
        expect(await gate.setVisibleUris([matched, failing, notMatched])).toEqual([matched, failing]);
    });
});

function createGate(): PresetGlobsGate {
    const matchedUris = new Set([matched, otherMatched]);
    return new PresetGlobsGate(async (uri) => matchedUris.has(uri));
}
