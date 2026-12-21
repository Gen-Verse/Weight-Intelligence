# Weight Intelligence

Project page: https://boom5426.github.io/Weight-Intelligence/

A language model writes an executable program that changes a trained network's weights,
and when needed its computation, directly, with no gradient steps.

| Part | What the program writes | Paper | Code |
|---|---|---|---|
| **WeightCode** | weights (weight-space programming) | [arXiv 2611.25476](https://arxiv.org/abs/2611.25476) | [Gen-Verse/WeightCode](https://github.com/Gen-Verse/WeightCode) |
| **ModelCode** | new computation (model programming) | coming soon | coming soon |
| **BioCode** | scientific foundation models | in progress | in progress |

## The page

A static site with no build step: `index.html`, `assets/css/site.css`, `assets/js/site.js`
(language toggle, reveals, charts) and `assets/js/anim.js` (canvas animations).
It loads no external fonts, scripts or trackers.

Preview locally:

```bash
python -m http.server 8000
# open http://localhost:8000/            English: ?lang=en   Chinese: ?lang=zh
# ?still renders every animation in its final frame
```

GitHub Pages serves the `main` branch from the repository root.

## Citation

```bibtex
@misc{li2026weightcode,
  title         = {WeightCode: Installing New Capabilities into Neural Networks
                   via Weight-Space Programming},
  author        = {Bo Li and Taoyong Cui and Bob Zhang and Mengran Li and
                   Chengyang Zhang and Yang Zhang and Pheng Ann Heng and
                   Wanli Ouyang and Pengfei Li and Luxia Zhang and
                   Zhenfei Yin and Yingcheng Wu and Ling Yang},
  year          = {2026},
  eprint        = {2611.25476},
  archivePrefix = {arXiv},
  primaryClass  = {cs.LG},
  url           = {https://arxiv.org/abs/2611.25476}
}
```
