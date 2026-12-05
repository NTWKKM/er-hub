/**
 * Printed order date and time are Bangkok time whatever the host time zone: date and time of one
 * instant near Bangkok midnight must name the same Bangkok day.
 */
import { test, describe, beforeAll, afterAll } from 'vitest';
import assert from 'node:assert/strict';
import { fmtDate, fmtTime, orderDateTime, generatedStamp } from '../src/lib/format.js';

describe('format.js — Bangkok date and time on a non-Bangkok host', () => {
  const savedTz = process.env.TZ;
  beforeAll(() => { process.env.TZ = 'America/Los_Angeles'; }); // UTC-8: a different calendar day near Bangkok midnight
  afterAll(() => { if (savedTz === undefined) delete process.env.TZ; else process.env.TZ = savedTz; });

  test('the host really is not in Bangkok', () => {
    assert.notEqual(new Date('2026-01-01T17:01:00Z').getTimezoneOffset(), -420);
  });

  test('one minute before Bangkok midnight: date and time are the same Bangkok day', () => {
    const t = new Date('2026-01-01T16:59:00Z'); // 23:59 on 1 Jan in Bangkok, 08:59 on 1 Jan in Los Angeles
    assert.equal(fmtDate(t), '01/01/2569');
    assert.equal(fmtTime(t), '23:59 น.');
  });

  test('one minute after Bangkok midnight: date and time move to the next Bangkok day together', () => {
    const t = new Date('2026-01-01T17:01:00Z'); // 00:01 on 2 Jan in Bangkok, still 1 Jan in Los Angeles
    assert.equal(fmtDate(t), '02/01/2569');
    assert.equal(fmtTime(t), '00:01 น.');
    assert.equal(generatedStamp(t), '02/01/2569 00:01 น.');
    assert.deepEqual(orderDateTime(true, t), { date: '02/01/2569', time: '00:01 น.' });
  });
});
