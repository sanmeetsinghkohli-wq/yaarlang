#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const readline = require('readline');
const YaarLang = require('../src/yaarlang');

const color = process.stdout.isTTY
  ? { red: (s) => `\x1b[31m${s}\x1b[0m`, dim: (s) => `\x1b[2m${s}\x1b[0m`, yellow: (s) => `\x1b[33m${s}\x1b[0m`, green: (s) => `\x1b[32m${s}\x1b[0m` }
  : { red: (s) => s, dim: (s) => s, yellow: (s) => s, green: (s) => s };

// Synchronous line read from stdin, used by `batao` when running a file.
function readLineSync(prompt) {
  if (prompt) process.stdout.write(prompt);
  const buf = Buffer.alloc(1);
  let bytes = [];
  for (;;) {
    let n;
    try {
      n = fs.readSync(0, buf, 0, 1, null);
    } catch (e) {
      if (e.code === 'EAGAIN') continue;
      if (e.code === 'EOF') break;
      throw e;
    }
    if (n === 0) { if (bytes.length === 0) return null; break; }
    if (buf[0] === 10) break;
    bytes.push(buf[0]);
  }
  return Buffer.from(bytes).toString('utf8').replace(/\r$/, '');
}

function runFile(file) {
  let source;
  try {
    source = fs.readFileSync(file, 'utf8');
  } catch {
    console.error(color.red(`Bhai ye kya kar diya?! '${file}' naam ki file mili hi nahi. 404: file not found, dosti found.`));
    process.exit(1);
  }
  try {
    YaarLang.run(source, { output: (s) => console.log(s), input: readLineSync });
  } catch (e) {
    if (e instanceof YaarLang.YaarError) {
      console.error(color.red(e.message));
      process.exit(1);
    }
    throw e;
  }
}

// Rough check whether a REPL entry still has open brackets/strings.
function isIncomplete(src) {
  let depth = 0;
  let quote = null;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '/' && src[i + 1] === '/') { while (i < src.length && src[i] !== '\n') i++; continue; }
    if (c === '"' || c === "'") quote = c;
    else if ('({['.includes(c)) depth++;
    else if (')}]'.includes(c)) depth--;
  }
  return depth > 0;
}

function repl() {
  console.log(color.yellow(`YaarLang ${YaarLang.version} — toh chaliye shuru karte hai! 🎬`));
  console.log(color.dim("Code likho aur Enter dabao. '.help' madad ke liye, '.exit' ya 'khatam tata bye bye' se bahar.\n"));

  const session = YaarLang.createSession({
    output: (s) => console.log(s),
    input: () => { throw new YaarLang.YaarError("REPL mein 'batao' nahi chalta. File bana ke 'yaar file.yaar' se chalao."); },
  });
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, prompt: 'yaar> ' });
  let buffer = '';

  rl.prompt();
  rl.on('line', (line) => {
    const trimmed = line.trim();
    if (!buffer && (trimmed === '.exit' || trimmed === 'khatam tata bye bye')) { rl.close(); return; }
    if (!buffer && trimmed === '.help') {
      console.log([
        '  maan lo x = 5                          variable',
        '  chillao "hello", x                     print',
        '  scene ye hai x > 3 { } ya phir x > 1 { } warna { }',
        '  jab tak hai jaan x > 0 { x -= 1 }      while',
        '  har ek i mein 1 se 5 { }               for-each (range)',
        '  ginti karo (maan lo i = 0; i < 5; i += 1) { }',
        '  jugaad jodo(a, b) { le beta a + b }    function',
        '  chal nikal / koi na                    break / continue',
        '  pakka / nakko / khaali peeli           true / false / null',
        '  maan lo p = { naam: "Raju" }; p.naam   potli (dictionary)',
      ].join('\n'));
      rl.prompt();
      return;
    }

    buffer += (buffer ? '\n' : '') + line;
    if (isIncomplete(buffer)) { rl.setPrompt('....> '); rl.prompt(); return; }

    const src = buffer;
    buffer = '';
    rl.setPrompt('yaar> ');
    if (src.trim()) {
      try {
        const value = session.eval(src);
        if (value !== undefined && value !== null) console.log(color.green(YaarLang.stringify(value, true)));
      } catch (e) {
        if (e instanceof YaarLang.YaarError) console.log(color.red(e.message));
        else throw e;
      }
    }
    rl.prompt();
  });
  rl.on('close', () => { console.log(color.yellow('\nKhatam, tata, bye bye! 👋')); process.exit(0); });
}

const arg = process.argv[2];
if (!arg) repl();
else if (arg === '--help' || arg === '-h') {
  console.log('Usage:\n  yaar <file.yaar>   program chalao\n  yaar               REPL kholo');
} else if (arg === '--version' || arg === '-v') {
  console.log(YaarLang.version);
} else runFile(path.resolve(arg));
