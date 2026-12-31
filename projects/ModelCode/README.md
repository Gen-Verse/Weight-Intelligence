<p align="center">
  <a href="../../README.md"><b>Weight Intelligence</b></a> &nbsp;›&nbsp;
  🔵 <a href="../WeightCode">WeightCode</a> &nbsp;·&nbsp;
  🟣 <b>ModelCode</b> &nbsp;·&nbsp;
  🟢 <a href="../BioCode">BioCode</a>
</p>

# 🟣 ModelCode

**Installing New Computation into Pretrained Language Models via Model Programming**

📄 Paper: coming soon &nbsp;·&nbsp; 💻 Code: the `ModelCode` branch opens with the paper &nbsp;·&nbsp; [🌐 Preview on the project page](https://gen-verse.github.io/Weight-Intelligence/#modelcode)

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
at the bare score. On Qwen3.5-27B, extending sequences from 4–8 steps to 12–20 steps or reordering intermediate steps
keeps exact contrastive pairs at **100%**, while performance on **128 separate planning test problems** stays unchanged.
Shuffling parameters within each tensor returns all four models to their bare scores. In one program, all 32 state
transitions live in a single 8 × 32 table; replacing only that table solves four new rules at **100%** with no search.
Holding an installed gate open after the answer causes the model to keep emitting letters, dropping full-response exact
pairs from **109 to 0 of 256**.

**Reading comprehension and logical reasoning.** On the same frozen Qwen3.5-9B host, bare model → GPT-6.3 Astra's
revised module (scores in %):

| Benchmark | Primary metric | Secondary / contrastive metric | Evaluation set |
|:--|:--|:--|:--|
| SQuAD 2.0 | F1 **77.11 → 85.50** | Exact match **70.98 → 81.14** | 11,873 dev questions |
| ProofWriter | Accuracy **49.67 → 71.33** | Contrastive pairs **23.97 → 47.11** | 600 questions (121 pairs) |

SQuAD 2.0 selects by full-development F1 under a fixed prompt, greedy responses and the official evaluator, and reports
its corresponding exact match. ProofWriter was revised with evaluation feedback and reports the highest test score under
each setting.

On SQuAD 2.0, the revised module correctly abstained on 1,356 more unanswerable questions than the bare model, while
giving 149 fewer exact matches on answerable questions. On ProofWriter, each of the 121 contrastive pairs asks the same
question under altered premises with opposite answers: a negation-word heuristic answers 62.67% of single questions but
solves **0** pairs, whereas the revised module raises solved pairs from **29 to 57**.

**Repairing an agent.** On 345 held-out retail dialogues, the unedited Qwen3.5-9B agent succeeded on 209. A pre-selected
module written from its failures kept all 209 working dialogues and repaired 64, reaching **273** in total. Fitting the
same module with AdamW repaired 89 and broke 11; LoRA repaired 23 and broke 135, leaving **97**.

<p align="center">
  <img src="agent-repair.png" width="860" alt="Working dialogues broken and failures repaired, out of 345. Editor module 1: 0 broken, 64 repaired. Editor module 2: 6 and 95. Editor output-row edit: 0 and 56. Strong prompt: 1 and 20. AdamW fit of module 1: 11 and 89. AdamW fit of module 2: 56 and 88. LoRA: 135 and 23.">
</p>

## Where it sits

[WeightCode](../WeightCode) is the special case with no new operations. [BioCode](../BioCode) takes the approach to
scientific models.
