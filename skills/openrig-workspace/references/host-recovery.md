# Recover a host after a kill

Read this when a host's rigs, daemon or Rex died together (memory kill, reboot), or when `rig` everywhere on a
host answers "Daemon not running". The operator runs the live steps; a seat runs only the read-only ones and
`fleet host-recover --dry-run`. Do them in order: each step assumes the one before.

## 1. Triage, read-only

```sh
rig daemon status                                   # "PID is absent (stale state)": the daemon died, not stopped
sock=$(jq -r '.socketPath // empty' ~/.openrig/tmux-server.json)
tmux ${sock:+-S "$sock"} ls                       # "no server running": every seat died
systemctl --user list-units --failed --no-pager     # units that died with it, or loop on "Daemon not running"
journalctl --user --since "<about when>" --no-pager | grep -E 'oomd|oom-kill'
cat "$HOME/.local/state/fleet/mem-guard/row.md"     # mem-guard's last warn/critical: swap and pressure at the kill
```

A line `Killed .../user@<uid>.service/... due to memory pressure for .../user@<uid>.service` means systemd-oomd
killed the user manager's cgroups, all at once: seats, daemon, Rex, sshd, the desktop. It repeats until the oomd
drop-in is installed (`rex-upgrade.md`, systemd-oomd); that install is the operator's, with sudo.

## 2. Start tmux and the daemon in their units, not from your shell

A process started from your shell joins its cgroup. In a Rex pane (`cat /proc/self/cgroup` names the Rex unit) or an
ssh login, the next Rex restart or login kill takes the seats again. On Linux run `fleet seat-units`: when it lists
`openrig-tmux.service` or `openrig-daemon.service` as MISSING and nothing runs, this is the cutover for free. Link
both from the homelab overlay like its other units, then:

```sh
systemctl --user daemon-reload
systemctl --user enable openrig-tmux.service openrig-daemon.service
systemctl --user start openrig-daemon.service       # pulls in openrig-tmux.service
fleet seat-units                                    # tmux and daemon: "in seats.slice"
```

## 3. Bring the rigs back

`fleet host-recover <machine> --dry-run`, then live. It restores the rigs of the newest mem-guard snapshot from
before the daemon started. The snapshot is written only when the running set changes, so an old date is normal.

A `!` on a `rig up <rig> --existing` step does not mean the rig is down. Read `rig ps` before you retry: a rerun
on a rig that came up fails with HTTP 409 "has live sessions". Then `rig ps --nodes --rig <rig>` for any `partial`
rig, and `fleet/bin/pi-rig-check <rig>` for the footers.

Rex views: `host-recover` finds a rig's old view by a window label `openrig:rig:<id>#`, but on OpenRig 0.7.32 a
view's window is labelled with its seat list, so it reports "had no Rex view" and reopens none. After a Rex
restart the old sessions keep their labels (`<n>-<rig>`) and layout but hold plain shells, not seats. Per rig, the
same steps it would run:

```sh
rig terminal open <rig> --provider rex --json      # opened lists every seat; absent and degraded stay empty
rex session list --json                            # the one new session id
rex session kill <old session id>
rex session rename <new session id> <n>-<rig>
rex session move <new session id> --index <n>
```

Leave sessions that are not rig views (an operator's cockpit) alone, then save a rexurrect snapshot.

## 4. What else died with it

- Units that call `rig` (an MCP front door, scan timers) recover on their next start. Clear their failure
  history with `systemctl --user reset-failed '<unit>@*'` so the next check shows only live failures.
- Timers: `systemctl --user list-timers --all`. A timer whose NEXT is `-` is dead (`fleet-sync.md`, Check each
  host). The workspace sync is one of them, so compare `git status -sb` with `origin/main` too.
- rexurrect: its autosave timer may be disabled, or `save` refuses after the restart (`rex-upgrade.md`, rexurrect).
- `fleet toolchain --check` from a clean environment (`env -u PI_WRAPPER_ACTIVE`): a stale `pi` shadows the
  managed one (`openrig-ops.md`, Gotchas).

## 5. Report

What killed it (the journal line), what came back (`rig ps`), and the operator's sudo steps still open: the oomd
drop-in, and any Rex package upgrade.
