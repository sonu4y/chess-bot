# Chess vs Bot

A chess website in a single file. The bot runs in your browser, so no server or API key is needed.

## Features
- Easy, Medium and Hard bot
- Tap or drag moves, play either colour
- Undo, hint, flip board, resign, 3 themes, sound
- PGN download and load

## Play
Open `index.html` in a browser.

## Update
1. Edit files in `src/`.
2. Run `python3 build.py` to rebuild `index.html`.
3. Run `node test/engine.test.js` to check the move rules.
4. Commit and push.

Do not edit `index.html` by hand: the build overwrites it.

## Credits
[chess.js](https://github.com/jhlywa/chess.js) 0.10.3 by Jeff Hlywa (BSD licence, notice kept in the source).
