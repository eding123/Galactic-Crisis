## Download

| You have | Get | Then |
|---|---|---|
| Windows | `GalacticCrisis-windows-x64.zip` | Unzip and run `GalacticCrisis.exe`. If SmartScreen warns you: *More info → Run anyway*. |
| Mac (Apple silicon) | `GalacticCrisis-macos-arm64.zip` | Unzip, right-click `GalacticCrisis` → *Open* (first time only). |
| Linux | `GalacticCrisis-linux-x64.zip` | Unzip and run `./GalacticCrisis`. |
| Just a browser | `GalacticCrisis.html` | Open it. Single player, works offline. |

The apps can host and join multiplayer games. `galactic-crisis-server.cjs` is a dedicated server (`node galactic-crisis-server.cjs --dedicated`).

## What's in this release

**Play together.** Up to four players on a local network or online. Games on your network show up automatically; the AI runs every faction nobody takes, and covers for anyone who drops.

**Fog of war.** You see what your systems and armies can sense. Everything else shows as it was last seen.

**Learn as you go.** A hands-on tutorial on your first game: upgrade a system, claim new land, build ships. Replay it from the title screen. The **?** button has the rules on one page.

**Medals instead of a single win.** Each faction has its own Blue, Purple and Gold goals. Medals are kept the moment you earn them, and the game goes on. **Red**, holding every system, ends it.

**Real fights.**
- Enemy armies that meet on a lane fight where they meet.
- Battle width: only part of a huge army fights at once.
- Force limit: army strength above it costs 3× upkeep. Every faction gets a minimum, so small ones can still defend themselves.
- Sieges have a minimum time, and the army panel warns when extra siege ships are wasted.

**Clearer map and controls.**
- Right-click to send the selected army.
- Every faction has a distinct colour, with a territory overlay (<kbd>T</kbd>).
- An alarm and a red *At war* list when anyone declares war on you.
- Suggestions point straight to the action they mean.
