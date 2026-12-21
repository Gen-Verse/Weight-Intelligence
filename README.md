<div align="center">

# <img src="assets/img/favicon.svg" width="42" align="absmiddle" alt="Weight Intelligence logo"> Weight Intelligence

**Neural network capabilities can be *written*, not only trained.**<br>
**神经网络的能力，可以写进去，而不只是训练出来。**

[![Project Page](https://img.shields.io/badge/Project_Page-Weight_Intelligence-3C5488?style=for-the-badge&logo=githubpages&logoColor=white)](https://boom5426.github.io/Weight-Intelligence/)
[![arXiv](https://img.shields.io/badge/arXiv-2611.25476-B31B1B?style=for-the-badge&logo=arxiv&logoColor=white)](https://arxiv.org/abs/2611.25476)
[![Code](https://img.shields.io/badge/Code-Gen--Verse%2FWeightCode-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Gen-Verse/WeightCode)
[![Dataset](https://img.shields.io/badge/Dataset-WeightCode-FFD21E?style=for-the-badge&logo=huggingface&logoColor=black)](https://huggingface.co/datasets/Boom5426/WeightCode)
[![License](https://img.shields.io/badge/License-MITNC--1.0-7A5195?style=for-the-badge)](LICENSE)

**[🌐 Project page](https://boom5426.github.io/Weight-Intelligence/)** &nbsp;·&nbsp; **[English](#english)** &nbsp;·&nbsp; **[中文](#中文)**

<br>

<img src="assets/img/hero-demo.gif" width="520" alt="Animation: an LLM reads the task knowledge and writes a program p; p writes the new capability into a trained network with no gradient steps. Shown for WeightCode, ModelCode and BioCode.">

<sub>An LLM reads the task and writes a program <b>p</b>; <b>p</b> writes the new capability into the network, with no gradient steps.<br>
LLM 读懂任务，写出程序 <b>p</b>；<b>p</b> 把新能力写进网络，不做梯度更新。</sub>

</div>

<br>

## English

### 💡 The idea

> **Once a model is trained, teaching it one more thing usually means training it again:** collect data,
> run gradient steps, and risk breaking what already worked.

Here a language model reads the network and what it should learn, then writes a program that puts the
new capability straight into the network.

- ✍️ **Written, not trained.** No gradient steps.
- 🛡️ **Old abilities kept.** What the network already does is largely unchanged.
- ♻️ **The program stays.** It can be read, and rerun on other networks.

### 🧩 Three parts

| | Part | What the program writes | Paper | Code |
|:-:|---|---|---|---|
| 🔵 | **WeightCode** | weights (weight-space programming) | [arXiv 2611.25476](https://arxiv.org/abs/2611.25476) | [Gen-Verse/WeightCode](https://github.com/Gen-Verse/WeightCode) |
| 🟣 | **ModelCode** | new computation (model programming) | coming soon | coming soon |
| 🟢 | **BioCode** | into scientific foundation models | in progress | in progress |

### 📊 Results

| | Headline | What happened |
|---|:-:|---|
| 🔵 **WeightCode** | **0% → 99.8%**<br><sub>exact match</sub> | A Transformer learns to use a verb it had only seen alone, from a grammar rule. **257 weights written.** |
| 🟣 **ModelCode** | **100%** vs **≤ 1.4%**<br><sub>test pairs solved</sub> | A written module makes 3 of 4 LLMs solve every test pair of a state-tracking task. Prompting, LoRA and weight rewrites stay at or below 1.4%. |
| 🟢 **BioCode**<br><sub>in progress</sub> | **0.70 → 0.84**<br><sub>AUROC</sub> | A pathology foundation model gets better at finding dividing cells in a tumour type its detector was never trained on. **No gradient steps.** |

### 🖥️ The page

A static site with no build step: `index.html`, `assets/css/site.css`, `assets/js/site.js`
(language toggle, reveals, charts) and `assets/js/anim.js` (canvas animations).
It loads no external fonts, scripts or trackers.

```bash
python -m http.server 8000
# open http://localhost:8000/            English: ?lang=en   Chinese: ?lang=zh
# ?still renders every animation in its final frame
```

GitHub Pages serves the `main` branch from the repository root.

<br>

## 中文

### 💡 核心想法

> **模型训练好之后，想再教它一件新事，通常只能再训一遍：** 攒数据、跑梯度，还可能把原来会的弄坏。

我们换一种做法：让语言模型读懂这个网络和要学的东西，写一段程序，直接把新能力写进网络。

- ✍️ **写进去，而不是训练出来。** 全程不做梯度更新。
- 🛡️ **原有能力保留。** 网络原来会的基本不受影响。
- ♻️ **程序会留下来。** 可以阅读，换一个网络还能再跑。

### 🧩 三个部分

| | 部分 | 程序写什么 | 论文 | 代码 |
|:-:|---|---|---|---|
| 🔵 | **WeightCode** | 权重（权重空间编程） | [arXiv 2611.25476](https://arxiv.org/abs/2611.25476) | [Gen-Verse/WeightCode](https://github.com/Gen-Verse/WeightCode) |
| 🟣 | **ModelCode** | 新的计算（模型编程） | 即将公开 | 即将公开 |
| 🟢 | **BioCode** | 写进科学基础模型 | 进行中 | 进行中 |

### 📊 结果

| | 关键数字 | 发生了什么 |
|---|:-:|---|
| 🔵 **WeightCode** | **0% → 99.8%**<br><sub>完全匹配</sub> | 一个只单独见过某个动词的 Transformer，靠一条语法规则学会在组合命令里使用它。**只写了 257 个权重。** |
| 🟣 **ModelCode** | **100%** 对比 **≤ 1.4%**<br><sub>测试对答对比例</sub> | 写入的模块让 4 个 LLM 中的 3 个答对了状态追踪任务的全部测试对；prompt、LoRA 和改权重都不超过 1.4%。 |
| 🟢 **BioCode**<br><sub>进行中</sub> | **0.70 → 0.84**<br><sub>AUROC</sub> | 一个病理图像基础模型，在其检测头从未训练过的肿瘤类型上，找出正在分裂的细胞的能力明显提升。**不做一次梯度更新。** |

### 🖥️ 网页

静态网站，无需构建：`index.html`、`assets/css/site.css`、`assets/js/site.js`（语言切换、滚动显现、图表）
和 `assets/js/anim.js`（canvas 动画）。不加载任何外部字体、脚本或统计代码。

```bash
python -m http.server 8000
# 打开 http://localhost:8000/            英文：?lang=en   中文：?lang=zh
# 加 ?still 时，所有动画直接显示最后一帧
```

GitHub Pages 从 `main` 分支的仓库根目录发布。

<br>

## 📝 Citation · 引用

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

## 📜 License · 许可证

This repository's [MITNC-1.0 license](LICENSE) applies only to original material authored by Bo Li (GitHub: `Boom5426`) for which he holds the relevant copyright and authority to license it. Upstream and third-party code, papers, datasets, figures, images, community contributions, and coauthor-owned material are excluded and retain their applicable terms.

本仓库的 [MITNC-1.0 许可证](LICENSE)只适用于 Bo Li（GitHub：`Boom5426`）原创、且他拥有相应版权和授权权限的内容。上游和第三方的代码、论文、数据集、图表、图片、社区贡献，以及合作者拥有的内容不在此列，仍适用各自的条款。

<div align="center"><sub>🔵 WeightCode · 🟣 ModelCode · 🟢 BioCode</sub></div>
