// Count unordered samples exactly; convert only final ratios to numbers.
function choose(n: number, k: number): bigint {
  if (k < 0 || k > n) return 0n;
  let count = 1n;
  for (let i = 1; i <= Math.min(k, n - k); i++) {
    count = count * BigInt(n - i + 1) / BigInt(i);
  }
  return count;
}

export function probability(argv: string[]) {
  const joint = argv[0] === 'joint';
  const args = joint ? argv.slice(1) : argv;
  if (args.length !== (joint ? 5 : 4) || args.some(s => !/^\d+$/.test(s) || !Number.isSafeInteger(+s))) {
    throw new Error('Usage: probability.ts N K n k | joint N n A B C (nonnegative integers)');
  }
  const [N, second, third, fourth, fifth] = args.map(Number);
  const n = joint ? second : third;
  if (N < 1 || N > 100 || n > N) throw new Error('Require 1 ≤ N ≤ 100 and n ≤ N');
  const total = choose(N, n);
  const fraction = (count: bigint) => Number(count) / Number(total);

  if (joint) {
    const [A, B, C] = [third, fourth, fifth];
    if (A + B + C > N) throw new Error('Disjoint categories require A + B + C ≤ N');
    // Inclusion-exclusion over missing roles; a hand missing all three occurs in every pair.
    const miss = (size: number) => choose(N - size, n);
    const singles = miss(A) + miss(B) + miss(C);
    const pairs = miss(A + B) + miss(B + C) + miss(C + A);
    const none = miss(A + B + C);
    return { N, n, A, B, C, allThree: fraction(total - singles + pairs - none),
      atLeastTwo: fraction(total - pairs + 2n * none) };
  }

  const K = second, k = fourth;
  if (K > N) throw new Error('Require K ≤ N');
  let below = 0n, equal = 0n;
  for (let i = 0; i <= Math.min(n, K, k); i++) {
    const count = choose(K, i) * choose(N - K, n - i);
    if (i === k) equal = count;
    else below += count;
  }
  return { N, K, n, k, exactly: fraction(equal), atLeast: fraction(total - below),
    atMost: fraction(below + equal), mean: n * K / N };
}

if (import.meta.main) {
  try {
    console.log(JSON.stringify(probability(process.argv.slice(2))));
  } catch (error) {
    console.error(JSON.stringify({ error: (error as Error).message }));
    process.exitCode = 1;
  }
}
