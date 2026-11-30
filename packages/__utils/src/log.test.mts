import { beforeEach, describe, expect, test } from 'vitest';

import {
    consoleDebug,
    consoleError,
    consoleInfo,
    consoleLog,
    log,
    logDebug,
    logError,
    logger,
    logInfo,
    setWorkspaceFolders,
} from './log.js';

describe('Validate Util Functions', () => {
    beforeEach(() => {
        logger.clearPendingEntries();
    });

    test('Logging', () => {
        setWorkspaceFolders([import.meta.dirname, import.meta.dirname]);
        log('log', import.meta.filename);
        logError('error');
        logDebug('debug');
        logInfo('info');

        expect(logger.getPendingEntries().map((e) => e.msg)).toEqual([
            expect.stringContaining('setWorkspaceFolders'),
            expect.stringContaining('setWorkspaceBase'),
            expect.stringMatching(/^log\s+.*log.test.mts/),
            expect.stringContaining('error'),
            expect.stringContaining('debug'),
            expect.stringContaining('info'),
        ]);
    });

    test('console logging', () => {
        setWorkspaceFolders([import.meta.dirname, import.meta.dirname]);
        consoleLog('log', import.meta.filename);
        consoleError('error');
        consoleDebug('debug');
        consoleInfo('info');

        expect(logger.getPendingEntries().map((e) => e.msg)).toEqual([
            expect.stringContaining('setWorkspaceFolders'),
            expect.stringContaining('setWorkspaceBase'),
            expect.stringMatching(/^log\s+.*log.test.mts/),
            expect.stringContaining('error'),
            expect.stringContaining('debug'),
            expect.stringContaining('info'),
        ]);
    });
});
