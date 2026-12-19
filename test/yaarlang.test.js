'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { run, createSession, YaarError } = require('../src/yaarlang');

const prog = (body) => `shuru karte hai\n${body}\nkhatam tata bye bye`;
const out = (body, opts) => run(prog(body), opts);
const fails = (body, pattern) => assert.throws(() => out(body), (e) => e instanceof YaarError && pattern.test(e.message));

test('hello world and print with commas', () => {
  assert.deepEqual(out('chillao "Namaste"; chillao 1, pakka, nakko, khaali peeli'), ['Namaste', '1 pakka nakko khaali peeli']);
});

test('program needs start and end phrases', () => {
  assert.throws(() => run('chillao 1'), /shuru karte hai/);
  assert.throws(() => run('shuru karte hai chillao 1'), /khatam tata bye bye/);
  assert.throws(() => run('shuru karte hai khatam tata bye bye chillao 1'), /Picture khatam/);
});

test('phrases tolerate extra spaces', () => {
  assert.deepEqual(run('shuru   karte hai\n maan   lo x = 1\n chillao x\nkhatam tata  bye bye'), ['1']);
});

test('arithmetic and precedence', () => {
  assert.deepEqual(out('chillao 2 + 3 * 4, (2 + 3) * 4, 10 % 3, -2 * 3, 7 / 2'), ['14 20 1 -6 3.5']);
});

test('strings', () => {
  assert.deepEqual(out('maan lo s = "yaar"; chillao s + 1, s * 2, s[0], s[-1], lambai(s), ulta(s); chillao "a\\tb"'), ['yaar1 yaaryaar y r 4 raay', 'a\tb']);
  assert.deepEqual(out('chillao todo("a,b,c", ","), jodo([1, 2], "-"), todo("hi"), dhundo("chai", "ai"), hai_kya("chai", "ha")'), ['["a", "b", "c"] 1-2 ["h", "i"] 2 pakka']);
});

test('scene ye hai / ya phir / warna', () => {
  const src = (n) => `maan lo x = ${n}
    scene ye hai x > 10 { chillao "bada" } ya phir (x > 5) { chillao "beech" } warna { chillao "chhota" }`;
  assert.deepEqual(out(src(20)), ['bada']);
  assert.deepEqual(out(src(7)), ['beech']);
  assert.deepEqual(out(src(1)), ['chhota']);
});

test('jab tak hai jaan with chal nikal and koi na', () => {
  assert.deepEqual(out(`maan lo i = 0
    jab tak hai jaan pakka {
      i += 1
      scene ye hai i == 2 { koi na }
      scene ye hai i > 4 { chal nikal }
      chillao i
    }`), ['1', '3', '4']);
});

test('ginti karo, har ek, ranges and two-variable loops', () => {
  assert.deepEqual(out('ginti karo (maan lo i = 0; i < 3; i += 1) { chillao i }'), ['0', '1', '2']);
  assert.deepEqual(out('har ek c mein "ab" { chillao c }; har ek n mein 3 se 1 { chillao n }'), ['a', 'b', '3', '2', '1']);
  assert.deepEqual(out('har ek i, x mein ["a", "b"] { chillao i, x }'), ['0 a', '1 b']);
  assert.deepEqual(out('har ek k, v mein { a: 1, b: 2 } { chillao k, v }; har ek k mein { z: 0 } { chillao k }'), ['a 1', 'b 2', 'z']);
  assert.deepEqual(out('chillao 1 se 3 + 1'), ['[1, 2, 3, 4]']);
});

test('jugaad: functions, recursion, closures', () => {
  assert.deepEqual(out(`
    jugaad fact(n) { scene ye hai n <= 1 { le beta 1 } le beta n * fact(n - 1) }
    chillao fact(10)
    jugaad banao() { maan lo c = 0; le beta jugaad () { c += 1; le beta c } }
    maan lo f = banao(); f(); chillao f()
    jugaad kuch_nahi() { }
    chillao kuch_nahi()`), ['3628800', '2', 'khaali peeli']);
});

test('lists: stack, queue, slicing, sorting', () => {
  assert.deepEqual(out(`
    maan lo l = [1, 2, 3,]
    l[0] = 10; l[1] += 5
    daal(l, 4); aage_daal(l, 0)
    chillao l, nikaal(l), pehla_nikaal(l), l
    chillao kaato([1, 2, 3, 4], 1, 3), kaato([1, 2, 3], -1), hatao(l, 0), l
    chillao line_lagao([3, 1, 2]), line_lagao(["b", "a"]), line_lagao([1, 3, 2], jugaad (a, b) { le beta b - a })
    chillao dhundo([5, 6], 6), hai_kya([[1]], [1]), dabba(3, 0), [1] + [2]`),
  ['[0, 10, 7, 3, 4] 4 0 [10, 7, 3]', '[2, 3] [3] 10 [7, 3]', '[1, 2, 3] ["a", "b"] [3, 2, 1]', '1 pakka [0, 0, 0] [1, 2]']);
});

test('dabba copies list fill values (2D grids)', () => {
  assert.deepEqual(out('maan lo g = dabba(2, [0, 0]); g[0][1] = 5; chillao g'), ['[[0, 5], [0, 0]]']);
});

test('potli (dictionary)', () => {
  assert.deepEqual(out(`
    maan lo p = { naam: "Raju", "umar": 25, 1: "ek" }
    p.shehar = "Mumbai"; p["umar"] += 1
    chillao p.naam, p.umar, p[1], p.nahi_hai, lambai(p)
    chillao chaabiyan(p), hai_kya(p, "naam"), hatao(p, "naam"), hai_kya(p, "naam")
    chillao maal({ a: 1 }), { x: [1] } == { x: [1] }`),
  ['Raju 26 ek khaali peeli 4', '["naam", "umar", 1, "shehar"] pakka Raju nakko', '[1] pakka']);
});

test('truthiness and logical operators', () => {
  assert.deepEqual(out('chillao khaali peeli ya "default", 0 aur 5, 1 && 2, !pakka, ![] , ![0], !{}'), ['default 0 2 nakko pakka nakko pakka']);
});

test('maths helpers', () => {
  assert.deepEqual(out('chillao sabse_bada(3, 9, 2), sabse_chhota([4, 1]), neeche(2.7), upar(2.1), gol(2.5), positive_vibes(-4), jadd(16), anant, -anant'),
    ['9 1 2 3 3 4 4 anant -anant']);
  assert.deepEqual(out('chillao sankhya(" 42 ") + 1, shabd(5) + 5, kya_hai({}), kya_hai(lambai)'), ['43 55 potli jugaad']);
});

test('batao uses the input callback', () => {
  const answers = ['Raju'];
  assert.deepEqual(out('chillao "Hi " + batao("naam? ")', { input: () => answers.shift() }), ['Hi Raju']);
});

test('friendly meme errors', () => {
  fails('chillao x', /Kaun hai ye log/);
  fails('maan lo score = 1; chillao scor', /'score' toh nahi/);
  fails('print("hi")', /'chillao' bolte hain/);
  fails('chillao 1 / 0', /infinity nahi/);
  fails('maan lo a = 1; maan lo a = 2', /Seeta aur Geeta/);
  fails('y = 5', /Pehle 'maan lo y/);
  fails('chillao [1][5]', /bahar hai/);
  fails('chillao 5 - "a"', /sirf sankhya/);
  fails('chillao 5 < "a"', /Apples aur aam/);
  fails('maan lo x = 3; x()', /'x' koi jugaad/);
  fails('jugaad f(a) { }; f(1, 2)', /1 cheez\(ein\) chahiye thi/);
  fails('chal nikal', /kisi loop mein ho hi nahi/);
  fails('le beta 1', /kisko de rahe ho/);
  fails('scene ye hai pakka { chillao 1', /Darwaza khula/);
  fails('chillao "oops', /Closing quote/);
  fails('jab tak hai jaan pakka { }', /Picture abhi baaki hai/);
  fails('jugaad f(n) { le beta f(n + 1) }; f(0)', /dimaag ka dahi/);
  fails('nikaal([])', /hawa/);
  fails('line_lagao([1, "a"])', /Apples aur aam/);
  fails('warna { }', /akela aa gaya/);
});

test('error messages carry line numbers', () => {
  try {
    run('shuru karte hai\nmaan lo a = 1\n\nchillao b\nkhatam tata bye bye');
    assert.fail('should throw');
  } catch (e) {
    assert.equal(e.line, 4);
  }
});

test('REPL session keeps state and returns expression values', () => {
  const s = createSession({ output: () => {} });
  assert.equal(s.eval('maan lo x = 2'), undefined);
  assert.equal(s.eval('x * 21'), 42);
  assert.equal(s.eval('maan lo x = 5'), undefined);
  assert.equal(s.eval('x'), 5);
});

test('every example program runs (except the deliberate error demo)', () => {
  const root = path.join(__dirname, '..', 'examples');
  for (const dir of ['basics', 'dsa']) {
    for (const f of fs.readdirSync(path.join(root, dir))) {
      const src = fs.readFileSync(path.join(root, dir, f), 'utf8');
      if (f.includes('oops')) assert.throws(() => run(src), YaarError);
      else assert.doesNotThrow(() => run(src, { input: () => null }), `${dir}/${f}`);
    }
  }
});
