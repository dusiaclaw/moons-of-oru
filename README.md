# Moons of Oru

A phone game about bidding, tricks and settling nine moons. For 2 to 4 players, against the computer or with friends.

Play: https://dusiaclaw.github.io/moons-of-oru/

## Install on your phone

- Android, Chrome: open the link, then menu > Add to Home screen.
- iPhone, Safari: open the link, then Share > Add to Home Screen.

The game needs an internet connection to open. It has no offline mode yet.

## Play with friends

One player opens a room and shares the 4-character code. The others enter it. The phones connect directly to each other through [PeerJS](https://peerjs.com), and the host's phone runs the game, so the host should keep it open. Some mobile networks block direct connections.

## Change the game

Edit the files in `src/`, not `index.html`. Then run:

```
python3 build.py
node test/engine.test.js
```

- `src/engine.js`: rules and computer opponents
- `src/ui.js`: screens and online play
- `src/shell.html`: page and styles
- `src/img/`: pictures, made with Nano Banana

## Credits

The rules follow the board game Azorean Settlers by Carlos Domingues (Azorean Board Games, 2026). This is an unofficial fan project with its own theme, text and art. It is not connected to or endorsed by the publisher.

Code: MIT License, see `LICENSE`.
