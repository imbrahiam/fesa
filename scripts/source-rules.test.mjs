/**
 * House rules that a linter cannot express, checked over the tracked source. Each test names the
 * rule it guards; when one fails, fix the code, not the test.
 */
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const tracked = execFileSync('git', ['ls-files'], { encoding: 'utf8' }).split('\n').filter(Boolean);
const read = (path) => readFileSync(path, 'utf8');

/** Every `path:line` in `files` whose line matches `pattern`. */
function offending(files, pattern) {
  return files.flatMap((path) =>
    read(path)
      .split('\n')
      .flatMap((line, index) => (pattern.test(line) ? [`${path}:${index + 1}`] : [])),
  );
}

const generated = (path) => path.includes('/paraglide/') || path.endsWith('routeTree.gen.ts');
const code = tracked.filter((path) => /\.(ts|tsx|mjs)$/.test(path) && !generated(path));
const uiCode = code.filter(
  (path) =>
    (path.startsWith('src/') || path.startsWith('mobile/src/')) &&
    !path.startsWith('src/components/ui/') &&
    path !== 'mobile/src/core/theme.ts' &&
    path !== 'src/lib/theme.ts',
);

describe('routes', () => {
  it('registers every route file in src/routeTree.gen.ts (run pnpm build or pnpm dev to regenerate)', () => {
    const tree = read('src/routeTree.gen.ts');
    const files = readdirSync('src/routes', { recursive: true, encoding: 'utf8' })
      .filter(
        (path) => /\.(ts|tsx)$/.test(path) && !path.split('/').some((part) => part.startsWith('-')),
      )
      .map((path) => `./routes/${path.replace(/\.(ts|tsx)$/, '')}`);
    expect(files.filter((route) => !tree.includes(`from '${route}'`))).toEqual([]);
  });
});

describe('colour comes only from the theme tokens', () => {
  it('has no hex colour literal outside the token files', () => {
    expect(offending(uiCode, /['"`\s(]#[0-9a-fA-F]{3,8}\b/)).toEqual([]);
  });

  it('has no Tailwind palette colour class', () => {
    const palette =
      /\b(bg|text|border|ring|fill|stroke|from|via|to|outline|divide|decoration)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black)\b/;
    expect(offending(uiCode, palette)).toEqual([]);
  });
});

describe('page canvas and header', () => {
  it('keeps the site header in the flow (never sticky or fixed)', () => {
    expect(offending(['src/components/site-header.tsx'], /className.*\b(sticky|fixed)\b/)).toEqual(
      [],
    );
  });

  it('never blocks the overscroll bounce', () => {
    const styles = tracked.filter((path) => /^src\/.*\.(css|tsx)$/.test(path));
    expect(offending(styles, /overscroll-behavior|\boverscroll-(none|contain|y-|x-)/)).toEqual([]);
  });

  it('leaves body transparent so html owns the canvas colour', () => {
    const body = read('src/styles/app.css').match(/\n\s*body\s*\{([^}]*)\}/)?.[1] ?? '';
    expect(body).toMatch(/background-color:\s*transparent/);
  });
});

describe('server logging', () => {
  it('passes data as fields and a fixed message, never a template string', () => {
    const logCall = /\b(log|logger)\.(fatal|error|warn|info|debug|trace)\([^;]*`/;
    expect(
      offending(
        code.filter((path) => path.startsWith('src/')),
        logCall,
      ),
    ).toEqual([]);
  });
});

describe('database', () => {
  it('names enum values in English snake_case', () => {
    const schema = read('src/server/db/schema.ts');
    const values = [...schema.matchAll(/pgEnum\(\s*'[^']+',\s*\[([^\]]*)\]/g)].flatMap(([, list]) =>
      [...list.matchAll(/'([^']*)'/g)].map(([, value]) => value),
    );
    expect(values.length).toBeGreaterThan(0);
    expect(values.filter((value) => !/^[a-z][a-z0-9_]*$/.test(value))).toEqual([]);
  });
});

describe('dependencies', () => {
  it('pins every version exactly', () => {
    const loose = ['package.json', 'mobile/package.json'].flatMap((path) => {
      const manifest = JSON.parse(read(path));
      return Object.entries({ ...manifest.dependencies, ...manifest.devDependencies })
        .filter(([, version]) => !/^(\d+\.\d+\.\d+[\w.-]*|workspace:.*)$/.test(version))
        .map(([name, version]) => `${path}: ${name}@${version}`);
    });
    expect(loose).toEqual([]);
  });
});

describe('comments', () => {
  it('ties every TODO or FIXME to a board issue, as TODO(#12)', () => {
    const files = code.filter(
      (path) => !path.startsWith('src/components/ui/') && path !== 'scripts/source-rules.test.mjs',
    );
    expect(offending(files, /\b(TODO|FIXME)\b(?!\(#\d+\))/)).toEqual([]);
  });
});
