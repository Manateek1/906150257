// Run with Node.js. The two methods share no computed data.
const WITNESS = 906_150_257;
const LIMIT = 1_000_000_000;

function prefixTable(limit) {
  const factor = new Uint32Array(limit + 1);
  for (let p = 2; p * p <= limit; p++) {
    if (factor[p]) continue;
    for (let m = p * p; m <= limit; m += p) factor[m] = p;
  }

  const sign = new Int8Array(limit + 1);
  const prefix = new Int32Array(limit + 1);
  sign[1] = 1;
  for (let n = 1; n <= limit; n++) {
    if (n > 1) sign[n] = factor[n] ? -sign[n / factor[n]] : -1;
    prefix[n] = prefix[n - 1] + sign[n];
  }
  return prefix;
}

function makePointCounter(maxN) {
  const small = prefixTable(Math.min(maxN, 500_000));
  const memo = new Map();

  function sum(n) {
    if (n < small.length) return small[n];
    if (memo.has(n)) return memo.get(n);
    // Sum over d of L(floor(n/d)) counts the squares up to n.
    let total = Math.floor(Math.sqrt(n));
    for (let lo = 2; lo <= n;) {
      const quotient = Math.floor(n / lo);
      const hi = Math.floor(n / quotient);
      total -= (hi - lo + 1) * sum(quotient);
      lo = hi + 1;
    }
    memo.set(n, total);
    return total;
  }
  return sum;
}

function oddPrimesThrough(limit) {
  const composite = new Uint8Array(limit + 1);
  const primes = [];
  for (let p = 3; p <= limit; p += 2) {
    if (composite[p]) continue;
    primes.push(p);
    for (let m = p * p; m <= limit; m += 2 * p) composite[m] = 1;
  }
  return primes;
}

function firstPositive(limit) {
  // Store one bit per odd integer. A set bit means lambda(n) = +1.
  const positive = new Uint32Array(Math.floor(limit / 64) + 1);
  positive[0] = 1; // lambda(1) = +1
  function oddSign(n) {
    return ((positive[n >>> 6] >>> ((n >>> 1) & 31)) & 1) ? 1 : -1;
  }

  const primes = oddPrimesThrough(Math.floor(Math.sqrt(limit)));
  const factor = new Uint16Array(1 << 17);
  let total = 0;
  for (let lo = 1; lo <= limit; lo += 2 * factor.length) {
    const hi = Math.min(limit, lo + 2 * factor.length - 2);
    factor.fill(0);
    for (const p of primes) {
      if (p * p > hi) break;
      let start = Math.max(p * p, Math.ceil(lo / p) * p);
      if (start % 2 === 0) start += p;
      for (let m = start; m <= hi; m += 2 * p) factor[(m - lo) / 2] = p;
    }
    for (let odd = lo; odd <= hi; odd += 2) {
      const p = factor[(odd - lo) / 2];
      if (p && oddSign(odd / p) === -1) {
        positive[odd >>> 6] |= 1 << ((odd >>> 1) & 31);
      }
      total += oddSign(odd);
      if (odd > 1 && total > 0) return odd;

      const even = odd + 1;
      if (even > limit) break;
      const twos = 31 - Math.clz32(even & -even);
      const oddPart = even >>> twos;
      total += (twos % 2 ? -1 : 1) * oddSign(oddPart);
      if (total > 0) return even;
    }
  }
  return null;
}

function main(args) {
  const scan = args[0] === '--scan';
  const values = scan ? args.slice(1) : args;
  const n = values.length ? Number(values[0]) : WITNESS;
  if (values.length > 1 || !Number.isInteger(n) || n < 2 || n > LIMIT) {
    throw new Error('Use node polya.cjs [--scan] [integer from 2 to 1000000000]');
  }
  if (scan) {
    const first = firstPositive(n);
    console.log(first === null ? `No positive L(k) for 2 <= k <= ${n}.` :
      `First positive L(k) for k >= 2: k = ${first}.`);
    return;
  }
  const sum = makePointCounter(n);
  for (const k of [n - 1, n]) {
    const difference = sum(k);
    const even = (k + difference) / 2;
    const odd = k - even;
    console.log(`n=${k}  even=${even}  odd=${odd}  L(n)=${difference}`);
  }
}

if (require.main === module) main(process.argv.slice(2));
module.exports = { firstPositive, makePointCounter };
