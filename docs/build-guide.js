#!/usr/bin/env node
// Builds docs/guide.html (and the PDF via headless Edge/Chrome) from the real interpreter.
// Every output shown in the guide is produced by actually running the code.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const Y = require('../src/yaarlang');

const ROOT = path.join(__dirname, '..');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// ---------- highlighting
const KW = Y.PHRASES.concat(Y.KEYWORDS).sort((a, b) => b.length - a.length).map((k) => k.replace(/ /g, '[ \\t]+')).join('|');
const BI = 'lambai|daal|nikaal|aage_daal|pehla_nikaal|dabba|line_lagao|ulta|kaato|dhundo|hai_kya|hatao|jodo|todo|chaabiyan|maal|sabse_chhota|sabse_bada|neeche|upar|gol|positive_vibes|jadd|kismat|sankhya|shabd|kya_hai|batao|anant';
const RE = new RegExp(`(\\/\\/[^\\n]*)|("(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*')|\\b(${KW})\\b|\\b(${BI})\\b|\\b(\\d+(?:\\.\\d+)?)\\b`, 'g');
function hl(code) {
  let html = '';
  let last = 0;
  code.replace(RE, (m, c, s, k, b, n, i) => {
    html += esc(code.slice(last, i));
    html += `<span class="${c ? 'c' : s ? 's' : k ? 'k' : b ? 'b' : 'n'}">${esc(m)}</span>`;
    last = i + m.length;
    return m;
  });
  return html + esc(code.slice(last));
}

// ---------- running code
function exec(src, input = []) {
  const q = input.slice();
  const lines = [];
  try {
    Y.run(src, { output: (s) => lines.push(s), input: (p) => { const a = q.length ? q.shift() : null; if (a !== null) lines.push(p + a); return a; } });
    return { out: lines.join('\n'), err: null };
  } catch (e) {
    if (!(e instanceof Y.YaarError)) throw e;
    return { out: lines.join('\n'), err: e.message };
  }
}
const wrap = (body) => `shuru karte hai\n${body.replace(/^/gm, '  ')}\nkhatam tata bye bye`;

function codeBox(src, { title, input, showOut = true } = {}) {
  const r = exec(src, input);
  const out = showOut
    ? `<div class="out"><div class="lbl">Output</div><pre>${esc(r.out)}${r.err ? (r.out ? '\n' : '') + `<span class="e">${esc(r.err)}</span>` : ''}</pre></div>`
    : '';
  return `<div class="box">${title ? `<div class="file">${esc(title)}</div>` : ''}<pre class="code">${hl(src.trim())}</pre>${out}</div>`;
}
// Snippet = body only, auto-wrapped with start/end phrases
const snip = (body, opts) => codeBox(wrap(body.trim()), opts);

// ---------- example files
function examples(dir) {
  return fs.readdirSync(path.join(ROOT, 'examples', dir)).sort().map((f) => {
    const src = fs.readFileSync(path.join(ROOT, 'examples', dir, f), 'utf8');
    const first = src.split('\n')[0];
    return { file: `examples/${dir}/${f}`, name: f.replace(/^\d+_/, '').replace('.yaar', '').replace(/_/g, ' '), caption: first.startsWith('//') ? first.slice(2).trim() : '', src };
  });
}

const DSA_NOTES = {
  'binary search': ['O(log n)', 'Sorted list mein dhundo — har step pe aadha kaam gayab.'],
  'bubble sort': ['O(n²)', 'Bade wale bubbles upar tairte hain. Early exit agar sab sorted ho.'],
  'merge sort': ['O(n log n)', 'Todo, sort karo, jodo. Stable aur reliable, jaise Rahul Dravid.'],
  'quick sort': ['O(n log n) avg', 'Pivot ke left chhote, right bade. Plus built-in line_lagao with custom compare.'],
  'stack brackets': ['O(n)', 'Stack = LIFO. daal() = push, nikaal() = pop.'],
  'queue bfs': ['O(V + E)', 'Queue = FIFO. pehla_nikaal() = dequeue. BFS se shortest path in unweighted graph.'],
  'linked list': ['O(n)', 'Har node ek potli: { value, next }. Insert at head + in-place reverse.'],
  'two sum': ['O(n)', 'Potli as hashmap: value → index. Bonus: word frequency counter.'],
  'fibonacci dp': ['O(n)', 'Memoization (top-down) vs tabulation with dabba() (bottom-up).'],
  hanoi: ['O(2ⁿ)', 'Classic recursion. 3 disks, 7 moves, zero shortcuts.'],
  permutations: ['O(n · n!)', 'Backtracking: choose → explore → un-choose.'],
  sieve: ['O(n log log n)', 'Sieve of Eratosthenes with a dabba of pakka/nakko.'],
  kadane: ['O(n)', 'Maximum subarray sum using -anant as the starting best.'],
  dijkstra: ['O(V²)', 'Weighted shortest paths with nested potlis as the graph.'],
};

const GUESS_INPUT = ['25', '40', '33', '37'];
function exampleSection(list, isDsa) {
  return list.map((e, i) => {
    const note = isDsa ? DSA_NOTES[e.name] : null;
    const input = e.name.includes('guess') ? GUESS_INPUT : [];
    return `<section class="ex${i % 2 ? '' : ''}">
      <div class="exhead"><h3>${esc(e.name.replace(/\b\w/g, (c) => c.toUpperCase()))}</h3>${note ? `<span class="tag">${esc(note[0])}</span>` : ''}</div>
      <p class="cap">${esc(note ? note[1] : e.caption)}</p>
      ${codeBox(e.src, { title: e.file, input })}
      ${input.length ? `<p class="small">Output above uses sample answers (${input.join(', ')}). Secret number is random, so your run will differ.</p>` : ''}
    </section>`;
  }).join('');
}

// ---------- error hall of fame (real messages)
const ERRORS = [
  ['Typo in a variable name', 'maan lo score = 10\nchillao scor'],
  ['English habit', 'print("hello")'],
  ['Dividing by zero', 'chillao 10 / 0'],
  ['Declaring twice', 'maan lo naam = "Raju"\nmaan lo naam = "Shyam"'],
  ['Infinite loop', 'jab tak hai jaan pakka { }'],
  ['No base case', 'jugaad f(n) { le beta f(n + 1) }\nf(1)'],
  ['Mixing types', 'chillao 5 < "paanch"'],
  ['Index out of range', 'maan lo l = [1, 2, 3]\nchillao l[10]'],
  ['Return outside a function', 'le beta 42'],
  ['Break outside a loop', 'chal nikal'],
  ['Forgot to close a block', 'scene ye hai pakka {\n  chillao "hi"'],
  ['Popping an empty stack', 'nikaal([])'],
  ['Wrong number of arguments', 'jugaad jodo(a, b) { le beta a + b }\njodo(1)'],
  ['Calling a non-function', 'maan lo x = 5\nx()'],
];
const errRows = ERRORS.map(([what, body]) => {
  const r = exec(wrap(body));
  return `<div class="err"><div class="what">${esc(what)}</div><pre class="code small">${hl(body)}</pre><div class="msg">${esc(r.err)}</div></div>`;
}).join('');
const missingStart = exec('chillao "hi"').err;
const missingEnd = exec('shuru karte hai\n  chillao "hi"').err;

// ---------- tables
const KEYWORDS = [
  ['shuru karte hai', 'Program start', 'Every YouTuber ever, before the video starts'],
  ['khatam tata bye bye', 'Program end', 'The legendary goodbye'],
  ['maan lo', 'Declare a variable', 'Maths teacher: "maan lo x = 5"'],
  ['chillao', 'Print', 'Output, but loud'],
  ['scene ye hai', 'if', '"Dekh bhai, scene ye hai ki…"'],
  ['ya phir', 'else if', 'Plan B'],
  ['warna', 'else', 'Mummy-style warning'],
  ['jab tak hai jaan', 'while', 'Runs as long as there is life (and the condition holds)'],
  ['har ek … mein', 'for-each', 'For each one in …'],
  ['ginti karo', 'C-style for', 'Count it'],
  ['chal nikal', 'break', 'Get out of the loop. Now.'],
  ['koi na', 'continue', '"Koi na, next one"'],
  ['jugaad', 'function', 'Every Indian fix ever'],
  ['le beta', 'return', '"Le beta, ye le" (and hand back a value)'],
  ['pakka / nakko', 'true / false', 'Pakka promise vs Mumbai-style "don\'t want"'],
  ['khaali peeli', 'null', 'For nothing, by Mumbai standards'],
  ['aur / ya / !', 'and / or / not', '&& || also work'],
  ['a se b', 'Range (inclusive)', '1 se 10 = [1, 2, …, 10]'],
];
const BUILTINS = [
  ['Lists — stack & queue', [
    ['daal(list, x)', 'push x to the end (stack push)'],
    ['nikaal(list)', 'pop from the end (stack pop)'],
    ['aage_daal(list, x)', 'insert x at the front'],
    ['pehla_nikaal(list)', 'remove from the front (queue dequeue)'],
    ['dabba(n, fill)', 'new list of size n (lists in fill are copied → 2D grids)'],
    ['line_lagao(list, cmp?)', 'sort in place; optional compare jugaad (a, b)'],
    ['ulta(x)', 'reversed copy of a list or string'],
    ['kaato(x, start, end?)', 'slice; negative indexes count from the end'],
    ['dhundo(x, item)', 'index of item, or -1'],
    ['hai_kya(x, item)', 'contains? works on list, string, potli key'],
    ['hatao(x, i_or_key)', 'remove list index or potli key, returns it'],
  ]],
  ['Strings', [
    ['lambai(x)', 'length of string, list or potli'],
    ['todo(s, sep?)', 'split (no sep = characters)'],
    ['jodo(list, sep?)', 'join into one string'],
    ['shabd(x)', 'anything → string'],
    ['sankhya(s)', 'string → number (roasts you if it can\'t)'],
  ]],
  ['Potli (dictionary)', [
    ['chaabiyan(p)', 'list of keys (insertion order)'],
    ['maal(p)', 'list of values'],
  ]],
  ['Maths', [
    ['sabse_bada(…) / sabse_chhota(…)', 'max / min of numbers or a list'],
    ['neeche / upar / gol', 'floor / ceil / round'],
    ['jadd(x)', 'square root'],
    ['positive_vibes(x)', 'absolute value'],
    ['kismat(a, b)', 'random integer from a to b'],
    ['anant', 'infinity (use -anant for minus infinity)'],
  ]],
  ['Other', [
    ['kya_hai(x)', 'type name: sankhya, shabd, pakka-nakko, list, potli, jugaad, khaali peeli'],
    ['batao(prompt?)', 'read a line of input (in the playground, from the answers box)'],
  ]],
];
const table = (rows, head) => `<table><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td>${i === 0 ? `<code>${esc(c)}</code>` : esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

const basics = examples('basics');
const dsa = examples('dsa');

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>YaarLang 2.0 launch guide</title>
<style>
@font-face{font-family:"Baloo 2";font-weight:600 800;src:url("fonts/baloo-2-latin-800-normal.woff2") format("woff2")}
@font-face{font-family:"Inter";font-weight:400;src:url("fonts/inter-latin-400-normal.woff2") format("woff2")}
@font-face{font-family:"Inter";font-weight:600;src:url("fonts/inter-latin-600-normal.woff2") format("woff2")}
@font-face{font-family:"Inter";font-weight:700;src:url("fonts/inter-latin-700-normal.woff2") format("woff2")}
@font-face{font-family:"JetBrains Mono";font-weight:400;src:url("fonts/jetbrains-mono-latin-400-normal.woff2") format("woff2")}
@font-face{font-family:"JetBrains Mono";font-weight:600;src:url("fonts/jetbrains-mono-latin-600-normal.woff2") format("woff2")}
@page{size:A4;margin:16mm 15mm 18mm}
@page:first{margin:0}
:root{--sun:#ffd23f;--ink:#1a1220;--pink:#b5179e;--hot:#ff6ad5;--teal:#0b7a75;--ed:#1d1022;--paper:#fff;--soft:#fff4c7}
*{box-sizing:border-box}
pre,code,.say,pre *,code *{font-variant-ligatures:none!important;font-feature-settings:"liga" 0,"calt" 0,"dlig" 0!important}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font:10.5pt/1.5 Inter,"Segoe UI",system-ui,sans-serif;color:var(--ink);background:var(--paper)}
h1,h2,h3{font-family:"Baloo 2","Segoe UI",sans-serif;line-height:1.05;margin:0}
h2{font-size:28pt;font-weight:800;margin:0 0 4mm}
h2 small{display:block;font:600 11pt Inter,sans-serif;color:var(--pink);margin-top:2mm}
h3{font-size:15pt;font-weight:800}
p{margin:0 0 3mm}
code{font:9.5pt "JetBrains Mono",Consolas,monospace}
.chapter{break-before:page}
.kicker{display:inline-block;background:var(--ink);color:var(--sun);font:700 9pt Inter,sans-serif;padding:1.2mm 3mm;border-radius:10mm;margin-bottom:3mm}

/* cover */
.cover{height:296mm;background:var(--sun);padding:20mm 18mm;display:flex;flex-direction:column;position:relative;overflow:hidden}
.cover .top{display:flex;justify-content:space-between;font:700 10pt Inter,sans-serif}
.cover h1{font-size:76pt;font-weight:800;margin-top:14mm;letter-spacing:-1px}
.cover h1 span{color:var(--pink)}
.cover .sub{font:700 20pt "Baloo 2",sans-serif;margin-top:2mm}
.cover .pitch{font-size:13pt;max-width:150mm;margin-top:4mm}
.cover .box{margin-top:9mm;box-shadow:3mm 3mm 0 var(--ink);max-width:150mm}
.stickers{display:flex;flex-wrap:wrap;gap:3mm;margin-top:10mm}
.sticker{background:var(--paper);border:0.7mm solid var(--ink);border-radius:10mm;padding:2mm 5mm;font:700 11pt Inter,sans-serif;transform:rotate(-2deg)}
.sticker:nth-child(2n){transform:rotate(2deg);background:var(--hot);color:#fff;border-color:var(--hot)}
.sticker:nth-child(3n){background:var(--teal);color:#fff;border-color:var(--teal)}
.cover .foot{margin-top:auto;display:flex;justify-content:space-between;align-items:end;font:600 10pt Inter,sans-serif}
.cover .big{position:absolute;right:-12mm;top:70mm;font:800 220pt "Baloo 2",sans-serif;color:#0000000d;transform:rotate(-12deg)}

/* code */
.box{background:var(--ed);color:#f6e9ff;border-radius:3mm;overflow:hidden;margin:2mm 0 4mm;break-inside:avoid}
.file{font:600 8.5pt Inter,sans-serif;color:#d9c6e6;background:#ffffff12;padding:1.6mm 4mm}
pre{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}
pre.code{padding:3mm 4mm;font:9pt/1.5 "JetBrains Mono",Consolas,monospace}
pre.code.small{font-size:8.5pt;padding:2mm 3mm;background:var(--ed);color:#f6e9ff;border-radius:2mm}
.out{border-top:0.4mm dashed #ffffff33}
.out .lbl{font:700 7.5pt Inter,sans-serif;color:var(--sun);padding:1.6mm 4mm 0}
.out pre{padding:1mm 4mm 3mm;font:9pt/1.5 "JetBrains Mono",Consolas,monospace;color:#c8f7ef}
.e{color:#ff9a9a}
.k{color:#ff6ad5;font-weight:600}.s{color:#ffd23f}.n{color:#4fd1c5}.c{color:#a993b5;font-style:italic}.b{color:#9fb8ff}

/* layout bits */
.cols{display:grid;grid-template-columns:1fr 1fr;gap:6mm}
.card{background:var(--soft);border-radius:3mm;padding:4mm 5mm;break-inside:avoid}
.card h3{margin-bottom:1.5mm}
.meme{border:0.6mm solid var(--ink);border-radius:3mm;padding:4mm 5mm;margin:4mm 0;break-inside:avoid;background:var(--paper)}
.meme .row{display:grid;grid-template-columns:38mm 1fr;gap:3mm;padding:1.4mm 0;align-items:center}
.meme .row+.row{border-top:0.3mm solid #1a122022}
.meme .who{font:700 10pt Inter,sans-serif}
.meme .say{font:10pt "JetBrains Mono",Consolas,monospace}
.meme .no{opacity:.45;text-decoration:line-through}
.meme .yes{color:var(--pink);font-weight:700}
.brain .row{grid-template-columns:22mm 1fr}
.brain .lvl{font:800 11pt "Baloo 2",sans-serif;color:var(--pink)}
table{width:100%;border-collapse:collapse;margin:2mm 0 5mm;font-size:9.5pt;break-inside:auto}
th{text-align:left;background:var(--ink);color:var(--sun);padding:2mm 3mm;font-weight:700}
td{padding:1.8mm 3mm;border-bottom:0.3mm solid #1a122022;vertical-align:top}
tr{break-inside:avoid}
td code{color:var(--pink);font-weight:600}
.tip{background:var(--sun);border-radius:3mm;padding:3mm 5mm;margin:3mm 0 5mm;break-inside:avoid}
.tip b{font-family:"Baloo 2",sans-serif;font-size:12pt}
.ex{margin-bottom:6mm}
.exhead{display:flex;align-items:center;gap:3mm;break-after:avoid}
.tag{background:var(--teal);color:#fff;font:700 8.5pt "JetBrains Mono",monospace;padding:0.8mm 2.5mm;border-radius:5mm}
.cap{color:#5a4a63;margin:1mm 0 1.5mm;break-after:avoid}
.small{font-size:8.5pt;color:#5a4a63}
.errs{display:grid;grid-template-columns:1fr 1fr;gap:4mm}
.err{border:0.5mm solid var(--ink);border-radius:3mm;padding:3mm;break-inside:avoid}
.err .what{font:700 10pt Inter,sans-serif;margin-bottom:1.5mm}
.err .msg{margin-top:2mm;font:600 9pt Inter,sans-serif;color:#b3123d}
.toc{columns:2;column-gap:10mm;font-size:11pt}
.toc div{display:flex;justify-content:space-between;border-bottom:0.3mm dotted #1a122055;padding:1.4mm 0;break-inside:avoid}
.toc b{color:var(--pink)}
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm;margin:3mm 0 5mm}
.steps .card b{display:block;font:800 22pt "Baloo 2",sans-serif;color:var(--pink);line-height:1}
.cheat{display:grid;grid-template-columns:1fr 1fr;gap:1.8mm}
.cheat div{background:var(--soft);border-radius:2mm;padding:1.4mm 3mm;break-inside:avoid}
.cheat code{display:block;color:var(--pink);font-weight:600;font-size:9pt}
.cheat span{font-size:8.5pt;color:#5a4a63}
.end{break-before:page;background:var(--ink);color:var(--sun);border-radius:5mm;padding:14mm;text-align:center;min-height:255mm;display:flex;flex-direction:column;justify-content:center;gap:4mm}
.end h2{font-size:54pt!important}
.end pre.code{text-align:left;max-width:120mm;margin:6mm auto;background:#ffffff10;border-radius:3mm}
.end h2{color:var(--sun);font-size:34pt}
.end p{color:#fff}
</style></head><body>

<section class="cover">
  <div class="big">yaar</div>
  <div class="top"><span>LAUNCH EDITION · v${Y.version}</span><span>December 2026</span></div>
  <h1>Yaar<span>Lang</span></h1>
  <div class="sub">The meme programming language. Coding, but make it dosti.</div>
  <p class="pitch">Hinglish meme phrases as keywords, a real interpreter underneath, enough power to solve DSA questions, and error messages that roast you like your best friend would.</p>
  ${codeBox(wrap('chillao "Namaste Duniya!"'), { title: 'namaste.yaar' })}
  <div class="stickers"><span class="sticker">100% desi</span><span class="sticker">DSA ready</span><span class="sticker">Errors that roast you</span><span class="sticker">Runs in your browser</span><span class="sticker">Zero dependencies</span></div>
  <div class="foot"><span>Language guide · syntax · built-ins · ${basics.length + dsa.length} example programs</span><span>Toh chaliye… shuru karte hai</span></div>
</section>

<section>
  <span class="kicker">INSIDE THIS GUIDE</span>
  <h2>Menu card <small>Order anything. Sab fresh hai.</small></h2>
  <div class="toc">
    ${[['Breaking news: YaarLang is here', 1], ['Install & run', 1], ['The keywords (meme dictionary)', 2], ['Program structure & comments', 3], ['Variables & data types', 3], ['Operators', 4], ['Strings', 4], ['Conditions: scene ye hai', 5], ['Loops: all four of them', 5], ['Jugaad: functions & closures', 6], ['Lists, stacks & queues', 6], ['Potli: dictionaries / hashmaps', 7], ['Truthiness rules', 7], ['Built-in functions', 8], ['Error hall of fame', 9], [`Normal programs (${basics.length})`, 10], [`DSA programs (${dsa.length})`, 11], ['Cheat sheet', 12]].map(([t, n]) => `<div><span>${esc(t)}</span><b>${n}</b></div>`).join('')}
  </div>

  <div class="meme" style="margin-top:8mm">
    <div class="row"><span class="who">Nobody:</span><span class="say"></span></div>
    <div class="row"><span class="who">Literally nobody:</span><span class="say"></span></div>
    <div class="row"><span class="who">YaarLang devs:</span><span class="say yes">shuru karte hai</span></div>
  </div>

  <span class="kicker">1 · BREAKING NEWS</span>
  <h2>A language that talks like your group chat</h2>
  <p>YaarLang is a small, real programming language: it has variables, conditions, four kinds of loops, functions with closures and recursion, lists, dictionaries, sorting and enough built-ins to write binary search, BFS, Dijkstra or dynamic programming. The only difference? Every keyword is a meme phrase you already know.</p>
  <div class="cols">
    <div class="card"><h3>Meme syntax</h3><p>Programs start with <code>shuru karte hai</code>, end with <code>khatam tata bye bye</code>. Print is <code>chillao</code>, functions are <code>jugaad</code>, return is <code>le beta</code>.</p></div>
    <div class="card"><h3>DSA ready</h3><p>Stacks, queues, hashmaps (potli), 2D arrays (dabba), slicing, custom sorting, infinity (anant) and deep recursion.</p></div>
    <div class="card"><h3>Roast-style errors</h3><p>Typos get <em>"Kaun hai ye log?"</em> plus a "did you mean" hint. Every error has the line number.</p></div>
    <div class="card"><h3>Runs everywhere</h3><p>One small JavaScript interpreter: command line, REPL, and the in-browser playground.</p></div>
  </div>

  <div class="meme brain">
    <div class="row"><span class="lvl">Lvl 1</span><span class="say no">System.out.println("hi");</span></div>
    <div class="row"><span class="lvl">Lvl 2</span><span class="say no">console.log("hi")</span></div>
    <div class="row"><span class="lvl">Lvl 3</span><span class="say no">print("hi")</span></div>
    <div class="row"><span class="lvl">Lvl 4</span><span class="say yes">chillao "hi"</span></div>
  </div>

  <h3 style="margin-top:5mm">Install &amp; run</h3>
  <div class="steps">
    <div class="card"><b>1</b>Install Node.js 18 or newer.</div>
    <div class="card"><b>2</b>Run a file:<br><code>node bin/yaar.js hello.yaar</code></div>
    <div class="card"><b>3</b>Or open the REPL:<br><code>node bin/yaar.js</code></div>
  </div>
  <p>Inside the project folder, <code>npm link</code> installs a global <code>yaar</code> command, so <code>yaar hello.yaar</code> works from anywhere. Files use the <code>.yaar</code> extension. In the REPL, the start/end phrases are optional and expressions print their value; leave with <code>khatam tata bye bye</code>. There's also a browser playground with every example in this guide.</p>
</section>

<section class="chapter">
  <span class="kicker">2 · THE MEME DICTIONARY</span>
  <h2>Keywords <small>Multi-word phrases are single keywords. Extra spaces between the words are fine.</small></h2>
  ${table(KEYWORDS, ['YaarLang', 'Means', 'Vibe'])}
  <div class="tip"><b>Pro tip:</b> typed an English keyword out of habit? YaarLang notices: <code>print</code>, <code>if</code>, <code>return</code>, <code>len</code>, <code>sort</code> and friends get a hint telling you the desi version.</div>
</section>

<section class="chapter">
  <span class="kicker">3 · BASICS</span>
  <h2>Program structure</h2>
  <p>Every file starts with <code>shuru karte hai</code> and ends with <code>khatam tata bye bye</code>. Skip either one and you'll hear about it:</p>
  <div class="cols"><div class="err"><div class="what">No start</div><div class="msg">${esc(missingStart)}</div></div><div class="err"><div class="what">No end</div><div class="msg">${esc(missingEnd)}</div></div></div>
  <p style="margin-top:4mm">Semicolons are optional — use them to put several statements on one line. Comments are <code>// one line</code> or <code>/* many lines */</code>.</p>
  ${snip('// ye comment hai, computer ignore karega\n/* ye bhi\n   comment hai */\nchillao "Ek"; chillao "Do"   // semicolon optional\nchillao "Teen", 4, pakka     // comma = space')}

  <h2 style="margin-top:6mm">Variables &amp; data types</h2>
  <p>Create a variable with <code>maan lo</code>. Change it later without <code>maan lo</code>. Re-declaring the same name in the same block is an error (Seeta aur Geeta not allowed).</p>
  ${snip('maan lo naam = "Raju"           // shabd (string)\nmaan lo umar = 25              // sankhya (number)\nmaan lo pass = pakka           // pakka-nakko (boolean)\nmaan lo job = khaali peeli     // khaali peeli (null)\nmaan lo dost = ["Shyam", "Babu"]          // list\nmaan lo info = { shehar: "Mumbai" }        // potli (dictionary)\nmaan lo kaam_ka = jugaad (x) { le beta x }  // jugaad (function)\numar = umar + 1\nchillao kya_hai(naam), kya_hai(umar), kya_hai(pass), kya_hai(job)\nchillao kya_hai(dost), kya_hai(info), kya_hai(kaam_ka)')}
</section>

<section class="chapter">
  <span class="kicker">4 · OPERATORS &amp; STRINGS</span>
  <h2>Operators</h2>
  ${table([
    ['( )  f()  list[i]  potli.key', 'grouping, call, index, key access', 'highest'],
    ['!  -', 'not, negative', ''],
    ['*  /  %', 'multiply, divide, remainder', ''],
    ['+  -', 'add / join strings & lists, subtract', ''],
    ['se', 'range: 1 se 5 → [1, 2, 3, 4, 5]', ''],
    ['<  >  <=  >=', 'compare numbers or strings', ''],
    ['==  !=', 'equal / not equal (lists & potlis compare by content)', ''],
    ['aur  &&', 'and', ''],
    ['ya  ||', 'or', ''],
    ['=  +=  -=  *=  /=  %=', 'assignment', 'lowest'],
  ], ['Operator', 'Does', 'Precedence'])}
  ${snip('chillao 2 + 3 * 4, (2 + 3) * 4, 17 % 5, 7 / 2, neeche(7 / 2)\nchillao [1, 2] + [3], [1, 2] == [1, 2], 1 se 5\nchillao pakka aur !nakko, khaali peeli ya "default"')}
  <h2 style="margin-top:5mm">Strings</h2>
  <p>Use double or single quotes. Escapes: <code>\\n</code> <code>\\t</code> <code>\\"</code> <code>\\\\</code>. <code>+</code> joins anything onto a string, <code>*</code> repeats it, and you can index it like a list.</p>
  ${snip('maan lo s = "chai"\nchillao s + " pe charcha", s * 3, s[0], s[-1], lambai(s)\nchillao ulta(s), todo("a,b,c", ","), jodo(["x", "y"], "-")\nchillao hai_kya(s, "ha"), dhundo(s, "i"), kaato(s, 1, 3)\nchillao "Line 1\\nLine 2"')}
</section>

<section class="chapter">
  <span class="kicker">5 · CONTROL FLOW</span>
  <h2>Conditions: scene ye hai</h2>
  <p>Brackets around the condition are optional. Chain as many <code>ya phir</code> as you want; <code>warna</code> catches the rest.</p>
  ${snip('maan lo chai_cups = 4\nscene ye hai chai_cups == 0 {\n  chillao "Neend aa rahi hai"\n} ya phir chai_cups <= 2 {\n  chillao "Normal insaan"\n} ya phir (chai_cups <= 5) {\n  chillao "Engineering student detected"\n} warna {\n  chillao "Bhai doctor ko dikhao"\n}')}
  <h2 style="margin-top:5mm">Loops: all four of them</h2>
  <div class="cols">
    <div>${snip('// 1. while\nmaan lo i = 3\njab tak hai jaan i > 0 {\n  chillao "jaan:", i\n  i -= 1\n}')}</div>
    <div>${snip('// 2. for-each over a range\nhar ek i mein 1 se 3 {\n  chillao "round", i\n}')}</div>
    <div>${snip('// 3. index + value (list, shabd, potli)\nhar ek i, x mein ["a", "b"] {\n  chillao i, x\n}\nhar ek k, v mein { chai: 15 } {\n  chillao k, v\n}')}</div>
    <div>${snip('// 4. C-style\nginti karo (maan lo i = 0; i < 6; i += 2) {\n  chillao i\n}')}</div>
  </div>
  <p><code>chal nikal</code> leaves the loop, <code>koi na</code> skips to the next round.</p>
  ${snip('har ek n mein 1 se 10 {\n  scene ye hai n % 2 == 0 { koi na }   // even? koi na\n  scene ye hai n > 7 { chal nikal }     // bas, ho gaya\n  chillao n\n}')}
</section>

<section class="chapter">
  <span class="kicker">6 · JUGAAD &amp; LISTS</span>
  <h2>Jugaad: functions</h2>
  <p>Declare with <code>jugaad name(params) { }</code>, send a value back with <code>le beta</code>. No <code>le beta</code> means the result is <code>khaali peeli</code>. Functions are values: store them, pass them, return them (closures remember their variables). Recursion works too.</p>
  ${snip('jugaad salary_badhao(salary, percent) {\n  le beta salary + salary * percent / 100\n}\nchillao salary_badhao(50000, 10)\n\njugaad factorial(n) {\n  scene ye hai n <= 1 { le beta 1 }\n  le beta n * factorial(n - 1)\n}\nchillao "10! =", factorial(10)\n\nmaan lo double = jugaad (x) { le beta x * 2 }   // anonymous\nchillao double(21)')}
  <h2 style="margin-top:5mm">Lists, stacks &amp; queues</h2>
  <p>Lists hold anything, start at index 0, and negative indexes count from the end. A list is passed by reference, so changes inside a jugaad stick.</p>
  ${snip('maan lo stack = []\ndaal(stack, 1); daal(stack, 2); daal(stack, 3)\nchillao "pop:", nikaal(stack), "stack:", stack\n\nmaan lo queue = ["Raju", "Shyam"]\ndaal(queue, "Babu")                // enqueue\nchillao "next:", pehla_nikaal(queue), "queue:", queue\n\nmaan lo grid = dabba(2, dabba(3, 0))  // 2 x 3 grid\ngrid[1][2] = 9\nchillao grid\nchillao line_lagao([5, 2, 8]), line_lagao([5, 2, 8], jugaad (a, b) { le beta b - a })')}
</section>

<section class="chapter">
  <span class="kicker">7 · POTLI</span>
  <h2>Potli: dictionaries / hashmaps</h2>
  <p>A potli is a bundle of key → value pairs, written with <code>{ }</code>. Keys can be names, strings, numbers or <code>[expression]</code>. Read with <code>p.key</code> or <code>p["key"]</code>; a missing key gives <code>khaali peeli</code>. Keys keep insertion order.</p>
  ${snip('maan lo hero = { naam: "Raju", "umar": 30, 1: "number key bhi" }\nhero.shehar = "Mumbai"\nhero["umar"] += 1\nchillao hero.naam, hero.umar, hero[1], hero.bank_balance\nchillao chaabiyan(hero)\nchillao hai_kya(hero, "naam"), lambai(hero)\nhatao(hero, 1)\nhar ek k, v mein hero { chillao k, "=", v }')}
  <div class="tip"><b>Counting trick:</b> <code>count[x] = (count[x] ya 0) + 1</code> — a missing key is khaali peeli, and <code>ya</code> swaps it for 0.</div>
  <h2 style="margin-top:5mm">Truthiness rules</h2>
  <p>In <code>scene ye hai</code>, <code>jab tak hai jaan</code>, <code>aur</code>, <code>ya</code> and <code>!</code>, these count as false: <code>nakko</code>, <code>khaali peeli</code>, <code>0</code>, <code>""</code>, an empty list <code>[]</code> and an empty potli <code>{}</code>. Everything else is true. That's why <code>jab tak hai jaan queue { }</code> runs until the queue is empty. <code>aur</code> and <code>ya</code> return one of their operands, so <code>naam ya "anjaan"</code> works as a default.</p>
  ${snip('chillao !0, !"", ![], !{}, ![0], !"0"\nchillao khaali peeli ya "default", 0 aur "never", 5 aur "yes"')}
</section>

<section class="chapter">
  <span class="kicker">8 · BUILT-INS</span>
  <h2>Built-in functions <small>Ready-made jugaads, no import needed.</small></h2>
  ${BUILTINS.map(([g, rows]) => `<h3 style="margin-top:3mm">${esc(g)}</h3>${table(rows, ['Function', 'What it does'])}`).join('')}
</section>

<section class="chapter">
  <span class="kicker">9 · ERROR HALL OF FAME</span>
  <h2>Errors that roast you <small>Real messages, produced by running each snippet. Every one says which line.</small></h2>
  <div class="errs">${errRows}</div>
</section>

<section class="chapter">
  <span class="kicker">10 · NORMAL PROGRAMS</span>
  <h2>Everyday programs <small>All ${basics.length} live in examples/basics. Output below is real.</small></h2>
  ${exampleSection(basics, false)}
</section>

<section class="chapter">
  <span class="kicker">11 · DSA</span>
  <h2>DSA in YaarLang <small>${dsa.length} classic problems from examples/dsa, with time complexity. Interview mein bolo: "Sir, YaarLang mein karu?"</small></h2>
  ${exampleSection(dsa, true)}
</section>

<section class="chapter">
  <span class="kicker">12 · CHEAT SHEET</span>
  <h2>One-page cheat sheet <small>Print it, stick it near your chai.</small></h2>
  <div class="cheat">
    ${[
      ['shuru karte hai … khatam tata bye bye', 'start / end of every program'],
      ['maan lo x = 5', 'new variable'],
      ['x = 6;  x += 1', 'change it'],
      ['chillao "a", b', 'print'],
      ['scene ye hai c { } ya phir d { } warna { }', 'if / else if / else'],
      ['jab tak hai jaan c { }', 'while'],
      ['har ek x mein list { }', 'for-each'],
      ['har ek i, x mein list { }', 'index + value (potli: key + value)'],
      ['har ek i mein 1 se 10 { }', 'range loop (inclusive)'],
      ['ginti karo (maan lo i = 0; i < n; i += 1) { }', 'C-style for'],
      ['chal nikal  ·  koi na', 'break · continue'],
      ['jugaad f(a, b) { le beta a + b }', 'function + return'],
      ['jugaad (x) { le beta x * 2 }', 'anonymous function'],
      ['pakka · nakko · khaali peeli', 'true · false · null'],
      ['aur · ya · !', 'and · or · not'],
      ['[1, 2, 3]   l[0]   l[-1]', 'list, first, last'],
      ['{ naam: "Raju" }   p.naam   p["naam"]', 'potli + access'],
      ['daal · nikaal', 'stack push · pop'],
      ['aage_daal · pehla_nikaal', 'queue front insert · dequeue'],
      ['line_lagao(l, cmp?)', 'sort'],
      ['kaato · ulta · dhundo · hai_kya · hatao', 'slice · reverse · index · contains · remove'],
      ['lambai · dabba(n, fill)', 'length · new list'],
      ['todo · jodo', 'split · join'],
      ['chaabiyan · maal', 'potli keys · values'],
      ['sabse_bada · sabse_chhota · anant', 'max · min · infinity'],
      ['neeche · upar · gol · jadd · positive_vibes', 'floor · ceil · round · sqrt · abs'],
      ['sankhya · shabd · kya_hai', 'to number · to string · type'],
      ['kismat(a, b) · batao("?")', 'random · input'],
      ['// comment   /* block */', 'comments'],
    ].map(([c, d]) => `<div><code>${esc(c)}</code><span>${esc(d)}</span></div>`).join('')}
  </div>
  <div class="end">
    <h2>Khatam, tata, bye bye</h2>
    <pre class="code">${hl('jab tak hai jaan pakka {\n  chillao "code karo"\n  chillao "chai piyo"\n  koi na\n}')}</pre>
    <p>Ab jao, kuch bada banao. And when the compiler roasts you — koi na.</p>
    <p class="small" style="color:#d9c6e6">YaarLang ${Y.version} · inspired by the desi toy-language wave (shoutout to Bhailang) · made with chai</p>
  </div>
</section>
</body></html>`;

// Emoji become slow Type 3 fonts in Chrome-made PDFs, so keep them out.
const EMOJI = /[ ]?[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}]/gu;
fs.writeFileSync(path.join(__dirname, 'guide.html'), html.replace(EMOJI, ''));
console.log('wrote docs/guide.html');

// ---------- PDF via headless Edge / Chrome
const browsers = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
];
const browser = browsers.find((b) => fs.existsSync(b));
if (!browser) { console.log('No Edge/Chrome found: open docs/guide.html and print it to PDF.'); process.exit(0); }
const pdf = path.join(ROOT, 'YaarLang-Launch-Guide.pdf');
execFileSync(browser, [
  '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--run-all-compositor-stages-before-draw',
  '--virtual-time-budget=8000', `--user-data-dir=${path.join(require('os').tmpdir(), 'yaar-pdf-profile')}`,
  `--print-to-pdf=${pdf}`, 'file:///' + path.join(__dirname, 'guide.html').replace(/\\/g, '/'),
], { stdio: 'ignore', timeout: 120000 });
console.log('wrote', path.relative(ROOT, pdf));
