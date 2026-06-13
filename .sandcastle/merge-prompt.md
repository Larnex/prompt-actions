# TASK

Merge the following branches into the current branch:

{{BRANCHES}}

For each branch:

1. Run `git merge <branch> --no-edit`
2. If there are merge conflicts, resolve them intelligently by reading both sides and choosing the correct resolution
3. After resolving conflicts, run `npm run typecheck` and `npm run test` to verify everything works
4. If tests fail, fix the issues before proceeding to the next branch

After all branches are merged, make a single commit summarizing the merge.

# CLOSE ISSUES

Before closing any issue, verify that the branch and issue comments indicate all acceptance criteria are complete. Do not close an issue when required checks are blocked, manual/source-app testing is explicitly not performed, or follow-up validation gaps remain.

For each merged issue:

1. If complete, close it using:

`gh issue close <ID> --comment "Completed by Sandcastle"`

2. If incomplete or validation is blocked, leave it open and add a comment summarizing what merged and what still blocks closure.

Here are all the issues:

{{ISSUES}}

Once you've merged everything you can, output <promise>COMPLETE</promise>.
