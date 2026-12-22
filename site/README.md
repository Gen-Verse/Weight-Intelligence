# Website

The source of the [Weight Intelligence project page](https://gen-verse.github.io/Weight-Intelligence/). Static files, no build step, no external fonts, scripts or
trackers.

```bash
python -m http.server 8000 --directory site
# open http://localhost:8000/        ?still shows every animation in its final frame
```

[`pages.yml`](../.github/workflows/pages.yml) publishes this folder together with each project's own page, which stays
on that project's branch:

| Address | Source |
|:--|:--|
| [`/`](https://gen-verse.github.io/Weight-Intelligence/) | `site/` on `main` |
| [`/weightcode/`](https://gen-verse.github.io/Weight-Intelligence/weightcode/) | [`homepage/` on `WeightCode`](https://github.com/Gen-Verse/Weight-Intelligence/tree/WeightCode/homepage) |
