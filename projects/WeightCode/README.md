<p align="center">
  <a href="../../README.md"><b>Weight Intelligence</b></a> &nbsp;›&nbsp;
  🔵 <b>WeightCode</b> &nbsp;·&nbsp;
  🟣 <a href="../ModelCode">ModelCode</a> &nbsp;·&nbsp;
  🟢 <a href="../BioCode">BioCode</a>
</p>

# 🔵 WeightCode

**Installing New Capabilities into Neural Networks via Weight-Space Programming**

[📄 Paper](https://arxiv.org/abs/2611.25476) &nbsp;·&nbsp; [💻 Code: `WeightCode` branch](https://github.com/Gen-Verse/Weight-Intelligence/tree/WeightCode) &nbsp;·&nbsp; [🌐 Interactive page](https://gen-verse.github.io/Weight-Intelligence/weightcode/) &nbsp;·&nbsp; [🤗 Data](https://huggingface.co/datasets/Boom5426/WeightCode)

A frozen language model reads a trained network and a piece of task knowledge, and writes a *weight program* `p`.
Running it computes the new weights, `W′ = p(W, I)`. The architecture does not change, and the updated network runs
without the language model.

<p align="center">
  <img src="../../assets/fig1.png" width="920" alt="Figure 1 of the paper: a frozen LLM writes a weight program from a trained network and task knowledge; a rule, 8 demonstrations or 64 + 64 labeled images become new capabilities; the program reruns on other networks; new programs build on edited networks.">
</p>

## Main results

| Given to the LLM | Before | After the program | Trained on the same knowledge |
|:--|:-:|:-:|:-:|
| A grammar rule (SCAN) | 0% | **99.8%** | 99.6%, changing 152,718 weights instead of 257 |
| 8 demonstrations (BabyAI) | 0% | **98.4%** | at most 1.1% |
| 64 + 64 labelled images (ImageNet, two programs) | | **+10.47 / +17.62 pt** | +8.67 pt, the best of 8 fine-tuning methods |

Held-out test sets. The ImageNet row is net gain: the accuracy change under noise plus the change on clean images.

- ♻️ **Reuse.** Rerun on five independently trained networks, a program keeps 83–110% of its gain. Copying the weight
  edit instead gives −0.10 pt.
- 🧱 **Succession.** A second program adds +5.2 to +14.5 pt of contrast robustness, and the first capability moves by at
  most 0.23 pt.

## Run it

```bash
git clone -b WeightCode https://github.com/Gen-Verse/Weight-Intelligence.git WeightCode && cd WeightCode
uv sync --locked
uv run weightcode reproduce scan
```

## Where it sits

WeightCode is the case with no new operations. [ModelCode](../ModelCode) lets the program add computation as well, and
[BioCode](../BioCode) takes the approach to scientific models.
