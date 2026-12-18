# Synergy support math

For a library of `N` cards, `n` draws without replacement and `K` hits, the chance of missing all hits is `M(K) = C(N−K,n) / C(N,n)`. The expected number `nK/N` is not a probability. For disjoint groups of sizes `A` and `B`, the chance of seeing at least one of each is `1 − M(A) − M(B) + M(A+B)`, not the product of the marginal probabilities.

Example: 6 enablers and 4 payoffs in 99; first 15 cards, no mulligans or selection. About **30.2%** contain both kinds, **52.1%** just one kind, and **17.7%** neither. This tests drawing, not casting or surviving. A card in the command zone doesn't belong in the sample; an overlapping card may be unable to do both jobs. Model those cases separately.

Use [RESEARCH.md](../../../RESEARCH.md) to calculate odds for the actual deck. Compare adding a scarce payoff with adding another enabler. Can a stranded piece contribute alone? If the plan also needs a commander, several creatures and an untap, state those extra conditions rather than quoting the draw probability as a success rate.
