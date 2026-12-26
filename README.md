# Anju Priya Manam

My portfolio site: https://anjupriya12.github.io

A static site with no build step. Push to `main` to update it.

- `index.html`: the home page
- `brain-mri/`, `kubernetes-assistant/`: the two full project stories
- `style.css`: all styles
- `glass.js`: puts the glass effect on buttons, tabs, switches and panels
- `site.js`, `mri-data.js`: the interactive parts and the test scores behind them

To preview it, run `python3 -m http.server` in this folder and open http://localhost:8000.

## Credits

- Glass effects: the WebGL2 engine from [Tactile Glass UI](https://github.com/uixninja/tactile-glass-ui) by uixNinja, MIT licence (`vendor/`).
- MRI images (`img/`): adapted from the [Medical Segmentation Decathlon](http://medicaldecathlon.com/), Task01 BrainTumour (BraTS), licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). They were cropped, rotated and enlarged, and are shared under the same licence.
