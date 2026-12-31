<h1 align="center"><img src="site/assets/img/favicon.svg" width="40" align="absmiddle" alt=""> Weight Intelligence</h1>

<h3 align="center">神经网络的能力，可以写进去，而不只是训练出来。</h3>

<p align="center">
  <a href="https://gen-verse.github.io/Weight-Intelligence/"><img src="https://img.shields.io/badge/%E9%A1%B9%E7%9B%AE%E4%B8%BB%E9%A1%B5-%E5%9C%A8%E7%BA%BF%E6%BC%94%E7%A4%BA-3C5488?style=for-the-badge&amp;logo=githubpages&amp;logoColor=white" alt="项目主页"></a>
  <a href="https://arxiv.org/abs/2611.25476"><img src="https://img.shields.io/badge/arXiv-2611.25476-B31B1B?style=for-the-badge&amp;logo=arxiv&amp;logoColor=white" alt="WeightCode 论文"></a>
  <a href="https://huggingface.co/datasets/Boom5426/WeightCode"><img src="https://img.shields.io/badge/%E6%95%B0%E6%8D%AE-Hugging_Face-FFD21E?style=for-the-badge&amp;logo=huggingface&amp;logoColor=black" alt="Hugging Face 数据集"></a>
  <a href="https://github.com/Gen-Verse/Weight-Intelligence"><img src="https://img.shields.io/github/stars/Gen-Verse/Weight-Intelligence?style=for-the-badge&amp;logo=github&amp;label=Stars&amp;color=181717" alt="GitHub star 数"></a>
</p>

<p align="center">
  <a href="README.md"><img src="https://img.shields.io/badge/Language-English-1F6FB2?style=flat-square" alt="English version"></a>
  <a href="README.zh-CN.md"><img src="https://img.shields.io/badge/%E8%AF%AD%E8%A8%80-%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-1BA39C?style=flat-square" alt="语言：简体中文"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-258D88?style=flat-square" alt="MIT 许可证"></a>
</p>

<p align="center">
  <a href="#projects">🧩&nbsp;三个项目</a> ·
  <a href="#results">📊&nbsp;结果</a> ·
  <a href="#try-it">⚡&nbsp;立即试用</a> ·
  <a href="#branches">🌿&nbsp;分支</a> ·
  <a href="#citation">📝&nbsp;引用</a>
</p>

<p align="center">
  <picture>
    <source media="(max-width: 600px)" srcset="site/assets/img/map-phone.svg">
    <source media="(prefers-color-scheme: dark)" srcset="site/assets/img/map-dark.svg">
    <img src="site/assets/img/map-light.svg" width="1000" alt="语言模型写出程序 p，运行 p 就把新能力写进训练好的网络，不做梯度更新。WeightCode 改写已有权重：803,975 个权重里写 257 个，完全匹配率从 0% 到 99.8%。ModelCode 增加新的计算：4 个 LLM 中的 3 个从不超过 0.6% 到 100%。BioCode 写进科学模型：AUROC 从 0.70 到 0.84。">
  </picture>
</p>

> [!IMPORTANT]
> **在找 WeightCode 的代码？** 本仓库原名 `Gen-Verse/WeightCode`。代码现在位于
> **[`WeightCode` 分支](https://github.com/Gen-Verse/Weight-Intelligence/tree/WeightCode)**，提交历史完整保留：
>
> ```bash
> git clone -b WeightCode https://github.com/Gen-Verse/Weight-Intelligence.git WeightCode
> ```

模型训练好之后，想再教它一件新事，通常只能再训一遍：攒数据、跑梯度，还可能把原来会的弄坏。
我们换一种做法：让语言模型读懂这个网络和要学的东西，写出一段**程序**，把新能力写进网络。

<p align="center">
  <img src="site/assets/img/hero-demo.gif" width="540" alt="动画：语言模型读懂任务，写出程序 p；p 把新能力写进训练好的网络，不做梯度更新。依次展示 WeightCode、ModelCode 和 BioCode。">
</p>

- ✍️ **由程序写入。** 语言模型只写一次，运行程序时不做梯度更新。
- 🛡️ **原有能力要过检查。** 保留一次修改之前，先测量网络原来会的有没有受影响。
- ♻️ **程序会留下来。** 可以阅读，也可以在另一个网络上再跑一次。

<a id="projects"></a>

## 🧩 三个项目，同一个想法

| | 项目 | 程序写什么 | 论文 | 代码 |
|:-:|:--|:--|:--|:--|
| 🔵 | **[WeightCode](projects/WeightCode)** | 给网络已有的权重写入新的数值 | [arXiv 2611.25476](https://arxiv.org/abs/2611.25476) | [`WeightCode` 分支](https://github.com/Gen-Verse/Weight-Intelligence/tree/WeightCode) |
| 🟣 | **[ModelCode](projects/ModelCode)** | 新的运算、接入位置和对应参数 | 即将公开 | 随论文公开 |
| 🟢 | **[BioCode](projects/BioCode)** | 同样的做法，写进科学基础模型 | 进行中 | 进行中 |

**三者的关系。** WeightCode 是不增加新运算的情形：结构不变，只改权重。ModelCode 去掉这个限制，允许程序增加新的计算。
BioCode 把这套做法用到蛋白质、单细胞和组织三个尺度的科学模型上。

<a id="results"></a>

## 📊 结果

| | 关键数字 | 发生了什么 |
|:--|:-:|:--|
| 🔵&nbsp;**WeightCode** | **0% → 99.8%**<br><sub>完全匹配</sub> | 一个只单独见过某个动词的 Transformer，靠一条语法规则学会在组合命令里使用它。程序只写了 257 个权重。 |
| 🟣&nbsp;**ModelCode** | **100%** 对比 **≤&nbsp;1.4%**<br><sub>答对的测试对</sub> | 写入的模块让 4 个 LLM 中的 3 个答对了状态追踪任务的全部测试对；提示词、LoRA 和改权重都不超过 1.4%。 |
| 🟢&nbsp;**BioCode**<br><sub>进行中</sub> | **三个生物尺度** | 在蛋白质适应度预测、单细胞输出校准和组织有丝分裂检测中，各自按对应评测协议得到正向结果。 |

**ModelCode 的阅读理解与逻辑推理结果。** 冻结的 Qwen3.5-9B，原模型 → GPT-6.3 Astra 修订后的模块；分数单位为 %：

| 基准 | 主要指标 | 对照 / 辅助指标 |
|:--|:--|:--|
| SQuAD 2.0（11,873 道开发集题） | F1 **77.11 → 85.50** | 完全匹配 **70.98 → 81.14**（多识别 1,356 道无答案题，有答案题完全匹配少 149 个） |
| ProofWriter（600 道题，121 组对照） | 单题准确率 **49.67 → 71.33** | 两题全对率 **23.97 → 47.11**（29 → 57 组；仅看否定词的规则为 0 组） |

SQuAD 2.0 使用固定提示词、贪心生成与官方评分器，按完整开发集 F1 选优并报告对应完全匹配率。
ProofWriter 参考评测结果修订，列出各设置下的最高测试分。

**BioCode 的三个尺度。** 每个领域展示一个代表结果：

| 尺度 | 模型与基准 | 结果 |
|:--|:--|:--|
| 蛋白质 | ESM2-650M · ProteinGym v1.3，19 个病毒测试蛋白 | 平均 Spearman **0.2814 → 0.3310**，提升 **+0.0495** |
| 单细胞 | scGPT · Replogle K562，520 个未见扰动基因 | 相对原模型约 **+0.10 Pearson Δ**；相对 B4 重中心化基线 **+0.022**，95% 区间 **[+0.011, +0.033]** |
| 组织 | Virchow2 · MIDOG++ 淋巴瘤，12 张测试图像 | AUROC **0.6965 → 0.8438**，提升 **+0.1473**，95% 区间 **[+0.0908, +0.1972]** |

蛋白质的提升限于预先声明的病毒蛋白子集，尚未证明在全部 97 个测试蛋白上有提升。单细胞结果改善的是输出校准，
没有改善扰动之间的区分能力，且只评估了一个构造种子。组织结果与使用相同训练图像拟合的逻辑回归探针相当。
这些结果证明了跨尺度的可行性，尚未证明普遍优于强基线，也未证明在编辑的适用范围之外能保留原有能力。

更多结果、对比和实验条件见[项目主页](https://gen-verse.github.io/Weight-Intelligence/)。

<a id="try-it"></a>

## ⚡ 立即试用

大约两分钟复现 WeightCode 的语法规则结果。需要 **Linux x86-64** 和 [uv](https://docs.astral.sh/uv/)，不需要 GPU 和 API key。

```bash
git clone -b WeightCode https://github.com/Gen-Verse/Weight-Intelligence.git WeightCode && cd WeightCode
uv sync --locked
uv run weightcode reproduce scan
```

它会重新运行已发布的程序，重建修改后的网络，再在留出的测试命令上比较两个网络。
预期输出和 ImageNet 示例见 [WeightCode 的中文 README](https://github.com/Gen-Verse/Weight-Intelligence/blob/WeightCode/README.zh-CN.md#try-it)。

🧩 **在编程智能体里使用。** [`weightcode` 技能](skills/weightcode/SKILL.md)让 Claude Code 或 Codex 在你自己的模型上编写、检查和复用权重程序。
[安装方法](https://github.com/Gen-Verse/Weight-Intelligence/blob/WeightCode/README.zh-CN.md#agent-skill)。

<a id="branches"></a>

## 🌿 分支

每个项目一个分支，各有自己的 README、测试和提交历史。

| 分支 | 内容 | 状态 |
|:--|:--|:--|
| [`main`](https://github.com/Gen-Verse/Weight-Intelligence) | 总入口、[各项目简介](projects)和[网站](site) | 当前分支 |
| [`WeightCode`](https://github.com/Gen-Verse/Weight-Intelligence/tree/WeightCode) | 引擎、智能体技能、实验脚本和测试 | 已公开 |
| `ModelCode` | 编辑器、写入的模块和评测 | 随论文公开 |

<details>
<summary><b>我之前克隆过 Gen-Verse/WeightCode</b></summary>

<br>

旧链接和旧的远程地址会自动跳转到这里。想继续使用代码，把本地仓库切到新分支即可：

```bash
git remote set-url origin https://github.com/Gen-Verse/Weight-Intelligence.git
git fetch origin
git switch WeightCode
```

</details>

<a id="citation"></a>

## 📝 引用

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

## 📜 许可证

代码采用 [MIT 许可证](LICENSE)。[`site/`](site) 里的网站有[单独的许可证](site/LICENSE)。论文、数据集和第三方内容仍适用各自的条款。
