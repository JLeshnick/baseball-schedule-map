#!/usr/bin/env node
/**
 * Writes version.json (shown in the ⋮ menu) at deploy time so testers can tell which build
 * is live. Kept out of app.js on purpose: CI requires app.js to be reproducible from src/,
 * and a commit can't contain its own hash.
 *
 * Usage: node scripts/write-version.mjs            (deploy: git + package.json -> full stamp)
 *        node scripts/write-version.mjs --committed  (fallback committed to the repo: version only,
 *                                                      so "Deploy from a branch" still shows a version)
 * Env:   GITHUB_SHA / GITHUB_RUN_NUMBER are used when present (GitHub Actions).
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

const committedFallback = process.argv.includes('--committed');
let sha = committedFallback ? '' : process.env.GITHUB_SHA || '';
let committedAt = '';
try {
  if (!sha && !committedFallback) sha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root }).toString().trim();
  if (sha) committedAt = execFileSync('git', ['show', '-s', '--format=%cI', sha], { cwd: root }).toString().trim();
} catch {
  // Not a git checkout: leave blank
}

const info = {
  version: pkg.version,
  commit: sha ? sha.slice(0, 7) : '',
  committedAt,
  builtAt: committedFallback ? '' : new Date().toISOString(),
  run: process.env.GITHUB_RUN_NUMBER ? Number(process.env.GITHUB_RUN_NUMBER) : null
};

fs.writeFileSync(path.join(root, 'version.json'), `${JSON.stringify(info, null, 2)}\n`);
console.log(`version.json: v${info.version} (${info.commit})`);
