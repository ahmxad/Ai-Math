# Notation in eight well-known papers

What a learner meets in real papers, and where the course teaches it. Made before level 7 was written, on 2026-12-24,
from the papers themselves: the LaTeX sources on arXiv, and for Adam the printed text. Nothing is listed from memory.

| | Paper | Version read | Why this one |
|---|---|---|---|
| A | [Attention Is All You Need](https://arxiv.org/abs/1706.03762), Vaswani et al., 2017 | v7 | The transformer |
| D | [Adam: A Method for Stochastic Optimization](https://arxiv.org/abs/1412.6980), Kingma and Ba, 2014 | v9 | The training rule that most papers name |
| G | [Generative Adversarial Networks](https://arxiv.org/abs/1406.2661), Goodfellow et al., 2014 | v1 | Two expected values in one goal |
| V | [Auto-Encoding Variational Bayes](https://arxiv.org/abs/1312.6114), Kingma and Welling, 2013 | v11 | Bold letters, distributions, KL divergence |
| L | [LoRA: Low-Rank Adaptation of Large Language Models](https://arxiv.org/abs/2106.09685), Hu et al., 2021 | v2 | Shapes, and the loss of a language model |
| S | [Scaling Laws for Neural Language Models](https://arxiv.org/abs/2001.08361), Kaplan et al., 2020 | v1 | Proportional, about, powers |
| F | [Denoising Diffusion Probabilistic Models](https://arxiv.org/abs/2006.11239), Ho et al., 2020 | v2 | Pictures from noise. Almost every kind of sign |
| P | [Direct Preference Optimization](https://arxiv.org/abs/2305.18290), Rafailov et al., 2023 | v3 | How chatbots learn from people's choices |

## Already taught

| Notation | Papers | Lesson |
|---|---|---|
| $x_i$, $a_{ij}$: an entry of a vector or matrix | all | `one-of-many`, `row-and-column` |
| $\sum_{i=1}^{n}$, and $\sum_{i \in S}$ | A D G V L F P | `add-them-all`, `one-of-a-set` |
| $\prod$ | V F P | `word-after-word` |
| $\in$, $\mathbb{R}^n$, $\mathbb{R}^{m \times n}$ | A D L F | `one-of-a-set`, `where-it-lives` |
| $A^{\top}$ | A L P | `turn-the-table` |
| $\lVert v \rVert$ | D L F | `length` |
| $p(x)$, $p(a \mid b)$ | G V L F P | `shares-of-one`, `when-we-know` |
| $\sim$, $\mathbb{E}$, $\mathbb{E}_{x \sim p}$ | D G V F P | `drawing`, `what-to-expect` |
| $\mathcal{N}$, $\mu$, $\sigma^2$ | A V F | `bell`, `spread` |
| $\nabla$, $\partial$ | D G V S F P | `gradient`, `one-at-a-time` |
| $\theta$, $p_\theta$, $\theta_t$, $\leftarrow$ | D G V L F P | `all-the-weights`, `model-with-its-weights`, `now-and-next`, `downhill` |
| $\hat{y}$: a prediction | D L F P | `prediction` |
| $\sigma(x)$, $\operatorname{softmax}$ | A P | `squash`, `scores-to-shares` |
| $\log$, $e^x$, $\sqrt{\ }$, $\max$, $\approx$, $\times 10^n$ | all | levels 0 and 1 |
| $W^Q$: a superscript as a label. $d_k$, $\operatorname{Concat}$, $\operatorname{FFN}$, $-\infty$ | A | level 6 |

## Taught in level 7

| Notation or habit | Papers | Lesson |
|---|---|---|
| “where”, “let”, “denotes”, $\coloneqq$, $\triangleq$, $\equiv$: how a sign is defined | all. $\coloneqq$ in F, $\triangleq$ in D, $\equiv$ in S | `is-defined-as` |
| Subscripts and superscripts: index, label, time, exponent, example $x^{(i)}$ | all. $x^{(i)}$ in G V P | `small-letters` |
| $\mathbf{x}$, $\mathbf{W}$, $\boldsymbol{\epsilon}$: bold for vectors and matrices | G V F | `bold-letters` |
| Reading shapes from $\in \mathbb{R}^{d \times k}$ in running text | A L | `shapes-in-papers` |
| Sums and products over sets, two sums in a row, $\lvert S \rvert$, $\lvert y \rvert$ | L P | `sums-over-sets` |
| $y_{<t}$, $x_{1:T}$, and more than one thing behind “given” | D L F P | `everything-before` |
| $\lVert x \rVert_2$, $\lVert x \rVert^2$, and what the subscript says | D L F | `which-length` |
| $\arg\max$, $\arg\min$, $\max_\theta$, $\min$ | D G L P | `where-the-best-is` |
| $\theta^*$, $\hat{m}$, $\bar{\alpha}$, $\tilde{\mu}$: marks on a letter | all but A | `hats-and-stars` |
| $\exp(x)$, and other ways to write what the learner knows | P | `other-ways-to-write` |
| $\propto$, and $\sim$ with a second meaning, “about” | S | `in-proportion` |
| $\mathbb{E}$ with several letters below, or only a distribution. The mean over a batch as an estimate of it | G V F P | `under-the-e` |
| $\int$, read as a sum over a variable that can be any number | G V F | `under-the-e` |
| $\mathcal{N}(\mathbf{x}; \boldsymbol{\mu}, \sigma^2 \mathbf{I})$: the normal distribution of a vector | V F | `bold-letters` |
| Log-likelihood, “maximum likelihood”, “negative log-likelihood” | G V S F P | `log-likelihood` |
| $D_{\mathrm{KL}}(p \,\|\, q)$ | G V F P | `extra-surprise`, `order-matters` |
| $\nabla_\theta$: which letters change, and which stay fixed | D G V F P | `slopes-for-theta` |
| Skipped lines in a derivation | all | `missing-lines` |
| “We assume”, “independent”, “for large $n$” | A D F P | `what-is-assumed` |
| $O(n^2 \cdot d)$ | A D | `how-it-grows` |
| $\pm$ in tables of results | G L F | `read-the-results` |
| $\ll$ | L S | `read-lora` |
| $\odot$, $g_t^2$ entry by entry | D V | `memory-of-squares` |
| $\beta_1$, $m_t$: a moving average | D | `memory-of-slopes` |
| $\mathbf{I}$, mostly in $\mathcal{N}(\mathbf{0}, \mathbf{I})$: noise in every entry | V F | `changes-nothing` in level 2, and `bell` |
| $\sin$ and $\cos$ as curves, for the positions in a text | A | `waves` and `where-in-the-text` in level 6 |
| $\pi_\theta$, $r_\phi$, $\Phi$: other letters for a model and its parameters | L P | `read-a-loss`, `read-a-reward` |

The plan had a lesson for $\forall$ (“for all”). The sign is in none of the eight papers, so the lesson was dropped.

## Out of scope

| Notation | Papers | Why |
|---|---|---|
| Calculating an integral | G V F | Needs a level of its own. To follow these papers, it is enough to read $\int$ as a sum, which `under-the-e` teaches |
| Latent variable, marginal likelihood, variational bound, and “inference” for finding a posterior | V F, latent also P | The language of models with a hidden cause, a topic of its own. The training objective of F needs none of these words |
| $\boldsymbol{\Sigma}$ as a matrix of covariances | V F | Only for distributions of whole vectors. These papers soon replace it by one number |
| Singular values, $U^{\top} V$ in the appendix, $\lVert \cdot \rVert_F$ beyond its name | L | Used to analyse a result, not to state the method |
| Regret bounds, convex functions, $\lVert \cdot \rVert_\infty$ | D | Proofs about convergence. A reader can use Adam without them |
| Jensen-Shannon divergence | G | One step of one proof. It is made of two KL divergences |
| $\succ$ (“is preferred to”), $Z(x)$ | P | One paper. The idea of $Z$, a number that makes the probabilities add up to 1, comes in `in-proportion` |
| Lagrange multipliers, change of variables | V P | Proof techniques of a university course |

## Equations that the lessons quote

Each was compared with the LaTeX source and with the printed page. The lessons quote the equations only, never sentences or figures.

| Lesson | Equation | Place |
|---|---|---|
| `where-in-the-text` | $PE_{(pos, 2i)} = \sin(pos / 10000^{2i/d_{\mathrm{model}}})$, and the line for $\cos$ | A, section 3.5, without a number |
| `read-attention` | $\mathrm{Attention}(Q, K, V) = \mathrm{softmax}(\frac{QK^T}{\sqrt{d_k}})V$ | A, equation (1) |
| `read-lora` | $h = W_0 x + \Delta W x = W_0 x + BAx$ | L, equation (3) |
| `read-a-loss` | $\max_{\Phi} \sum_{(x,y) \in \mathcal{Z}} \sum_{t=1}^{\lvert y \rvert} \log(P_\Phi(y_t \mid x, y_{<t}))$ | L, equation (1) |
| `read-adam` | $\theta_t \leftarrow \theta_{t-1} - \alpha \cdot \hat{m}_t / (\sqrt{\hat{v}_t} + \epsilon)$, and the lines before it | D, algorithm 1 |
| `read-a-reward` | $\max_{\pi_\theta} \mathbb{E}_{x \sim \mathcal{D}, y \sim \pi_\theta(y \mid x)}[r_\phi(x, y)] - \beta \mathbb{D}_{\mathrm{KL}}[\pi_\theta(y \mid x) \,\|\, \pi_{\mathrm{ref}}(y \mid x)]$ | P, equation (3) |
| `review-papers` | $L_{\mathrm{simple}}(\theta) \coloneqq \mathbb{E}_{t, \mathbf{x}_0, \boldsymbol{\epsilon}}\left[\lVert \boldsymbol{\epsilon} - \boldsymbol{\epsilon}_\theta(\sqrt{\bar{\alpha}_t}\mathbf{x}_0 + \sqrt{1 - \bar{\alpha}_t}\boldsymbol{\epsilon}, t) \rVert^2\right]$ | F, equation (14) |
