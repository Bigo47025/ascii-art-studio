<div align="center">

![ASCII Art Studio running in a browser](docs/studio.png)

[![Live](https://img.shields.io/badge/Live_app-GitHub_Pages-39ff6a?style=flat-square&labelColor=070b08)](https://bigo47025.github.io/ascii-art-studio/)
[![No server](https://img.shields.io/badge/Runs-in_your_browser-ffb000?style=flat-square&labelColor=070b08)](#privacy)
[![License](https://img.shields.io/badge/License-MIT-lightgrey?style=flat-square&labelColor=070b08)](LICENSE)

</div>

# ASCII Art Studio

Turn a photo or your webcam into ASCII and emoji art. Pick a character set, set the width, tune the tones, then copy the text or download it as a `.txt` or PNG.

**[Open the live app](https://bigo47025.github.io/ascii-art-studio/)**

## What you can do

- Use a **photo** (upload or drag in), a **sample**, or your **webcam** with live updates and a freeze-frame button
- Choose from **nine character sets**:
  - Classic ASCII, Detailed (70 levels), Minimal, Shade blocks, Binary
  - Emoji moon phases (by brightness)
  - Emoji color squares and Emoji hearts (by nearest color)
  - Custom: type your own characters from empty to dense
- Set the width from **20 to 200 characters**. Rows are worked out so the picture keeps its shape, and emoji sets use square cells
- Adjust brightness and contrast, or invert
- Choose a theme: green terminal, amber terminal, white on black, or black on white
- Turn on **color mode** to tint each character from the photo
- **Copy** the text, **download .txt**, or **download PNG**

## Examples

All examples are original drawings made for this project, run through the app.

| Classic ASCII, green terminal | Detailed ASCII with color |
| :---: | :---: |
| <img src="docs/alien-classic.png" width="320" alt="Cowboy alien as green ASCII art"> | <img src="docs/planet-color.png" width="320" alt="Ringed planet as colored ASCII art"> |

| Shade blocks, amber | Emoji color squares |
| :---: | :---: |
| <img src="docs/mesa-blocks-amber.png" width="320" alt="Desert sunset in amber shade blocks"> | <img src="docs/mesa-emoji-squares.png" width="320" alt="Desert sunset as emoji color squares"> |

| Emoji moon phases | Emoji hearts |
| :---: | :---: |
| <img src="docs/alien-moon.png" width="260" alt="Cowboy alien made of moon phase emoji"> | <img src="docs/planet-hearts.png" width="260" alt="Ringed planet made of heart emoji"> |

## How it works

1. The photo or webcam frame is shrunk to one pixel per character.
2. Brightness and contrast are applied to each color channel.
3. **Brightness sets** map each pixel's brightness to a character: dense characters for bright pixels on dark themes, and the reverse on the white-paper theme.
4. **Color sets** (squares, hearts) pick the emoji whose color is closest to the pixel.
5. The text is shown in a monospace block that scales to fit your screen. PNG export draws the same text onto a canvas.

The conversion is in [`ascii.js`](ascii.js) with no page code in it, so it also runs in Node. The page is in `app.js`.

```js
// ascii.js: one pixel becomes one character
var t = lum(r, g, b);                       // brightness from 0 to 1
line += chars[Math.min(chars.length - 1, Math.floor(t * chars.length))];
```

## Privacy

Photos and webcam frames are processed on your device and are never uploaded. There is no server. The webcam only starts when you press **Start webcam** and your browser grants permission, and **Stop webcam** turns it off.

## Run it yourself

```bash
git clone https://github.com/Bigo47025/ascii-art-studio
cd ascii-art-studio
python3 -m http.server 8000     # then open http://localhost:8000
```

The webcam needs `localhost` or `https`, which GitHub Pages provides.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The page |
| `app.js` | Photo and webcam input, display, copy, downloads |
| `ascii.js` | Character sets and the conversion |
| `styles.css` | The terminal look and themes |
| `samples/` | Original sample drawings and the script that makes them |
| `docs/` | Screenshots used here |

## License

MIT. See [LICENSE](LICENSE).
