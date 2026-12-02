import { matchesGlob } from 'node:path';

export const BRANCH_TYPES = ['feat', 'fix', 'refactor', 'test', 'docs', 'chore'];
export const COMMIT_TYPES = [...BRANCH_TYPES, 'perf', 'build', 'ci', 'revert'];

/**
 * Who owns a path. The first matching rule wins; a path no rule names belongs to the lead, so
 * repository configuration cannot change without the lead.
 * @returns {string | 'shared'}
 */
export function ownerOf(path, config) {
  if (config.shared.some((pattern) => matchesGlob(path, pattern))) return 'shared';
  const rule = config.rules.find(({ pattern }) => matchesGlob(path, pattern));
  return rule ? rule.owner : config.lead;
}

/** The paths `member` may not change. The lead reviews and integrates, so the lead may change any. */
export function foreignPaths(paths, member, config) {
  if (member === config.lead) return [];
  return paths
    .map((path) => ({ path, owner: ownerOf(path, config) }))
    .filter(({ owner }) => owner !== 'shared' && owner !== member);
}

/** `<member>/<type>/<short-slug>`, for example `enderson/feat/request-status`. */
export function parseBranch(branch, config) {
  const match = /^([a-z]+)\/([a-z]+)\/[a-z0-9]+(?:-[a-z0-9]+)*$/.exec(branch);
  if (!match) return undefined;
  const [, member, type] = match;
  if (!(member in config.members) || !BRANCH_TYPES.includes(type)) return undefined;
  return { member, type };
}

/** Conventional Commits: `type(scope): imperative subject`, 72 characters at most. */
export function commitSubjectProblem(subject) {
  if (/^(Merge|Revert) /.test(subject)) return undefined;
  const match = /^([a-z]+)(\([a-z0-9-]+\))?!?: (.+)$/.exec(subject);
  if (!match)
    return 'expected "type(scope): subject", for example "feat(catalog): add price filter"';
  const [, type, , text] = match;
  if (!COMMIT_TYPES.includes(type))
    return `unknown type "${type}"; use one of ${COMMIT_TYPES.join(', ')}`;
  if (subject.length > 72) return `subject is ${subject.length} characters; the limit is 72`;
  if (/^[A-Z]/.test(text)) return 'start the subject in lower case';
  if (text.endsWith('.')) return 'do not end the subject with a period';
  return undefined;
}

/**
 * The remote branches a push may not update. Until the server protects `main`, only the lead may
 * push it; everyone else reaches `main` through a pull request.
 * @param {string} stdin What git gives pre-push: `<local ref> <sha> <remote ref> <sha>` per line.
 */
export function forbiddenPushRefs(stdin, member, config) {
  if (member === config.lead) return [];
  return stdin
    .split('\n')
    .map((line) => line.trim().split(/\s+/)[2])
    .filter((remoteRef) => remoteRef === 'refs/heads/main');
}
