<div align="center">

<a href="https://bigo47025.github.io/ascii-art-studio/"><img src="docs/hero.png" alt="ASCII Art Studio screenshot" width="100%"></a>

# ASCII Art Studio

**Photo or webcam in, text art out, with character sets, width and color palettes.**

<a href="https://bigo47025.github.io/ascii-art-studio/"><img alt="Live demo" src="https://img.shields.io/badge/Live_demo-open-22c55e?style=for-the-badge&logo=githubpages&logoColor=white"></a>
<img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black">
<img alt="Canvas" src="https://img.shields.io/badge/Canvas-E34F26?style=for-the-badge&logo=html5&logoColor=white">
<img alt="Webcam API" src="https://img.shields.io/badge/Webcam_API-8A2BE2?style=for-the-badge">
<a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/License-MIT-3fb950?style=for-the-badge"></a>

### [Open the live app →](https://bigo47025.github.io/ascii-art-studio/)

</div>

Turn a photo or your webcam into ASCII and emoji art. Pick a character set, set the width, tune the tones, then copy the text or download it as a `.txt` or PNG.

## Features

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

## Screenshots

All examples are original drawings made for this project, run through the app.

| Classic ASCII, green terminal | Detailed ASCII with color |
| :---: | :---: |
| <img src="docs/screenshots/alien-classic.png" width="320" alt="Cowboy alien as green ASCII art"> | <img src="docs/screenshots/planet-color.png" width="320" alt="Ringed planet as colored ASCII art"> |

| Shade blocks, amber | Emoji color squares |
| :---: | :---: |
| <img src="docs/screenshots/mesa-blocks-amber.png" width="320" alt="Desert sunset in amber shade blocks"> | <img src="docs/screenshots/mesa-emoji-squares.png" width="320" alt="Desert sunset as emoji color squares"> |

| Emoji moon phases | Emoji hearts |
| :---: | :---: |
| <img src="docs/screenshots/alien-moon.png" width="260" alt="Cowboy alien made of moon phase emoji"> | <img src="docs/screenshots/planet-hearts.png" width="260" alt="Ringed planet made of heart emoji"> |

## How it works

1. The photo or webcam frame is shrunk to one pixel per character.
2. Brightness and contrast are applied to each color channel.
3. **Brightness sets** map each pixel's brightness to a character: dense characters for bright pixels on dark themes, and the reverse on the white-paper theme.
4. **Color sets** (squares, hearts) pick the emoji whose color is closest to the pixel.
5. The text is shown in a monospace block that scales to fit your screen. PNG export draws the same text onto a canvas.

The conversion is in [`assets/js/ascii.js`](assets/js/ascii.js) with no page code in it, so it also runs in Node. The page is in `assets/js/app.js`.

```js
// assets/js/ascii.js: one pixel becomes one character
var t = lum(r, g, b);                       // brightness from 0 to 1
line += chars[Math.min(chars.length - 1, Math.floor(t * chars.length))];
```

## Privacy

Photos and webcam frames are processed on your device and are never uploaded. There is no server. The webcam only starts when you press **Start webcam** and your browser grants permission, and **Stop webcam** turns it off.

## Tech

- JavaScript
- HTML5 Canvas
- getUserMedia
- No build step, no framework, no server: static files on GitHub Pages

## Run locally

```sh
git clone https://github.com/Bigo47025/ascii-art-studio.git
cd ascii-art-studio
```

```bash
python3 -m http.server 8000     # then open http://localhost:8000
```

The webcam needs `localhost` or `https`, which GitHub Pages provides.

## Project structure

```text
ascii-art-studio/
├── assets/
│   ├── css/  # styles
│   │   └── styles.css  # The terminal look and themes
│   ├── img/  # icons and images
│   │   └── icon.svg
│   └── js/  # app code
│       ├── app.js  # Photo and webcam input, display, copy, downloads
│       └── ascii.js  # Character sets and the conversion
├── docs/  # Screenshots used here
│   ├── screenshots/  # screenshots used in this README
│   │   ├── alien-classic.png
│   │   ├── alien-moon.png
│   │   ├── mesa-blocks-amber.png
│   │   ├── mesa-emoji-squares.png
│   │   ├── planet-color.png
│   │   ├── planet-hearts.png
│   │   └── studio.png
│   ├── hero.png  # README hero image
│   └── social-preview.png  # 1280×640 link preview image
├── samples/  # Original sample drawings and the script that makes them
│   ├── make_samples.py
│   ├── sample_alien.png
│   ├── sample_mesa.png
│   └── sample_planet.png
├── index.html  # The page
├── LICENSE  # MIT
└── README.md
```

## License

Released under the [MIT License](LICENSE).

MIT. See [LICENSE](LICENSE).
