/**
 * Prepares a fresh clone: `pnpm bootstrap <member>`. Safe to run again.
 * Checks the toolchain, records who works in this clone, installs the git hooks, and brings up a
 * migrated and seeded local database.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, readFileSync } from 'node:fs';

const config = JSON.parse(readFileSync(new URL('../ownership.json', import.meta.url), 'utf8'));
const members = Object.keys(config.members);
const shell = process.platform === 'win32';

function fail(message) {
  console.error(`\nbootstrap: ${message}\n`);
  process.exit(1);
}

function has(command, ...args) {
  return spawnSync(command, args, { stdio: 'ignore', shell }).status === 0;
}

function run(command, ...args) {
  console.log(`\n$ ${command} ${args.join(' ')}`);
  const { status } = spawnSync(command, args, { stdio: 'inherit', shell });
  if (status !== 0) fail(`"${command} ${args.join(' ')}" failed.`);
}

function gitConfig(key) {
  try {
    return execFileSync('git', ['config', '--get', key], { encoding: 'utf8' }).trim();
  } catch {
    return '';
  }
}

const member = process.argv[2];
if (!member || !members.includes(member)) {
  fail(`say who works in this clone: pnpm bootstrap <${members.join('|')}>`);
}

const major = Number(process.versions.node.split('.')[0]);
if (major !== 26)
  fail(`Node 26 is required (found ${process.versions.node}). See README.md, "Empezar".`);
if (!has('docker', 'compose', 'version')) {
  fail('Docker with Compose is required and must be running. See README.md, "Empezar".');
}

// Commits must carry the person who owns the work, so `git blame` names a teammate, not a tool.
const name = gitConfig('user.name');
const email = gitConfig('user.email');
if (!name || !email) {
  fail(
    'set your git identity first:\n  git config user.name "Your Name"\n  git config user.email "the email of your GitHub account"',
  );
}

run('git', 'config', '--local', 'fesa.member', member);
run('pnpm', 'exec', 'lefthook', 'install');

if (!existsSync('.env')) {
  copyFileSync('.env.example', '.env');
  console.log('\nCreated .env from .env.example');
}

run('pnpm', 'db:up');
run('pnpm', 'db:migrate');
run('pnpm', 'db:seed');

console.log(`\nReady. This clone commits as ${name} <${email}> for member "${member}".`);
console.log(`Branch from main as ${member}/<type>/<slug>, then run: pnpm dev`);
