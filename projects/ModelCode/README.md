<p align="center">
  <a href="../../README.md"><b>Weight Intelligence</b></a> &nbsp;›&nbsp;
  🔵 <a href="../WeightCode">WeightCode</a> &nbsp;·&nbsp;
  🟣 <b>ModelCode</b> &nbsp;·&nbsp;
  🟢 <a href="../BioCode">BioCode</a>
</p>

# 🟣 ModelCode

**Installing New Computation into Pretrained Language Models via Model Programming**

📄 Paper: coming soon &nbsp;·&nbsp; 💻 Code: the `ModelCode` branch opens with the paper &nbsp;·&nbsp; [🌐 Preview on the project page](https://boom5426.github.io/Weight-Intelligence/#modelcode)

Rewriting weights redirects what a network already computes. It cannot add, for example, a state that updates at every
step of a sequence. A *model program* specifies new operations, where they attach, and how every parameter is computed:
`(G, θ) → (G′, θ′)`. The host model stays frozen, and unloading the program restores it.

## Main results

**State tracking.** Eight states, four operations that do not commute. Share of exact contrastive pairs solved (%):

| | Qwen3.5-9B | Qwen3-14B | Qwen3.5-27B | Olmo-3-7B |
|:--|:-:|:-:|:-:|:-:|
| Unmodified model | 0.0 | 0.0 | 0.6 | 0.0 |
| Rule and examples in the prompt | 0.0 | 0.0 | 0.0 | 0.0 |
| LoRA on the teaching examples | 0.2 | 0.8 | 1.4 | 0.2 |
| Rewriting output rows (weights only) | 0.7 | 0.3 | 0.4 | 0.3 |
| **Written module, revised** | **100** | **75.0** | **100** | **100** |

Mean over two rules and four independent starts. On the 14B model, six of eight starts solved every pair and two stayed
at the bare score.

**Repairing an agent.** On 345 held-out retail dialogues, a module written from the failures of a Qwen3.5-9B agent
repaired 64 and broke none. Fitting the same module with AdamW repaired 89 and broke 11.

<p align="center">
  <img src="agent-repair.png" width="860" alt="Working dialogues broken and failures repaired, out of 345. Editor module 1: 0 broken, 64 repaired. Editor module 2: 6 and 95. Editor output-row edit: 0 and 56. Strong prompt: 1 and 20. AdamW fit of module 1: 11 and 89. AdamW fit of module 2: 56 and 88. LoRA: 135 and 23.">
</p>

## Where it sits

[WeightCode](../WeightCode) is the special case with no new operations. [BioCode](../BioCode) takes the approach to
scientific models.
