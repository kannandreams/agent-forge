set shell := ["bash", "-euo", "pipefail", "-c"]

default:
    just --list

check: check-skills check-index check-markdown check-shell

check-skills:
    tools/quality/check_skill_schema.sh

check-index:
    tools/quality/check_capabilities_index.sh

check-markdown:
    tools/quality/check_markdown_quality.sh

check-shell:
    tools/quality/check_shell.sh

check-mods:
    node mods/ctx-filter/dev/rewrite.test.mjs
    node mods/ctx-filter/dev/measure.test.mjs

install-hooks:
    hooks/install.sh
