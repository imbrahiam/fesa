#!/bin/bash
# .claude/hooks/on-stop.sh: Claude may only stop once scripts/check.sh passes.
# Exit 0 lets Claude stop. Exit 2 sends it back with stderr. Anything else counts as a broken hook.
# Runs in cloud sessions, or anywhere CLAUDE_STOP_CHECK=1 is set (for example on the VPS).

[ "$CLAUDE_CODE_REMOTE" = "true" ] || [ "$CLAUDE_STOP_CHECK" = "1" ] || exit 0
cd "$CLAUDE_PROJECT_DIR" || exit 2

# Nothing to check: no uncommitted changes and nothing ahead of the upstream branch.
if [ -z "$(git status --porcelain 2>/dev/null)" ] && \
   [ "$(git rev-list --count '@{upstream}..HEAD' 2>/dev/null || echo 1)" = "0" ]; then
  exit 0
fi

key=$(printf '%s' "$CLAUDE_PROJECT_DIR" | cksum | cut -d' ' -f1)
tries="${TMPDIR:-/tmp}/claude-check-$key.tries"
log="${TMPDIR:-/tmp}/claude-check-$key.log"

if bash scripts/check.sh >"$log" 2>&1 </dev/null; then
  rm -f "$tries"
  exit 0
fi

# Still failing after three tries: let Claude stop, and say so. CI still has to pass.
echo try >>"$tries"
if [ "$(wc -l <"$tries")" -gt 3 ]; then
  rm -f "$tries"
  echo '{"systemMessage": "scripts/check.sh is still failing after three tries. Run it again before merging."}'
  exit 0
fi

echo "scripts/check.sh failed:" >&2
tail -n 80 "$log" | tail -c 8000 >&2
echo "If a check is wrong or you can't reach something, don't work around it. Say what's blocking you." >&2
echo "Checks failed"
exit 2
