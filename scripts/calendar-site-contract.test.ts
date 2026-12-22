import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import cloudflareConfig from '../apps/www/cloudflare.config';

const formerHost = ['eng', 'gobrand', 'app'].join('.');

function trackedFiles(): string[] {
  return execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' })
    .split('\0')
    .filter((file) => file && existsSync(file));
}

function text(file: string): string {
  return readFileSync(file, 'utf8');
}

test('tracked files do not reference the former shared hostname', () => {
  const matches = trackedFiles().filter((file) => text(file).includes(formerHost));

  assert.deepEqual(matches, []);
});

test('deployable website files do not use the former calendar base path', () => {
  const matches = trackedFiles()
    .filter((file) => file.startsWith('apps/www/'))
    .filter((file) => {
      const content = text(file);
      return (
        content.includes("'/calendar/") ||
        content.includes('"/calendar/') ||
        content.includes('localhost:3000/calendar/')
      );
    });

  assert.deepEqual(matches, []);
});

test('Cloudflare serves only the Calendar custom domain', () => {
  const { worker } = cloudflareConfig;

  assert.deepEqual(worker.domains, ['calendar.gobrand.app']);
  assert.equal(worker.workersDev, false);
  assert.equal(worker.compatibilityDate, '2026-01-20');
  assert.deepEqual(worker.assets.runWorkerFirst, ['/', '/docs', '/docs/*', '/api/*']);
  assert.ok(!('triggers' in worker));
});
