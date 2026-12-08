---
name: llm-eval-design
version: 1.0.0
description: Design an evaluation for an LLM feature, prompt, agent, or skill, with a test set drawn from real cases, graders matched to each criterion, and a baseline to compare against. Use when building or changing an LLM-backed feature, comparing models or prompts, or deciding whether a change made outputs better.
triggers:
  - "evaluate this prompt"
  - "llm eval"
  - "how do we test the llm"
  - "compare models"
  - "is the new prompt better"
  - "eval set"
allowed-tools: [Read, Grep, Glob, Write, Bash]
---

# LLM Eval Design Skill

## When to invoke this skill

Use it before changing a prompt, model, tool set, or skill that produces
LLM output, so the change can be judged against evidence instead of a few
hand-picked examples.

Do not use it for deterministic code. That is
`skills/testing/test-strategy/SKILL.md`. For a single skill's trigger checks,
the replay cases in `cases.md` beside each skill are enough.

## Inputs

- the task the model performs, and who consumes the output
- real inputs: logs, tickets, user prompts, past failures
- what a good output is, from the people who consume it
- the change to be judged: a new prompt, model, tool, or retrieval setup
- cost and latency limits

## Outputs

- a test set with its sources and its split by case type
- criteria, each with a grader
- a baseline score for the current system
- a run command and a results table comparing baseline and candidate

## Rules

- Build the set from real inputs first. Add synthetic cases only for gaps,
  and label them.
- Include the failures that prompted the work. A set the current system
  already passes cannot show improvement.
- Cover the categories that matter separately: common cases, edge cases,
  inputs that should be refused, and adversarial inputs. Report each
  category's score, not only the total.
- Grade with code wherever the criterion is checkable: exact match, schema
  validity, a regex, a test that runs. Use a model grader only for judgment
  criteria, and give it a rubric with examples of each score.
- Check a model grader against human labels on a sample before trusting it.
  Report the agreement rate.
- Grade one criterion per grader. A single "quality 1 to 10" score hides
  which criterion moved.
- Run the baseline on the same set before the candidate. A score without a
  baseline cannot show a change.
- Run each case more than once when outputs vary, and report the spread.
  A difference inside the run-to-run spread is not a result.
- Keep a held-out slice that is not used while iterating on the prompt.
- Record cost and latency next to quality.

## Example Workflow

1. Collect 30 to 100 real inputs, including recent failures.
2. Label each with its category and the expected behaviour.
3. Write criteria. Pick a code grader for each where possible.
4. Write rubrics for the rest and check them against human labels.
5. Run the baseline three times. Record scores, spread, cost, latency.
6. Run the candidate the same way.
7. Compare by category. Accept the change only where it beats the spread.

## Acceptance Criteria

The eval is acceptable when:

- most cases come from real inputs, and synthetic ones are labelled
- every criterion has its own grader, code-based where possible
- any model grader has a measured agreement with human labels
- results are reported per category, with baseline, candidate, and spread
- cost and latency are reported with quality
- a held-out slice exists and was not used for tuning
