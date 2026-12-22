<p align="center">
  <a href="../../README.md"><b>Weight Intelligence</b></a> &nbsp;›&nbsp;
  🔵 <a href="../WeightCode">WeightCode</a> &nbsp;·&nbsp;
  🟣 <a href="../ModelCode">ModelCode</a> &nbsp;·&nbsp;
  🟢 <b>BioCode</b>
</p>

# 🟢 BioCode

**Model programming for biological foundation models** &nbsp;·&nbsp; work in progress

[🌐 Preview on the project page](https://gen-verse.github.io/Weight-Intelligence/#biocode)

We asked a language model to program a pathology foundation model (Virchow2, a 631M-parameter ViT) so that it finds
dividing cells in a tumour type its detector was never trained on. The program takes no gradient steps. It builds its
write from measured statistics of the model and labelled training images of the new tumour type.

<p align="center">
  <img src="result.png" width="900" alt="AUROC rises from 0.70 to 0.84, a change of +0.147 with a 95% interval of +0.091 to +0.197. Three LLM sessions gained +0.069, +0.080 and +0.147. Against a logistic probe fitted on the same images: +0.020, on par. On a tumour type it already handled, with the gate off: +0.018. The tissue tile is an illustration.">
</p>

Held-out test of 12 lymphoma images (1,710 patches, MIDOG++), read once after the program was frozen. Three independent
LLM sessions all improved the model. The result is on par with a logistic probe fitted on the same images.

Protein language models and single-cell models are next.

## Where it sits

BioCode applies the ideas of [WeightCode](../WeightCode) and [ModelCode](../ModelCode) to scientific models.
