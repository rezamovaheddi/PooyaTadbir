# Repository working rules

- Use the existing checkout. Do not create a worktree unless the user asks for one.
- After completing each user-requested change to this repository, verify the result, commit the changed files, and push the commit to the GitHub origin. When the task is on a local work branch and the requested destination is not specified, push the completed commit to `origin/main` after checking that the remote has not advanced.
- Do not create an empty commit for a request that leaves repository files unchanged. If a push is blocked by access, network, or a remote update, report the exact blocker and keep the local commit intact.
- Preserve unrelated user changes. Stage only files changed for the request.

- In each completion report, name the tools or technologies used and briefly explain the implementation and verification methods.
