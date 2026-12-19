install:
	pnpm install

build:
	pnpm build

dev:
	pnpm dev

lint:
	pnpm lint

typecheck:
	pnpm typecheck

test:
	pnpm test

gen-api:
	pnpm gen:api

contract-check:
	pnpm contract:check

check: lint typecheck test docs-check
	pnpm gen:api:check

# Checks docs/ against the code: the layout, paths that no longer exist, routes
# and business domains that have no document. It uses the checker of the
# dx-docs skill when that is installed for one of the agents, and is skipped
# otherwise, so a machine without the skill is not blocked.
DOCS_PY := $(firstword $(wildcard \
	$(HOME)/.claude/skills/dx-docs/scripts/docs.py \
	$(HOME)/.agents/skills/dx-docs/scripts/docs.py \
	$(HOME)/.gemini/config/skills/dx-docs/scripts/docs.py))

docs-check:
	@if [ -n "$(DOCS_PY)" ]; then python3 "$(DOCS_PY)" check --strict; \
	else echo "docs-check skipped: the dx-docs skill is not installed"; fi

upgrade:
	pnpm update --latest
	pnpm update --latest --dev
