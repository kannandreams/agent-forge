#!/usr/bin/env bash
set -euo pipefail

repo_root="$(git rev-parse --show-toplevel)"
cd "$repo_root"

required_frontmatter=(
  "name:"
  "version:"
  "description:"
  "triggers:"
  "allowed-tools:"
)

required_sections=(
  "## When to invoke this skill"
  "## Inputs"
  "## Outputs"
  "## Rules"
  "## Acceptance Criteria"
)

status=0

while IFS= read -r skill_file; do
  if [[ "$(sed -n '1p' "$skill_file")" != "---" ]]; then
    echo "$skill_file: missing opening YAML frontmatter delimiter" >&2
    status=1
  fi

  if ! sed -n '2,40p' "$skill_file" | grep -Fxq -- "---"; then
    echo "$skill_file: missing closing YAML frontmatter delimiter" >&2
    status=1
  fi

  for field in "${required_frontmatter[@]}"; do
    if ! grep -Eq "^${field}" "$skill_file"; then
      echo "$skill_file: missing frontmatter field '$field'" >&2
      status=1
    fi
  done

  description_line="$(grep -m1 '^description:' "$skill_file" || true)"
  description_value="${description_line#description: }"
  if [[ "$description_value" != \"* && "$description_value" != \'* && "$description_value" == *": "* ]]; then
    echo "$skill_file: unquoted description contains ': ', which is invalid YAML" >&2
    status=1
  fi

  dir_name="$(basename "$(dirname "$skill_file")")"
  if ! grep -Fxq "name: $dir_name" "$skill_file"; then
    echo "$skill_file: frontmatter name does not match directory '$dir_name'" >&2
    status=1
  fi

  cases_file="$(dirname "$skill_file")/cases.md"
  if [[ ! -f "$cases_file" ]]; then
    echo "$skill_file: missing replay cases '$cases_file'" >&2
    status=1
  elif ! grep -Fq "| Prompt | Expected |" "$cases_file"; then
    echo "$cases_file: missing '| Prompt | Expected |' table" >&2
    status=1
  fi

  for section in "${required_sections[@]}"; do
    if ! grep -Fq "$section" "$skill_file"; then
      echo "$skill_file: missing required section '$section'" >&2
      status=1
    fi
  done
done < <(find skills -path '*/SKILL.md' | sort)

if [[ "$status" -ne 0 ]]; then
  exit "$status"
fi

echo "Skill schema check passed."
