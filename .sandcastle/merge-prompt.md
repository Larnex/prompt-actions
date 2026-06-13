# TASK

Merge only the following branches. The orchestrator has already filtered this list to branches whose implementer emitted a completion signal; do not discover or merge other Sandcastle branches just because they contain commits.

{{BRANCHES}}

For each branch:

1. Run `git merge <branch> --no-edit`
2. If there are merge conflicts, resolve them intelligently by reading both sides and choosing the correct resolution
3. After resolving conflicts, run `npm run typecheck` and `npm run test` to verify everything works
4. If tests fail, fix the issues before proceeding to the next branch

After all branches are merged, make a single commit summarizing the merge.

# CLOSE OR RELABEL ISSUES

Before closing any issue, verify that the branch and issue comments contain concrete acceptance and validation evidence. Do not close an issue when required checks are blocked, manual/source-app testing is explicitly not performed, acceptance checklist items are unchecked, or follow-up validation gaps remain.

For each merged issue:

1. If complete and evidence is present, close it using:

`gh issue close <ID> --comment "Completed by Sandcastle. Validation: <brief exact checks passed>. Manual testing: <status>."`

2. If code merged but native/manual/device testing remains, leave it open and add a comment summarizing:
   - what branch/commit merged
   - which acceptance/validation evidence is missing
   - exact test commands or manual flows the user should run later
   - what evidence should be recorded to close the issue

   Then move it to the testing queue and away from autonomous-agent pickup:

`gh issue edit <ID> --remove-label ready-for-agent --add-label ready-for-test`

3. If code merged but closure is blocked for human product review rather than testing, use `ready-for-human` instead of `ready-for-test`.

4. If the issue cannot be closed because it needs more product information rather than human validation/testing, use `needs-info` instead.

Here are all the issues:

{{ISSUES}}

Once you've merged everything you can and closed or relabeled each merged issue appropriately, output <promise>COMPLETE</promise>.
