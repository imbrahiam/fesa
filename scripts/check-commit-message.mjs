/** commit-msg hook: the subject follows Conventional Commits and no AI tool is credited as author. */
import { readFileSync } from 'node:fs';
import { commitSubjectProblem } from './lib/ownership.mjs';

const message = readFileSync(process.argv[2], 'utf8');
const subject = message.split('\n')[0] ?? '';

const problem = commitSubjectProblem(subject);
if (problem) {
  console.error(`\ncommit message: ${problem}\n  got: "${subject}"\n`);
  process.exit(1);
}

// The person who owns the work is its author. An assistant is named with `Assisted-by:` only.
if (
  /^Co-authored-by:.*(claude|copilot|cursor|codex|gemini|openai|anthropic|\bai\b|bot)/im.test(
    message,
  )
) {
  console.error(
    '\ncommit message: do not credit an AI tool as co-author. Use "Assisted-by: <tool>".\n',
  );
  process.exit(1);
}
