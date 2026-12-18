# Impeccable in Forge

Impeccable by Paul Bakaus, https://github.com/pbakaus/impeccable (Apache License 2.0, see
LICENSE and NOTICE.md), version 4.13.16, commit e27f603ee6259fd7a7bc1429b9006a1bb3f16bca.

Bundled: `SKILL.md` and `reference/` from `plugin/skills/impeccable`. Not bundled: the
`scripts/` launcher, its engine and the browser scripts, so nothing downloads or runs.

Changed: SKILL.md's Setup section and its "verify rendered pages" line, so the AI skips
launcher steps and uses Forge's `browser_*` tools instead. Nothing else is changed.

To update: copy `plugin/skills/impeccable/{SKILL.md,reference}` from a newer release over
this folder, then make the same Setup change again.
