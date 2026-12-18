---
name: forge-github
description: Use whenever the person asks to save, send or back up their changes with git (GitHub, GitLab, Bitbucket or any other service), get the latest changes, ask for a review (pull or merge request), or when changes on the server clash with changes here. Explains which git work you do yourself and which steps go through Forge's github_* tools.
---

# Saving to GitHub with Forge

The person may not know git. You do the git work for them and explain what happened in plain words: "saved", "brought in", "review", never "rebase" or "fast-forward" unless they use those words.

## GitHub or another service

Check where the project is saved: `git remote get-url origin`.

- **On github.com**: follow this whole skill. Forge's tools reach GitHub for you.
- **On another service** (GitLab, Bitbucket, Azure DevOps, a company server): the steps below still apply, but run `git fetch`, `git pull` and `git push` yourself instead of the `github_*` tools. They use the person's own login for that service. If a push is refused for a password or key, tell the person how to sign in to that service with git, in plain words. Reviews there are merge requests or pull requests on that site: push a branch with `git push -u origin <branch>` and give the person the link git prints.
- **No remote**: everything is saved on this computer already. To put it on GitHub, the person uses Save › Save to GitHub; for another service, they give you its address and you run `git remote add origin <url>` and `git push -u origin <branch>`.

## Who does what (GitHub)

- **You, with git on this computer:** `git status`, `git diff`, `git log`, `git show`, `git add`, `git rm`, `git commit`, `git merge`. Each command may show the person a card to approve; say in one line what you're about to do first.
- **Forge, with its tools:** anything that talks to GitHub. Forge holds the GitHub key and checks every upload for passwords and keys.
  - `github_pull`: bring in changes from GitHub.
  - `github_push`: upload the saved versions (to the main branch, or into the open review).
  - `github_open_review`: open a review (pull request) with your title and note.

Commands work the same on macOS, Linux and Windows (Git Bash, PowerShell or cmd):
- Always pass the message: `git commit -m "..."`, or `--no-edit` for a merge. Never run a git command that opens an editor; it waits forever.
- Write paths with forward slashes, as `git status` prints them, even on Windows: `git show HEAD:src/App.tsx`, never `src\App.tsx`.
- Quote paths with spaces: `git add "src/old page.ts"`.

On GitHub, never run `git fetch`, `git pull` or `git push` yourself: they fail without the key, and they skip the secret check. Never force anything, rebase, stash, or run `git reset --hard`, `git checkout -- <file>`, `git restore` or `git clean`: they can throw away the person's work.

## Save my changes to GitHub

1. `git status`. If there are changes, commit them: `git add -A` and `git commit -m "<what changed, in plain words>"`. Never commit `.env.local` or other secrets (check `.gitignore`).
2. Call `github_push`.
3. It says what happened. When it says changes clash, follow "When changes clash" below, then call `github_push` again.
4. When it says changes go through review, ask for a review instead (below).
5. When it says it found a password or key, move that value into `.env.local` (Secrets & keys), read it from there in the code, commit, and push again. A key already in an older version can't be removed this way: tell the person, and suggest replacing the key.

## Get the latest from GitHub

1. Commit any changes first, as above.
2. Call `github_pull`. Say what came in (look at `git log -n 5 --oneline` if it helps).
3. When it says changes clash, follow "When changes clash".

## Ask for a review

1. Commit any changes first, as above.
2. Read what will be reviewed: `git log origin/<branch>..HEAD --oneline` and `git diff origin/<branch>..HEAD --stat` (the branch is in `git branch --show-current`).
3. Call `github_open_review` with:
   - `title`: what changed, in plain words, under 70 characters ("Add a pricing page with three plans").
   - `note`: a few short lines on what changed and why, for the teammate who approves it. No file lists unless they help.
4. Give the person the review's link.

## When changes clash

The tool fetched GitHub's side as `origin/<branch>` and changed nothing. Merge it:

1. `git merge --no-edit origin/<branch>`.
2. `git status` lists the files git couldn't combine. For each, keep what both sides meant, so nothing either side added is lost:
   - Conflict markers (`<<<<<<<`, `=======`, `>>>>>>>`): combine both sides and remove every marker.
   - Deleted on one side, changed on the other: keep the file if its changes still matter (`git add <file>`), or delete it if the deletion should win (`git rm <file>`).
   - Generated files (build output, caches, `*.tsbuildinfo`): `git rm --cached <file>` and add the pattern to `.gitignore`.
   - To see both sides: `git show HEAD:<file>` (this side) and `git show origin/<branch>:<file>` (GitHub's side).
3. Check no conflict markers are left anywhere, then `git add` the files and `git commit --no-edit`.
4. If the person asked to keep only their own version, use `git merge --no-edit -X ours origin/<branch>` instead and skip step 2.
5. Call the tool you were using again (`github_push` or `github_pull`).

End with a short list of what you kept from each side, in plain words.
