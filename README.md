# YaarLang 🎬

**The meme programming language. DSA bhi, masti bhi.**

YaarLang is a small, real programming language whose keywords are Hinglish meme phrases. Under the hood it's a proper lexer → parser → tree-walking interpreter, with enough built-ins to solve DSA problems, plus error messages that roast you like your best friend would.

```
shuru karte hai
  jugaad fib(n) {
    scene ye hai n < 2 { le beta n }
    le beta fib(n - 1) + fib(n - 2)
  }

  har ek i mein 0 se 10 {
    chillao "fib(" + i + ") =", fib(i)
  }
khatam tata bye bye
```

📘 **Full guide:** [YaarLang-Launch-Guide.pdf](YaarLang-Launch-Guide.pdf) covers syntax, built-ins, errors, and 26 example programs with real output.

## Features

- 😂 **Meme syntax:** `shuru karte hai`, `maan lo`, `chillao`, `scene ye hai`, `jab tak hai jaan`, `jugaad`, `le beta`, `khatam tata bye bye`
- 🧠 **DSA ready:** lists, dictionaries (`potli`), stack and queue helpers, sorting with custom compare, slicing, ranges, 2D arrays, infinity, recursion, closures
- 🔥 **Roast-style errors:** line numbers, "did you mean" hints, and hints when you type English keywords out of habit
- 🌐 **Runs anywhere:** one dependency-free JavaScript file that works in Node and in the browser
- ✅ **Tested:** 19 tests, including one that runs every example program

## Quick start

Needs [Node.js](https://nodejs.org) 18 or newer.

```bash
git clone https://github.com/sanmeetsinghkohli-wq/yaarlang.git
cd yaarlang

node bin/yaar.js examples/basics/01_namaste.yaar   # run a program
node bin/yaar.js                                    # interactive REPL
npm test                                            # run the tests
npm link                                            # optional: then just `yaar file.yaar`
```

## Keywords

| YaarLang | Means |
|---|---|
| `shuru karte hai` … `khatam tata bye bye` | program start / end |
| `maan lo x = 5` | declare a variable |
| `chillao "hi", x` | print |
| `scene ye hai` / `ya phir` / `warna` | if / else if / else |
| `jab tak hai jaan` | while |
| `har ek x mein list` · `har ek i, x mein list` | for-each (value, or index + value) |
| `ginti karo (maan lo i = 0; i < n; i += 1)` | C-style for |
| `1 se 10` | inclusive range |
| `chal nikal` / `koi na` | break / continue |
| `jugaad` / `le beta` | function / return |
| `pakka` / `nakko` / `khaali peeli` | true / false / null |
| `aur` / `ya` / `!` | and / or / not |
| `{ naam: "Raju" }` | potli (dictionary) |

## Built-ins

| Group | Functions |
|---|---|
| Stack & queue | `daal` (push), `nikaal` (pop), `aage_daal` (unshift), `pehla_nikaal` (dequeue) |
| Lists | `lambai`, `dabba(n, fill)`, `line_lagao(list, cmp?)` (sort), `ulta`, `kaato` (slice), `dhundo`, `hai_kya`, `hatao` |
| Strings | `todo` (split), `jodo` (join), `shabd`, `sankhya` |
| Potli | `chaabiyan` (keys), `maal` (values) |
| Maths | `sabse_bada`, `sabse_chhota`, `neeche`, `upar`, `gol`, `jadd`, `positive_vibes` (abs), `kismat` (random), `anant` (infinity) |
| Other | `kya_hai` (type), `batao` (input) |

## Examples

- [`examples/basics`](examples/basics): 12 everyday programs: hello world, variables, exam results, times tables, FizzBuzz, loops, star pattern, palindromes, a chai-stall bill, closures, a guessing game, and an error demo
- [`examples/dsa`](examples/dsa): 14 DSA classics: binary search, bubble, merge and quick sort, balanced brackets (stack), BFS (queue), linked list, two-sum (hashmap), Fibonacci DP, Tower of Hanoi, permutations (backtracking), sieve of Eratosthenes, Kadane, Dijkstra

## Errors that roast you

```
Bhai ye kya kar diya?! (line 4) 'scor'? Kaun hai ye log? Kahan se aate hain? Kahin 'score' toh nahi bolna tha?
Bhai ye kya kar diya?! (line 2) Zero se divide? Mere paas maa hai, par infinity nahi.
Bhai ye kya kar diya?! (line 2) 'print'? Angrezi mein mat bol, yahan 'chillao' bolte hain.
```

## Project layout

```
src/yaarlang.js       lexer, parser, interpreter (Node + browser)
bin/yaar.js           command-line runner and REPL
examples/             basics/ and dsa/ example programs
test/                 node:test suite
playground/           in-browser playground (editor + examples)
docs/build-guide.js   builds YaarLang-Launch-Guide.pdf by actually running every example
```

To try the in-browser playground (an editor with syntax colouring and all 26 examples), open `playground/index.html` in your browser. If your browser blocks local scripts, serve the repo instead: `npx serve .`, then open `/playground/`.

To rebuild the PDF guide (needs Edge or Chrome installed): `npm run guide`.

## Contributing

Ideas, new meme keywords, more DSA examples and bug fixes are all welcome. Open an issue or a pull request. Please run `npm test` before sending a PR.

## Credits

Inspired by the wave of desi toy languages (shoutout to [Bhailang](https://github.com/DulLabs/bhai-lang)). YaarLang's syntax, interpreter and examples are its own.

## License

[MIT](LICENSE) © 2026 sanmeet singh kohli
