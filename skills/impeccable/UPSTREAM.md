# Upstream

A byte-for-byte snapshot of `.agents/skills/impeccable` from [pbakaus/impeccable](https://github.com/pbakaus/impeccable) (Apache-2.0, `LICENSE`), commit `46fe6de8d5e75961bf8c950f2b6126ca9044c7a6` (2026-12-19), skill version 4.13.16.

`vd add` cannot track it: the repository has no root `marketplace.json` and no `skills/` folder, so this is a copy, not a tracked entry in `skills.toml`. Do not edit these files; refresh them instead:

```sh
rm -rf /tmp/imp && git clone -q --depth 1 https://github.com/pbakaus/impeccable /tmp/imp
rsync -a --delete --exclude UPSTREAM.md --exclude LICENSE /tmp/imp/.agents/skills/impeccable/ skills/impeccable/
cp /tmp/imp/LICENSE skills/impeccable/LICENSE
git -C /tmp/imp rev-parse HEAD   # put this commit above
```

`vd:frontend` is the front door that composes it with the rest of the frontend catalog.
