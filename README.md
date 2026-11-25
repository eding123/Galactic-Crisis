# Galactic Crisis

Real-time grand strategy in a fallen galactic empire. Four powers fight over what comes next, each with its own goals.

- **Single player** against AI rivals and dozens of minor factions
- **Multiplayer** for up to four players, on a local network or online. The AI runs every faction nobody takes.
- **Fog of war**: you see only what your worlds and armies can sense. Everything else shows as it was last seen.
- Three galaxy sizes, saves, and no time limit
- A hands-on tutorial on your first game

## Play

Download the latest build for your system from **[Releases](../../releases)**:

| System | File | How to start |
|---|---|---|
| Windows | `GalacticCrisis-windows-x64.zip` | Unzip, then double-click `GalacticCrisis.exe`. If SmartScreen warns you, choose *More info → Run anyway*. |
| macOS (Apple silicon) | `GalacticCrisis-macos-arm64.zip` | Unzip, then right-click `GalacticCrisis` and choose *Open*. You only need to do this the first time. |
| Linux | `GalacticCrisis-linux-x64.zip` | Unzip, then run `./GalacticCrisis` |
| Any computer with Node 22+ | `galactic-crisis-server.cjs` | `node galactic-crisis-server.cjs` |
| Any browser, single player only | `GalacticCrisis.html` | Double-click it. It works offline and can also join online games. |

The app opens the game in your browser. Keep its small window open while you play.

## How to play

Your first game starts with a tutorial. You can skip it, and replay it from the title screen or the in-game menu (<kbd>Esc</kbd>). The **?** on the title screen has the rules on one page.

- **Grow:** systems earn credits. Spend credits to upgrade systems (more credits) or build ships (more systems).
- **Medals:** each faction has its own Blue, Purple and Gold goals. A medal is yours the moment you meet its goal, and the game goes on. **Red**, holding every system in the galaxy, ends the game.
- **Armies:** click an army to select it, then right-click a system to send it there. An unclaimed system gets claimed when the army arrives. Enemy armies that meet on a lane fight there.
- **Limits:** above your force limit, extra army strength costs 3× upkeep. In battle only part of a big army fights at once, and a siege can't go faster than its minimum time, so several armies beat one doomstack.

| Key | Does |
|---|---|
| <kbd>Space</kbd> | Pause / resume |
| <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> | Game speed |
| <kbd>Tab</kbd> | Next army |
| <kbd>Q</kbd> <kbd>E</kbd> <kbd>G</kbd> <kbd>L</kbd> | Realm, Diplomacy, Goals, Log |
| <kbd>T</kbd> | Territory overlay |
| <kbd>F5</kbd> | Save |

## Multiplayer

1. **Host:** choose *Multiplayer → Host a game*. Your address appears on screen, for example `192.168.1.20:7733`.
2. **Join:** players on the same network see your table under *On your network*. Anyone else types your address. Players without the app can also open `http://HOST-ADDRESS:7733` in a browser.
3. Everyone takes a faction and marks themselves ready. Then the host starts the game.

**Over the internet**, pick one of these:

- **Port forwarding:** the host forwards TCP port **7733** on their router and shares their public IP address.
- **Virtual network:** everyone joins the same virtual network, such as [Tailscale](https://tailscale.com) or [ZeroTier](https://www.zerotier.com), and uses those addresses.
- **Dedicated server:** run one, as described below, and everyone joins it.

### At the table

- Anyone can pause. Only the host changes the speed.
- Press <kbd>Enter</kbd> to chat.
- Peace between two players needs both of them to agree.
- **Dropped players:** your seat is kept for you. After 20 seconds away, the AI commands your faction until you reconnect from the same browser.
- **Late arrivals** can take over any faction the AI is running.
- **Saves:** the host can save with <kbd>F5</kbd> and resume a saved game from the lobby. The server also autosaves every three in-game years.

### Dedicated server

```sh
node dist/galactic-crisis-server.cjs --dedicated --port 7733
# or
docker build -t galactic-crisis . && docker run -p 7733:7733 -v gc-saves:/data galactic-crisis
```

Players who join see the server's tables: they can join one or open their own, and whoever opens a table hosts it. Several games run at once, each on its own table. If the server runs behind HTTPS (for example behind nginx or Cloudflare), players join with the domain name alone, for example `play.example.com`.

Options: `--port N`, `--name "Server name"`, `--tables N` (most tables at once, default 6), `--saves DIR`, `--bind ADDRESS` (for example `127.0.0.1` behind a reverse proxy), `--no-open`, `--dedicated`.

## Build from source

You need Node 22 or newer. The project has no dependencies.

```sh
npm run build    # dist/GalacticCrisis.html and dist/galactic-crisis-server.cjs
npm start        # build, then run the app (opens your browser)
npm test         # headless simulation games + a 4-player multiplayer session
```

Pushing a tag such as `v1.2.0` (or publishing a release with a new tag on GitHub) makes GitHub Actions build the Windows, macOS and Linux executables with [Node single executable applications](https://nodejs.org/api/single-executable-applications.html) and attach them to a release.

## How it fits together

```
src/sim.js        the whole game simulation; runs in the browser and on the server
                  applyCmd() is every player action; viewOf() is one player's fogged view
src/client.js     local game or network mirror; sends commands, receives views
src/render.js     canvas hologram: territory, fog, fleets, effects
src/hud.js        panels, actions, tooltips
src/screens.js    title, setup, briefing, menus, saves, results
src/mp.js         multiplayer hub, lobby, chat, player strip
src/main.js       input, game loop, boot
src/head.html     styles and page structure
server/server.js  zero-dependency host: HTTP, WebSocket, lobby, authoritative game loop, LAN discovery
tools/build.mjs   bundles everything into two files
test/             simulation and multiplayer tests (run in CI)
```

The host runs the only real copy of the game. Each player gets a compressed snapshot of their faction's view four times a second, about 4 KB each. Hidden armies, rival treasuries and unseen systems never leave the server, so fog of war can't be cheated from the browser.

## Credits

The interface uses a subset of [Roboto](https://fonts.google.com/specimen/Roboto) by Google, licensed under the Apache License 2.0.
