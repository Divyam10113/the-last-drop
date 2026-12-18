# The Last Drop

> **Work in progress:** the game is still being built and may not run yet.

A first-person 3D incremental game that runs in the browser. Your grandpa swore something lived at the bottom of Hollowmere Lake. Nobody believed him. You've inherited his cabin and his mug, and you're going to prove him right by draining the whole lake, one mug at a time.

Sell the water to a town in a drought, upgrade from a mug to buckets, helpers and ever bigger pumps, cap springs, find relics on the exposed lakebed, and find out what's waiting at the bottom.

## Controls

| Key | Action |
| --- | --- |
| WASD | Move (Shift to sprint, Space to jump) |
| Mouse | Look around (click the game first) |
| Left click | Scoop, pour, or place a pump |
| E | Pick up, examine, open the catalog |
| 1–9 / scroll wheel | Choose a hotbar item |
| B | Catalog (after buying the phone) |
| M | Map |
| Tab | Journal |
| Esc | Pause |

## Run it locally

The game uses ES modules, so it needs a local web server rather than opening the file directly:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000 in your browser.

Built with [three.js](https://threejs.org) (loaded from a CDN). No build step.

## Credits

An original game inspired by first-person lake-draining incremental games. It is not affiliated with, or a copy of, any other game.

## License

[MIT](LICENSE)
