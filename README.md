# 906,150,257

At 906,150,256 the score is tied. The next integer is $10{,}039 \times 90{,}263$, a product of two primes. That one integer puts the even side ahead.

| Integers from 1 through | Even number of prime factors | Odd number of prime factors | Difference |
| ---: | ---: | ---: | ---: |
| 906,150,256 | 453,075,128 | 453,075,128 | 0 |
| 906,150,257 | 453,075,129 | 453,075,128 | +1 |

Pólya’s conjecture says the odd side should lead or tie at every cutoff $n \ge 2$. Count factors with repetition, so $12 = 2 \times 2 \times 3$ goes on the odd side. The integer 1 goes on the even side because it has zero prime factors.

Minoru Tanaka identified this as the smallest counterexample in 1980. This repo reproduces his result two ways. [Tanaka’s paper in the Tokyo Journal of Mathematics](https://doi.org/10.3836/tjm/1270216093)

## Run it

Requires Node.js. Both commands use only the standard library.

```sh
node polya.cjs           # compute the two rows above directly
node polya.cjs --scan    # test every running total from 2 to the first failure
```

Pass a different cutoff to either command, up to one billion. For example, `node polya.cjs --scan 1000000` reports that the odd side holds on through a million.

## The shortcut

Give each integer a sign $\lambda(m) = (-1)^{\Omega(m)}$, where $\Omega$ counts prime factors with repetition. Then $L(n)=\sum_{m=1}^{n}\lambda(m)$ is the even count minus the odd count. The trick is to sum the signs over the **divisors** of a number. For a prime power $p^a$ that sum is $1-1+1-\cdots+(-1)^a$. It vanishes when $a$ is odd and equals 1 when $a$ is even. Multiplying over the prime powers leaves exactly the perfect squares.

Now count those squares up to $n$ by summing divisors in the other order.

$$
\lfloor\sqrt n\rfloor
= \sum_{k=1}^{n}\sum_{m\mid k}\lambda(m)
= \sum_{d=1}^{n} L(\lfloor n/d\rfloor).
$$

The $d=1$ term is the $L(n)$ we want. Subtract the rest. Many consecutive values of $d$ give the same quotient, so the code handles each such interval in one step and caches the smaller sums. This proves the failure at a specified cutoff.

## Checking that it happens here first

The `--scan` command takes a separate route. It sieves a block of odd integers at a time and records one prime divisor $p$ for each composite $m$. Then $\lambda(m)=-\lambda(m/p)$, and the smaller odd integer has already been processed. A bit per odd integer stores the sign. Even integers reuse the sign of their odd part, flipping it once per factor of 2.

The scan adds those signs in order, including 1 in the total, and stops the first time $L(n)>0$ with $n\ge2$.

```text
First positive L(k) for k >= 2: k = 906150257.
```
