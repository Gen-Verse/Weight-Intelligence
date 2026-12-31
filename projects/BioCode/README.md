<p align="center">
  <a href="../../README.md"><b>Weight Intelligence</b></a> &nbsp;›&nbsp;
  🔵 <a href="../WeightCode">WeightCode</a> &nbsp;·&nbsp;
  🟣 <a href="../ModelCode">ModelCode</a> &nbsp;·&nbsp;
  🟢 <b>BioCode</b>
</p>

# 🟢 BioCode

**Model programming for biological foundation models** &nbsp;·&nbsp; work in progress

[🌐 Preview on the project page](https://gen-verse.github.io/Weight-Intelligence/#biocode)

LLM-written programs change scientific foundation models across three biological scales, without gradient steps or a
task-loss fit. Each scale has a positive result under its own metric and evaluation protocol.

## Results across three scales

| Scale | Model and benchmark | Representative result |
|:--|:--|:--|
| Protein | ESM2-650M · ProteinGym v1.3, 19 viral test proteins in 17 clusters | Mean Spearman **0.2814 → 0.3310**, gain **+0.0495**, lower bound of record **+0.0176** |
| Single cell | scGPT · Replogle K562, 520 unseen perturbation genes | About **+0.10 Pearson Δ** over the base; **+0.022** over B4 re-centring, 95% interval **[+0.011, +0.033]** |
| Tissue | Virchow2 · MIDOG++ lymphoma, 12 test images | AUROC **0.6965 → 0.8438**, gain **+0.1473**, 95% interval **[+0.0908, +0.1972]** |

**Protein scope.** The positive result is a pre-registered viral subset. An improvement across all 97 test proteins was
not established. The subset result does not establish an advantage over strong simple baselines or preserved old capabilities.

**Single-cell scope.** The program calibrates the output level through the model's embeddings and later layers; it did
not improve discrimination between perturbations. One construction seed was evaluated.

## A closer look at tissue pathology

We asked a language model to program Virchow2, a 631M-parameter ViT, so that it finds dividing cells in a tumour type
its detector was never trained on. The program builds its write from model statistics and labelled training images
of the new tumour type; the model's later blocks carry that write to its own output.

<p align="center">
  <img src="result.png" width="900" alt="AUROC rises from 0.70 to 0.84, a change of +0.147 with a 95% interval of +0.091 to +0.197. Three LLM sessions gained +0.069, +0.080 and +0.147. Against a logistic probe fitted on the same images: +0.020, on par. On a tumour type it already handled, with the gate off: +0.018. The tissue tile is an illustration.">
</p>

Held-out test of 12 lymphoma images (1,710 patches, MIDOG++), read once after the program was frozen. Three independent
LLM sessions all improved the model. The result is on par with a logistic probe fitted on the same images.

These results establish feasibility across scales, not a general advantage over strong baselines. Retention depends
on scope: protein and cell edits caused substantial damage when applied outside their intended scope without gating.

## Where it sits

BioCode applies the ideas of [WeightCode](../WeightCode) and [ModelCode](../ModelCode) to scientific models.
