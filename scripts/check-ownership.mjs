/**
 * Keeps every change inside its author's area (see ownership.json).
 *   --staged  pre-commit: the member is `git config fesa.member`, the paths are the staged ones.
 *   --ci      pull request: the member is the branch prefix, the paths are the diff against main.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { foreignPaths, parseBranch } from './lib/ownership.mjs';

const config = JSON.parse(readFileSync(new URL('../ownership.json', import.meta.url), 'utf8'));
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const lines = (text) => text.split('\n').filter(Boolean);

function fail(message) {
  console.error(`\nownership: ${message}\n`);
  process.exit(1);
}

const mode = process.argv[2];
let member;
let paths;
let branch;

if (mode === '--staged') {
  try {
    member = git('config', '--get', 'fesa.member');
  } catch {
    fail('this clone has no member. Run `pnpm bootstrap <member>` first.');
  }
  branch = git('branch', '--show-current');
  paths = lines(git('diff', '--cached', '--name-only', '--diff-filter=ACMRD'));
} else if (mode === '--ci') {
  branch = process.env.GITHUB_HEAD_REF ?? git('branch', '--show-current');
  member = parseBranch(branch, config)?.member;
  const base = process.env.GITHUB_BASE_REF ?? 'main';
  paths = lines(git('diff', '--name-only', `origin/${base}...HEAD`));
} else {
  fail('usage: check-ownership.mjs --staged | --ci');
}

if (!(member in config.members)) fail(`"${member}" is not a member in ownership.json.`);

if (branch === 'main') {
  if (member !== config.lead)
    fail('do not commit on main. Create a branch: <member>/<type>/<slug>.');
} else {
  const parsed = parseBranch(branch, config);
  if (!parsed) {
    fail(
      `branch "${branch}" must be <member>/<type>/<slug>, for example ${member}/feat/request-status.`,
    );
  }
  if (parsed.member !== member) {
    fail(`branch "${branch}" belongs to ${parsed.member}, but this clone is set up for ${member}.`);
  }
}

const foreign = foreignPaths(paths, member, config);
if (foreign.length > 0) {
  const list = foreign.map(({ path, owner }) => `  ${path}  (owner: ${owner})`).join('\n');
  fail(
    `${member} may not change these paths:\n${list}\n\nLeave them out of the commit and ask their owner for the change (see AGENTS.md, "Ownership").`,
  );
}
