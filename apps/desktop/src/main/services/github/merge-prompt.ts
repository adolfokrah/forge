// What the AI is told when changes on GitHub clash with changes made here. The AI does
// the merge itself with git, in the chat, where the person approves each command; Forge
// only fetches before (it holds the GitHub key) and uploads after (with its secret check).

/** The message that asks the AI to combine GitHub's changes with this project's. */
export function mergePrompt(branch: string, files: string[]): string {
  return [
    `Changes on GitHub (origin/${branch}) clash with changes made here. Forge has already fetched them. Please combine both:`,
    '',
    `1. Run \`git merge --no-edit origin/${branch}\`.`,
    `2. For each file git can't combine${files.length ? ` (likely ${files.join(', ')})` : ''}, keep what both sides meant, so nothing either side added is lost:`,
    '   - Conflict markers (<<<<<<<, =======, >>>>>>>): combine both sides and remove every marker.',
    '   - Deleted on one side, changed on the other: keep the file if its changes still matter (`git add`), or delete it if the deletion should win (`git rm`).',
    '   - Generated files (build output, caches, *.tsbuildinfo): `git rm --cached` them and add them to .gitignore.',
    `   To see both sides use \`git diff\`, \`git log\`, \`git show HEAD:<file>\` (this side) and \`git show origin/${branch}:<file>\` (GitHub's side).`,
    '3. Check that no conflict markers are left, then `git add` the files and `git commit --no-edit`.',
    '',
    'Never push, force anything, rebase, stash, or run `git reset --hard`, `git checkout` or `git restore`. Forge checks the merge for secrets and uploads it when you are done.',
    'If the person asked to keep only their own version, use `git merge --no-edit -X ours` instead and skip step 2.',
    '',
    'End with a short list, in plain words, of what you kept from each side.'
  ].join('\n')
}
