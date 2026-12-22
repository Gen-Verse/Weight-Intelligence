<h1 align="center"><img src="site/assets/img/favicon.svg" width="40" align="absmiddle" alt=""> Weight Intelligence</h1>

<h3 align="center">Neural network capabilities can be <em>written</em>, not only trained.</h3>

<p align="center">
  <a href="https://boom5426.github.io/Weight-Intelligence/"><img src="https://img.shields.io/badge/Project_page-Live_demo-3C5488?style=for-the-badge&amp;logo=githubpages&amp;logoColor=white" alt="Project page"></a>
  <a href="https://arxiv.org/abs/2611.25476"><img src="https://img.shields.io/badge/arXiv-2611.25476-B31B1B?style=for-the-badge&amp;logo=arxiv&amp;logoColor=white" alt="WeightCode on arXiv"></a>
  <a href="https://huggingface.co/datasets/Boom5426/WeightCode"><img src="https://img.shields.io/badge/Data-Hugging_Face-FFD21E?style=for-the-badge&amp;logo=huggingface&amp;logoColor=black" alt="Data on Hugging Face"></a>
  <a href="https://github.com/Gen-Verse/Weight-Intelligence"><img src="https://img.shields.io/github/stars/Gen-Verse/Weight-Intelligence?style=for-the-badge&amp;logo=github&amp;label=Stars&amp;color=181717" alt="GitHub stars"></a>
</p>

<p align="center">
  <a href="README.md"><img src="https://img.shields.io/badge/Language-English-1F6FB2?style=flat-square" alt="Language: English"></a>
  <a href="README.zh-CN.md"><img src="https://img.shields.io/badge/%E8%AF%AD%E8%A8%80-%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-1BA39C?style=flat-square" alt="Chinese version"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-258D88?style=flat-square" alt="MIT license"></a>
</p>

<p align="center">
  <a href="#projects">🧩&nbsp;Projects</a> ·
  <a href="#results">📊&nbsp;Results</a> ·
  <a href="#try-it">⚡&nbsp;Try&nbsp;it</a> ·
  <a href="#branches">🌿&nbsp;Branches</a> ·
  <a href="#citation">📝&nbsp;Citation</a>
</p>

<p align="center">
  <picture>
    <source media="(max-width: 600px)" srcset="site/assets/img/map-phone.svg">
    <source media="(prefers-color-scheme: dark)" srcset="site/assets/img/map-dark.svg">
    <img src="site/assets/img/map-light.svg" width="1000" alt="An LLM writes a program p, and running p writes a new capability into a trained network with no gradient steps. WeightCode rewrites existing weights: 0% to 99.8% exact match with 257 of 803,975 weights. ModelCode adds new computation: at most 0.6% to 100% of pairs solved on 3 of 4 LLMs. BioCode writes into scientific models: AUROC 0.70 to 0.84.">
  </picture>
</p>

> [!IMPORTANT]
> **Looking for the WeightCode code?** This repository used to be `Gen-Verse/WeightCode`. The code now lives on the
> **[`WeightCode` branch](https://github.com/Gen-Verse/Weight-Intelligence/tree/WeightCode)**, with its full history:
>
> ```bash
> git clone -b WeightCode https://github.com/Gen-Verse/Weight-Intelligence.git WeightCode
> ```

Once a model is trained, teaching it one more thing usually means training it again: collect data, run gradient steps,
and risk breaking what already worked. Here a language model reads the network and what it should learn, then writes a
**program** that puts the new capability into the network.

<p align="center">
  <img src="site/assets/img/hero-demo.gif" width="540" alt="Animation: an LLM reads the task knowledge and writes a program p; p writes the new capability into a trained network with no gradient steps. Shown for WeightCode, ModelCode and BioCode.">
</p>

- ✍️ **Written by a program.** An LLM writes it once; running it takes no gradient steps.
- 🛡️ **Existing behaviour is checked.** What the network already does is measured before an edit is kept.
- ♻️ **The program is kept.** You can read it, and run it again on another network.

<a id="projects"></a>

## 🧩 Three projects, one idea

| | Project | What the program writes | Paper | Code |
|:-:|:--|:--|:--|:--|
| 🔵 | **[WeightCode](projects/WeightCode)** | New values for weights the network already has | [arXiv 2611.25476](https://arxiv.org/abs/2611.25476) | [`WeightCode` branch](https://github.com/Gen-Verse/Weight-Intelligence/tree/WeightCode) |
| 🟣 | **[ModelCode](projects/ModelCode)** | New operations, where they attach, and their parameters | coming soon | opens with the paper |
| 🟢 | **[BioCode](projects/BioCode)** | The same, inside scientific foundation models | in progress | in progress |

**How they connect.** WeightCode is the case with no new operations: the architecture stays fixed and only weights
change. ModelCode removes that limit and lets the program add computation. BioCode takes the approach to scientific
models, starting with pathology.

<a id="results"></a>

## 📊 Results

| | Headline | What happened |
|:--|:-:|:--|
| 🔵&nbsp;**WeightCode** | **0% → 99.8%**<br><sub>exact match</sub> | A Transformer that had seen a verb only on its own learns to use it inside commands, from a grammar rule. The program writes 257 weights. |
| 🟣&nbsp;**ModelCode** | **100%** vs **≤&nbsp;1.4%**<br><sub>test pairs solved</sub> | A written module makes 3 of 4 LLMs solve every test pair of a state-tracking task. Prompting, LoRA and weight rewrites stay at or below 1.4%. |
| 🟢&nbsp;**BioCode**<br><sub>in progress</sub> | **0.70 → 0.84**<br><sub>AUROC</sub> | A pathology foundation model finds dividing cells better in a tumour type its detector was never trained on. |

More results, with the comparisons and the conditions, are on the [project page](https://boom5426.github.io/Weight-Intelligence/).

<a id="try-it"></a>

## ⚡ Try it

Reproduce the WeightCode grammar-rule result in about two minutes. It needs **Linux x86-64** and
[uv](https://docs.astral.sh/uv/), with no GPU and no API key.

```bash
git clone -b WeightCode https://github.com/Gen-Verse/Weight-Intelligence.git WeightCode && cd WeightCode
uv sync --locked
uv run weightcode reproduce scan
```

It reruns the published program, rebuilds the edited network, and reads both networks on the held-out test commands.
The [WeightCode README](https://github.com/Gen-Verse/Weight-Intelligence/tree/WeightCode#try-it) shows the expected output and an ImageNet example.

🧩 **Use it from a coding agent.** The [`weightcode` skill](skills/weightcode/SKILL.md) lets Claude Code or Codex write,
check and reuse weight programs on your own model. [Set it up](https://github.com/Gen-Verse/Weight-Intelligence/tree/WeightCode#agent-skill).

<a id="branches"></a>

## 🌿 Branches

Each project lives on its own branch, with its own README, tests and history.

| Branch | What is in it | Status |
|:--|:--|:--|
| [`main`](https://github.com/Gen-Verse/Weight-Intelligence) | This overview, the [project pages](projects) and the [website](site) | you are here |
| [`WeightCode`](https://github.com/Gen-Verse/Weight-Intelligence/tree/WeightCode) | The engine, the agent skill, experiment scripts and tests | available |
| `ModelCode` | The editor, the written modules and the evaluations | opens with the paper |

<details>
<summary><b>I already have a clone of Gen-Verse/WeightCode</b></summary>

<br>

Old links and remotes redirect here. To keep working on the code, switch your clone to the branch:

```bash
git remote set-url origin https://github.com/Gen-Verse/Weight-Intelligence.git
git fetch origin
git switch WeightCode
```

</details>

<a id="citation"></a>

## 📝 Citation

```bibtex
@misc{li2026weightcode,
  title         = {WeightCode: Installing New Capabilities into Neural Networks via Weight-Space Programming},
  author        = {Bo Li and Taoyong Cui and Bob Zhang and Mengran Li and Chengyang Zhang and Yang Zhang and Pheng Ann Heng and Wanli Ouyang and Pengfei Li and Luxia Zhang and Zhenfei Yin and Yingcheng Wu and Ling Yang},
  year          = {2026},
  eprint        = {2611.25476},
  archivePrefix = {arXiv},
  primaryClass  = {cs.LG},
  url           = {https://arxiv.org/abs/2611.25476}
}
```

## 📜 License

The code is released under the [MIT License](LICENSE). The website in [`site/`](site) has [its own license](site/LICENSE).
Papers, datasets and third-party material keep their own terms.
