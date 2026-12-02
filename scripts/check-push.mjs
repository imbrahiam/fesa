/** pre-push hook: only the lead may push `main`; everyone else opens a pull request. */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { forbiddenPushRefs } from './lib/ownership.mjs';

const config = JSON.parse(readFileSync(new URL('../ownership.json', import.meta.url), 'utf8'));
let member = '';
try {
  member = execFileSync('git', ['config', '--get', 'fesa.member'], { encoding: 'utf8' }).trim();
} catch {
  console.error('\npush: this clone has no member. Run `pnpm bootstrap <member>` first.\n');
  process.exit(1);
}

if (forbiddenPushRefs(readFileSync(0, 'utf8'), member, config).length > 0) {
  console.error(
    '\npush: main only changes through a pull request. Push your branch and run `gh pr create`.\n',
  );
  process.exit(1);
}
