# Release Workflow

## Purpose

Prepare and ship a release in a controlled, repeatable way.

## Sequence

1. Use the release-management skill to confirm release scope.
2. Review linked work and open risks.
3. Update release notes or changelog. `tools/release/changelog.sh` drafts the
   entry from Conventional Commit subjects.
4. Validate the build or package.
5. Get an explicit go-ahead to release from the author. A merged change and a
   green pipeline are not one.
6. Execute the release action.
7. Confirm the release outcome.
8. Record any follow-up work.

## Rules

- Ship only what is intended for the release.
- Verify before publishing.
- Keep release steps explicit and repeatable.
- Treat rollback or mitigation as part of the workflow, not an afterthought.
- Stop at step 5 until the go-ahead arrives. Authorization to merge is not
  authorization to release.

## Expected Result

A release should end with:

- a published version that matches the confirmed scope
- release notes covering every user-visible change
- a recorded rollback path
- a post-release health check and its result
