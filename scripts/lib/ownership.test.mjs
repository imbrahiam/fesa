import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  commitSubjectProblem,
  forbiddenPushRefs,
  foreignPaths,
  ownerOf,
  parseBranch,
} from './ownership.mjs';

const config = JSON.parse(readFileSync(new URL('../../ownership.json', import.meta.url), 'utf8'));

describe('ownerOf', () => {
  it.each([
    ['src/server/db/schema.ts', 'oliver'],
    ['drizzle/0001_add_requests.sql', 'oliver'],
    ['src/server/catalog/catalog.repository.ts', 'enderson'],
    ['src/features/catalog/catalog.functions.ts', 'enderson'],
    ['src/features/catalog/catalog.queries.ts', 'brahiam'],
    ['src/features/catalog/components/product-card.tsx', 'brahiam'],
    ['src/routes/api/health.ts', 'enderson'],
    ['src/routes/_site/catalog.tsx', 'brahiam'],
    ['.github/workflows/ci.yml', 'luis'],
    ['Dockerfile', 'luis'],
    ['messages/es.json', 'shared'],
    ['src/server/catalog/catalog.repository.test.ts', 'shared'],
    ['AGENTS.md', 'brahiam'],
    ['ownership.json', 'brahiam'],
    ['mobile/src/app/_layout.tsx', 'brahiam'],
    ['mobile/.maestro/catalog.yaml', 'luis'],
  ])('%s belongs to %s', (path, owner) => {
    expect(ownerOf(path, config)).toBe(owner);
  });
});

describe('foreignPaths', () => {
  it('reports only the paths outside the member’s area', () => {
    const paths = ['src/server/db/schema.ts', 'src/server/logger.ts', 'messages/es.json'];
    expect(foreignPaths(paths, 'enderson', config)).toEqual([
      { path: 'src/server/db/schema.ts', owner: 'oliver' },
    ]);
  });

  it('lets the lead change anything', () => {
    expect(foreignPaths(['src/server/db/schema.ts', 'Dockerfile'], 'brahiam', config)).toEqual([]);
  });
});

describe('parseBranch', () => {
  it('reads the member and the type', () => {
    expect(parseBranch('enderson/feat/request-status', config)).toEqual({
      member: 'enderson',
      type: 'feat',
    });
  });

  it.each(['main', 'feat/request-status', 'someone/feat/x', 'luis/wip/x', 'luis/feat/Bad_Slug'])(
    'rejects %s',
    (branch) => {
      expect(parseBranch(branch, config)).toBeUndefined();
    },
  );
});

describe('commitSubjectProblem', () => {
  it.each(['feat(catalog): add price filter', 'fix: keep page when filtering', 'Merge branch x'])(
    'accepts "%s"',
    (subject) => {
      expect(commitSubjectProblem(subject)).toBeUndefined();
    },
  );

  it.each([
    'added stuff',
    'feature: add x',
    'feat: Add x',
    'feat: add x.',
    `feat: ${'x'.repeat(80)}`,
  ])('rejects "%s"', (subject) => {
    expect(commitSubjectProblem(subject)).toBeTypeOf('string');
  });
});

describe('forbiddenPushRefs', () => {
  const toMain = 'refs/heads/main 1a2b refs/heads/main 3c4d';
  const toBranch = 'refs/heads/oliver/feat/requests 1a2b refs/heads/oliver/feat/requests 0000';

  it('stops a member other than the lead from pushing main', () => {
    expect(forbiddenPushRefs(`${toBranch}\n${toMain}\n`, 'oliver', config)).toEqual([
      'refs/heads/main',
    ]);
  });

  it('lets members push their branches and the lead push main', () => {
    expect(forbiddenPushRefs(`${toBranch}\n`, 'oliver', config)).toEqual([]);
    expect(forbiddenPushRefs(toMain, 'brahiam', config)).toEqual([]);
  });
});
