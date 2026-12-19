/*
 * YaarLang 2.0 — the meme programming language. DSA bhi, masti bhi.
 * Lexer -> Parser (AST) -> tree-walking Interpreter.
 * Works in Node (require) and in the browser (window.YaarLang).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.YaarLang = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ---------------------------------------------------------------- errors

  class YaarError extends Error {
    constructor(message, line) {
      super(line ? `Bhai ye kya kar diya?! (line ${line}) ${message}` : `Bhai ye kya kar diya?! ${message}`);
      this.name = 'YaarError';
      this.line = line || null;
      this.plain = message;
    }
  }

  class BreakSignal { constructor(line) { this.line = line; } }
  class ContinueSignal { constructor(line) { this.line = line; } }
  class ReturnSignal { constructor(value, line) { this.value = value; this.line = line; } }

  // ---------------------------------------------------------------- keywords

  // Multi-word meme phrases -> token type.
  const PHRASE_LIST = [
    ['shuru karte hai', 'START'],
    ['khatam tata bye bye', 'END'],
    ['maan lo', 'LET'],
    ['scene ye hai', 'IF'],
    ['ya phir', 'ELIF'],
    ['jab tak hai jaan', 'WHILE'],
    ['har ek', 'FOREACH'],
    ['ginti karo', 'FOR'],
    ['chal nikal', 'BREAK'],
    ['koi na', 'CONTINUE'],
    ['le beta', 'RETURN'],
    ['khaali peeli', 'NULL'],
  ];
  const PHRASES = {};
  for (const [text, type] of PHRASE_LIST) {
    const words = text.split(' ');
    (PHRASES[words[0]] = PHRASES[words[0]] || []).push({ rest: words.slice(1), type });
  }
  for (const k in PHRASES) PHRASES[k].sort((a, b) => b.rest.length - a.rest.length);

  const KEYWORDS = {
    chillao: 'PRINT', warna: 'ELSE', mein: 'IN', jugaad: 'FUNC',
    pakka: 'TRUE', nakko: 'FALSE', aur: 'AND', ya: 'OR', se: 'RANGE',
  };

  const TOKEN_TEXT = { EOF: 'file ka end' };
  for (const [text, type] of PHRASE_LIST) TOKEN_TEXT[type] = text;
  for (const [word, type] of Object.entries(KEYWORDS)) TOKEN_TEXT[type] = word;

  const TWO_CHAR_OPS = ['==', '!=', '<=', '>=', '&&', '||', '+=', '-=', '*=', '/=', '%='];
  const ONE_CHAR_OPS = '+-*/%<>=!(){}[],;:.';

  const isDigit = (c) => c >= '0' && c <= '9';
  const isIdentStart = (c) => (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || c === '_';
  const isIdentPart = (c) => isIdentStart(c) || isDigit(c);

  // ---------------------------------------------------------------- lexer

  function tokenize(src) {
    const tokens = [];
    let i = 0;
    let line = 1;
    const push = (type, value, ln = line) => tokens.push({ type, value, line: ln });

    // Reads the identifier word starting at j (after spaces/tabs). Returns [word, end].
    const wordAt = (j) => {
      while (src[j] === ' ' || src[j] === '\t') j++;
      const s = j;
      while (j < src.length && isIdentPart(src[j])) j++;
      return [src.slice(s, j), j];
    };

    while (i < src.length) {
      const c = src[i];

      if (c === '\n') { line++; i++; continue; }
      if (c === ' ' || c === '\t' || c === '\r') { i++; continue; }

      if (c === '/' && src[i + 1] === '/') {
        while (i < src.length && src[i] !== '\n') i++;
        continue;
      }
      if (c === '/' && src[i + 1] === '*') {
        const start = line;
        i += 2;
        while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) {
          if (src[i] === '\n') line++;
          i++;
        }
        if (i >= src.length) throw new YaarError("'/*' wala comment kabhi band hi nahi hua. '*/' lagao.", start);
        i += 2;
        continue;
      }

      if (isDigit(c)) {
        const start = i;
        while (isDigit(src[i] || '')) i++;
        if (src[i] === '.' && isDigit(src[i + 1] || '')) {
          i++;
          while (isDigit(src[i] || '')) i++;
        }
        push('NUMBER', parseFloat(src.slice(start, i)));
        continue;
      }

      if (c === '"' || c === "'") {
        const quote = c;
        const start = line;
        i++;
        let out = '';
        while (i < src.length && src[i] !== quote) {
          if (src[i] === '\n') throw new YaarError('String adhoori chhod di? Closing quote missing hai.', start);
          if (src[i] === '\\') {
            const esc = src[i + 1];
            out += { n: '\n', t: '\t', '"': '"', "'": "'", '\\': '\\' }[esc] ?? esc;
            i += 2;
          } else {
            out += src[i++];
          }
        }
        if (i >= src.length) throw new YaarError('String adhoori chhod di? Closing quote missing hai.', start);
        i++;
        push('STRING', out, start);
        continue;
      }

      if (isIdentStart(c)) {
        const [word, end] = wordAt(i);
        let matched = false;
        for (const cand of PHRASES[word] || []) {
          let j = end;
          let ok = true;
          for (const w of cand.rest) {
            const [next, e] = wordAt(j);
            if (next !== w) { ok = false; break; }
            j = e;
          }
          if (ok) {
            push(cand.type, TOKEN_TEXT[cand.type]);
            i = j;
            matched = true;
            break;
          }
        }
        if (matched) continue;
        i = end;
        if (KEYWORDS[word]) push(KEYWORDS[word], word);
        else push('IDENT', word);
        continue;
      }

      const two = src.slice(i, i + 2);
      if (TWO_CHAR_OPS.includes(two)) { push(two, two); i += 2; continue; }
      if (ONE_CHAR_OPS.includes(c)) { push(c, c); i++; continue; }

      throw new YaarError(`Yeh '${c}' kya hai? Ye character toh syllabus mein tha hi nahi.`, line);
    }
    push('EOF', null);
    return tokens;
  }

  // ---------------------------------------------------------------- parser

  function describe(tok) {
    if (tok.type === 'STRING') return `"${tok.value}"`;
    if (tok.type === 'NUMBER') return String(tok.value);
    if (tok.type === 'IDENT') return tok.value;
    return TOKEN_TEXT[tok.type] || tok.type;
  }

  class Parser {
    constructor(tokens) { this.t = tokens; this.p = 0; }

    peek(o = 0) { return this.t[Math.min(this.p + o, this.t.length - 1)]; }
    check(type) { return this.peek().type === type; }
    match(...types) {
      if (types.includes(this.peek().type)) return this.t[this.p++];
      return null;
    }
    expect(type, msg) {
      const tok = this.match(type);
      if (tok) return tok;
      const got = this.peek();
      throw new YaarError(msg || `Yahan '${TOKEN_TEXT[type] || type}' aana tha, par '${describe(got)}' aa gaya. Plot twist!`, got.line);
    }
    semi() { this.match(';'); }

    program() {
      if (!this.match('START')) {
        throw new YaarError("Har program 'shuru karte hai' se shuru hota hai. Bina intro ke koi video dekhta hai kya?", this.peek().line);
      }
      const body = [];
      while (!this.check('END')) {
        if (this.check('EOF')) throw new YaarError("'khatam tata bye bye' bolna bhool gaye! Bina bye bole koi jaata hai kya?", this.peek().line);
        body.push(this.statement());
      }
      this.match('END');
      if (!this.check('EOF')) {
        throw new YaarError("'khatam tata bye bye' ke baad bhi code? Picture khatam ho gayi, ghar jao.", this.peek().line);
      }
      return { type: 'Program', body };
    }

    snippet() {
      const body = [];
      this.match('START');
      while (!this.check('EOF') && !this.check('END')) body.push(this.statement());
      this.match('END');
      return { type: 'Program', body };
    }

    statement() {
      const tok = this.peek();
      switch (tok.type) {
        case 'LET': { const d = this.varDecl(); this.semi(); return d; }
        case 'PRINT': {
          this.p++;
          const args = [];
          if (!this.check(';') && !this.check('}') && !this.check('END') && !this.check('EOF')) {
            args.push(this.expression());
            while (this.match(',')) args.push(this.expression());
          }
          this.semi();
          return { type: 'Print', args, line: tok.line };
        }
        case 'IF': return this.ifStmt();
        case 'WHILE': {
          this.p++;
          const test = this.expression();
          const body = this.block("'jab tak hai jaan' ke baad { } wala block chahiye.");
          return { type: 'While', test, body, line: tok.line };
        }
        case 'FOREACH': return this.forEach();
        case 'FOR': return this.forStmt();
        case 'FUNC':
          if (this.peek(1).type === 'IDENT') return this.funcDecl();
          break;
        case 'RETURN': {
          this.p++;
          let value = null;
          if (!this.check(';') && !this.check('}') && !this.check('EOF')) value = this.expression();
          this.semi();
          return { type: 'Return', value, line: tok.line };
        }
        case 'BREAK': this.p++; this.semi(); return { type: 'Break', line: tok.line };
        case 'CONTINUE': this.p++; this.semi(); return { type: 'Continue', line: tok.line };
        case '{': return this.block();
        case ';': this.p++; return { type: 'Empty', line: tok.line };
        case 'ELSE':
        case 'ELIF':
          throw new YaarError(`'${TOKEN_TEXT[tok.type]}' akela aa gaya? Pehle 'scene ye hai' toh bolo.`, tok.line);
        case 'START':
          throw new YaarError("'shuru karte hai' ek hi baar, sabse upar. Intro baar baar nahi chalta.", tok.line);
        case 'END':
          throw new YaarError("'khatam tata bye bye' sirf program ke bilkul end mein aata hai.", tok.line);
      }
      const expr = this.expression();
      this.semi();
      return { type: 'ExprStmt', expr, line: tok.line };
    }

    varDecl() {
      const tok = this.expect('LET');
      const name = this.expect('IDENT', "'maan lo' ke baad naam do, jaise: maan lo umar = 21").value;
      let init = null;
      if (this.match('=')) init = this.expression();
      return { type: 'VarDecl', name, init, line: tok.line };
    }

    ifStmt() {
      const tok = this.match('IF', 'ELIF');
      const test = this.expression();
      const then = this.block("'scene ye hai' ke baad { } wala block chahiye, jaise: scene ye hai x > 5 { ... }");
      let alt = null;
      if (this.check('ELIF')) {
        alt = this.ifStmt();
      } else if (this.match('ELSE')) {
        alt = this.check('IF') ? this.ifStmt() : this.block("'warna' ke baad { } wala block chahiye.");
      }
      return { type: 'If', test, then, else: alt, line: tok.line };
    }

    forEach() {
      const tok = this.expect('FOREACH');
      const first = this.expect('IDENT', "'har ek' ke baad variable ka naam do, jaise: har ek x mein list { }").value;
      let second = null;
      if (this.match(',')) second = this.expect('IDENT', "Comma ke baad doosra naam do: har ek i, x mein list { }").value;
      this.expect('IN', "'har ek x' ke baad 'mein' bolo: har ek x mein list { }");
      const iterable = this.expression();
      const body = this.block("'har ek ... mein ...' ke baad { } wala block chahiye.");
      return { type: 'ForEach', names: second ? [first, second] : [first], iterable, body, line: tok.line };
    }

    forStmt() {
      const tok = this.expect('FOR');
      this.expect('(', "'ginti karo' ke baad bracket: ginti karo (maan lo i = 0; i < 5; i += 1) { }");
      let init = null;
      if (this.check('LET')) init = this.varDecl();
      else if (!this.check(';')) init = { type: 'ExprStmt', expr: this.expression(), line: tok.line };
      this.expect(';');
      const test = this.check(';') ? null : this.expression();
      this.expect(';');
      const update = this.check(')') ? null : this.expression();
      this.expect(')');
      const body = this.block("'ginti karo (...)' ke baad { } wala block chahiye.");
      return { type: 'For', init, test, update, body, line: tok.line };
    }

    funcDecl() {
      const tok = this.expect('FUNC');
      const name = this.expect('IDENT').value;
      const { params, body } = this.funcRest();
      return { type: 'FuncDecl', name, params, body, line: tok.line };
    }

    funcRest() {
      this.expect('(', "Jugaad ke naam ke baad ( ) mein parameters do, jaise: jugaad jodo(a, b) { ... }");
      const params = [];
      if (!this.check(')')) {
        do { params.push(this.expect('IDENT', 'Parameter ka naam chahiye.').value); } while (this.match(','));
      }
      this.expect(')');
      const body = this.block('Jugaad ki body { } mein likho.');
      return { params, body };
    }

    block(msg) {
      const open = this.expect('{', msg);
      const body = [];
      while (!this.check('}')) {
        if (this.check('EOF') || this.check('END')) {
          throw new YaarError(`Line ${open.line} pe '{' khola tha, par '}' band karna bhool gaye. Darwaza khula chhod diya!`, open.line);
        }
        body.push(this.statement());
      }
      this.expect('}');
      return { type: 'Block', body, line: open.line };
    }

    // ---- expressions (lowest -> highest precedence)

    expression() { return this.assignment(); }

    assignment() {
      const left = this.or();
      const op = this.match('=', '+=', '-=', '*=', '/=', '%=');
      if (op) {
        if (left.type !== 'Ident' && left.type !== 'Index') {
          throw new YaarError('Value sirf variable, list[index] ya potli.chaabi mein daal sakte ho.', op.line);
        }
        const value = this.assignment();
        return { type: 'Assign', op: op.type, target: left, value, line: op.line };
      }
      return left;
    }

    or() {
      let left = this.and();
      let op;
      while ((op = this.match('OR', '||'))) left = { type: 'Logical', op: 'or', left, right: this.and(), line: op.line };
      return left;
    }

    and() {
      let left = this.equality();
      let op;
      while ((op = this.match('AND', '&&'))) left = { type: 'Logical', op: 'and', left, right: this.equality(), line: op.line };
      return left;
    }

    binaryLevel(next, ops) {
      let left = next();
      let op;
      while ((op = this.match(...ops))) left = { type: 'Binary', op: op.type, left, right: next(), line: op.line };
      return left;
    }
    equality() { return this.binaryLevel(() => this.comparison(), ['==', '!=']); }
    comparison() { return this.binaryLevel(() => this.range(), ['<', '>', '<=', '>=']); }
    range() {
      const left = this.term();
      const op = this.match('RANGE');
      if (op) return { type: 'Range', from: left, to: this.term(), line: op.line };
      return left;
    }
    term() { return this.binaryLevel(() => this.factor(), ['+', '-']); }
    factor() { return this.binaryLevel(() => this.unary(), ['*', '/', '%']); }

    unary() {
      const op = this.match('!', '-');
      if (op) return { type: 'Unary', op: op.type, operand: this.unary(), line: op.line };
      return this.postfix();
    }

    postfix() {
      let expr = this.primary();
      for (;;) {
        let tok;
        if ((tok = this.match('('))) {
          const args = [];
          if (!this.check(')')) {
            do { args.push(this.expression()); } while (this.match(','));
          }
          this.expect(')', "Function call ka ')' band karna bhool gaye.");
          expr = { type: 'Call', callee: expr, args, line: tok.line };
        } else if ((tok = this.match('['))) {
          const index = this.expression();
          this.expect(']', "Index ka ']' band karo.");
          expr = { type: 'Index', object: expr, index, line: tok.line };
        } else if ((tok = this.match('.'))) {
          const name = this.expect('IDENT', "'.' ke baad chaabi ka naam do, jaise: dost.naam").value;
          expr = { type: 'Index', object: expr, index: { type: 'Literal', value: name, line: tok.line }, line: tok.line };
        } else break;
      }
      return expr;
    }

    primary() {
      const tok = this.peek();
      switch (tok.type) {
        case 'NUMBER': case 'STRING': this.p++; return { type: 'Literal', value: tok.value, line: tok.line };
        case 'TRUE': this.p++; return { type: 'Literal', value: true, line: tok.line };
        case 'FALSE': this.p++; return { type: 'Literal', value: false, line: tok.line };
        case 'NULL': this.p++; return { type: 'Literal', value: null, line: tok.line };
        case 'IDENT': this.p++; return { type: 'Ident', name: tok.value, line: tok.line };
        case '(': {
          this.p++;
          const e = this.expression();
          this.expect(')', "Bracket khola tha, ')' se band bhi karo.");
          return e;
        }
        case '[': {
          this.p++;
          const items = [];
          while (!this.check(']')) {
            items.push(this.expression());
            if (!this.match(',')) break;
          }
          this.expect(']', "List ka ']' band karna bhool gaye.");
          return { type: 'List', items, line: tok.line };
        }
        case '{': {
          // potli (dictionary) literal: { naam: "Raju", "umar": 25 }
          this.p++;
          const entries = [];
          while (!this.check('}')) {
            const k = this.peek();
            let key;
            if (k.type === 'IDENT' || k.type === 'STRING' || k.type === 'NUMBER') { this.p++; key = { type: 'Literal', value: k.value, line: k.line }; }
            else if (k.type === '[') { this.p++; key = this.expression(); this.expect(']'); }
            else throw new YaarError(`Potli ki chaabi naam, shabd ya number hoti hai — '${describe(k)}' nahi.`, k.line);
            this.expect(':', "Potli mein chaabi ke baad ':' lagao, jaise: { naam: \"Raju\" }");
            entries.push([key, this.expression()]);
            if (!this.match(',')) break;
          }
          this.expect('}', "Potli ka '}' band karna bhool gaye.");
          return { type: 'Map', entries, line: tok.line };
        }
        case 'FUNC': {
          this.p++;
          const { params, body } = this.funcRest();
          return { type: 'Func', name: null, params, body, line: tok.line };
        }
      }
      throw new YaarError(`'${describe(tok)}' yahan kya kar raha hai? Yahan koi value ya variable aana tha.`, tok.line);
    }
  }

  // ---------------------------------------------------------------- values

  function typeName(v) {
    if (v === null || v === undefined) return 'khaali peeli';
    if (typeof v === 'number') return 'sankhya';
    if (typeof v === 'string') return 'shabd';
    if (typeof v === 'boolean') return 'pakka-nakko';
    if (Array.isArray(v)) return 'list';
    if (v instanceof Map) return 'potli';
    if (v.kind === 'fn' || v.kind === 'builtin') return 'jugaad';
    return 'pata nahi';
  }

  function truthy(v) {
    if (v === null || v === undefined || v === false || v === 0 || v === '' || Number.isNaN(v)) return false;
    if (Array.isArray(v)) return v.length > 0;
    if (v instanceof Map) return v.size > 0;
    return true;
  }

  function stringify(v, nested = false, seen = new Set()) {
    if (v === null || v === undefined) return 'khaali peeli';
    if (v === true) return 'pakka';
    if (v === false) return 'nakko';
    if (typeof v === 'number') {
      if (v === Infinity) return 'anant';
      if (v === -Infinity) return '-anant';
      return Object.is(v, -0) ? '0' : String(v);
    }
    if (typeof v === 'string') return nested ? JSON.stringify(v) : v;
    if (Array.isArray(v) || v instanceof Map) {
      if (seen.has(v)) return '[...]';
      seen.add(v);
      const s = Array.isArray(v)
        ? '[' + v.map((x) => stringify(x, true, seen)).join(', ') + ']'
        : '{' + [...v].map(([k, x]) => `${stringify(k, true, seen)}: ${stringify(x, true, seen)}`).join(', ') + '}';
      seen.delete(v);
      return s;
    }
    if (v.kind === 'fn' || v.kind === 'builtin') return `<jugaad ${v.name || 'bina-naam'}>`;
    return String(v);
  }

  function equals(a, b) {
    if (a === b) return true;
    if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => equals(x, b[i]));
    if (a instanceof Map && b instanceof Map) {
      if (a.size !== b.size) return false;
      for (const [k, v] of a) if (!b.has(k) || !equals(v, b.get(k))) return false;
      return true;
    }
    return false;
  }

  function levenshtein(a, b) {
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
    }
    return dp[a.length][b.length];
  }

  // English (and old-habit) words -> the YaarLang way.
  const ENGLISH_HINTS = {
    print: 'chillao', console: 'chillao', echo: 'chillao', printf: 'chillao', cout: 'chillao',
    let: 'maan lo', var: 'maan lo', const: 'maan lo', int: 'maan lo',
    if: 'scene ye hai', else: 'warna', elif: 'ya phir', while: 'jab tak hai jaan', for: 'ginti karo / har ek',
    function: 'jugaad', def: 'jugaad', fn: 'jugaad', func: 'jugaad', return: 'le beta',
    break: 'chal nikal', continue: 'koi na', true: 'pakka', false: 'nakko', True: 'pakka', False: 'nakko',
    null: 'khaali peeli', None: 'khaali peeli', nil: 'khaali peeli', undefined: 'khaali peeli',
    and: 'aur', or: 'ya', not: '!', input: 'batao', len: 'lambai', length: 'lambai',
    push: 'daal', append: 'daal', pop: 'nikaal', sort: 'line_lagao', range: 'se (jaise 1 se 10)',
    reverse: 'ulta', split: 'todo', join: 'jodo', keys: 'chaabiyan', abs: 'positive_vibes',
    min: 'sabse_chhota', max: 'sabse_bada', floor: 'neeche', ceil: 'upar', sqrt: 'jadd', Infinity: 'anant',
  };

  // ---------------------------------------------------------------- environment

  class Env {
    constructor(parent = null, loose = false) {
      this.vars = new Map();
      this.parent = parent;
      this.loose = loose;
    }
    define(name, value, line) {
      if (this.vars.has(name) && !this.loose) {
        throw new YaarError(`'${name}' toh pehle se hai! Same naam, double role? Yeh Seeta aur Geeta nahi hai. Badalna hai toh bina 'maan lo' ke '${name} = ...' likho.`, line);
      }
      this.vars.set(name, value);
    }
    find(name) {
      for (let e = this; e; e = e.parent) if (e.vars.has(name)) return e;
      return null;
    }
    get(name, line) {
      const e = this.find(name);
      if (!e) throw this.unknown(name, line);
      return e.vars.get(name);
    }
    assign(name, value, line) {
      const e = this.find(name);
      if (!e) throw new YaarError(`'${name}' kaun hai? Pehle 'maan lo ${name} = ...' se introduce karao, phir badalna.`, line);
      e.vars.set(name, value);
    }
    names() {
      const all = new Set();
      for (let e = this; e; e = e.parent) for (const k of e.vars.keys()) all.add(k);
      return [...all];
    }
    unknown(name, line) {
      if (Object.prototype.hasOwnProperty.call(ENGLISH_HINTS, name)) {
        return new YaarError(`'${name}'? Angrezi mein mat bol, yahan '${ENGLISH_HINTS[name]}' bolte hain.`, line);
      }
      let best = null;
      let bestD = Infinity;
      for (const n of this.names()) {
        const d = levenshtein(name, n);
        if (d < bestD) { bestD = d; best = n; }
      }
      const hint = best && bestD <= Math.max(1, Math.floor(name.length / 3)) ? ` Kahin '${best}' toh nahi bolna tha?` : '';
      return new YaarError(`'${name}'? Kaun hai ye log? Kahan se aate hain?${hint}`, line);
    }
  }

  // ---------------------------------------------------------------- interpreter

  class Interpreter {
    constructor(options = {}) {
      this.out = options.output || ((s) => console.log(s));
      this.input = options.input || null;
      this.maxSteps = options.maxSteps || 10_000_000;
      this.maxDepth = options.maxDepth || 900;
      this.steps = 0;
      this.depth = 0;
      this.builtins = new Env();
      this.globals = new Env(this.builtins, !!options.repl);
      this.installBuiltins();
    }

    installBuiltins() {
      const def = (name, arity, fn) => this.builtins.define(name, { kind: 'builtin', name, arity, fn });
      const num = (f, v, line) => {
        if (typeof v !== 'number') throw new YaarError(`'${f}' ko sankhya (number) chahiye, par ${typeName(v)} mila.`, line);
        return v;
      };
      const int = (f, v, line) => {
        if (!Number.isInteger(num(f, v, line))) throw new YaarError(`'${f}' ko poora number chahiye, ${v} nahi.`, line);
        return v;
      };
      const list = (f, v, line) => {
        if (!Array.isArray(v)) throw new YaarError(`'${f}' ko list chahiye, par ${typeName(v)} mila.`, line);
        return v;
      };
      const potli = (f, v, line) => {
        if (!(v instanceof Map)) throw new YaarError(`'${f}' ko potli chahiye, par ${typeName(v)} mila.`, line);
        return v;
      };
      const str = (f, v, line) => {
        if (typeof v !== 'string') throw new YaarError(`'${f}' ko shabd (string) chahiye, par ${typeName(v)} mila.`, line);
        return v;
      };
      const seq = (f, v, line) => {
        if (typeof v !== 'string' && !Array.isArray(v)) throw new YaarError(`'${f}' sirf list ya shabd pe chalta hai, ${typeName(v)} pe nahi.`, line);
        return v;
      };
      const numbers = (f, args, line) => {
        const xs = args.length === 1 && Array.isArray(args[0]) ? args[0] : args;
        if (xs.length === 0) throw new YaarError(`'${f}' ko kam se kam ek number toh do. Khaali haath kya dhundu?`, line);
        xs.forEach((x) => num(f, x, line));
        return xs;
      };

      this.builtins.define('anant', Infinity);

      // --- general
      def('lambai', [1], ([v], line) => {
        if (typeof v === 'string' || Array.isArray(v)) return v.length;
        if (v instanceof Map) return v.size;
        throw new YaarError(`'lambai' sirf shabd, list ya potli ki hoti hai, ${typeName(v)} ki nahi.`, line);
      });
      def('kya_hai', [1], ([v]) => typeName(v));
      def('shabd', [1], ([v]) => stringify(v));
      def('sankhya', [1], ([v], line) => {
        const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v.trim()) : NaN;
        if (Number.isNaN(n)) throw new YaarError(`${stringify(v, true)} ko number nahi bana sakte. Ye toh 'Rasode mein kaun tha' jaisa confusing hai.`, line);
        return n;
      });
      def('batao', [0, 1], (args, line) => {
        if (!this.input) throw new YaarError("Yahan 'batao' (input) chal nahi sakta.", line);
        const answer = this.input(args.length ? stringify(args[0]) : '');
        return answer === null || answer === undefined ? null : String(answer);
      });

      // --- lists: stack & queue
      def('daal', [2], ([l, x], line) => { list('daal', l, line).push(x); return l; });
      def('nikaal', [1], ([l], line) => {
        if (list('nikaal', l, line).length === 0) throw new YaarError('Khaali list se kya nikaaloge? Andar toh hawa hai.', line);
        return l.pop();
      });
      def('aage_daal', [2], ([l, x], line) => { list('aage_daal', l, line).unshift(x); return l; });
      def('pehla_nikaal', [1], ([l], line) => {
        if (list('pehla_nikaal', l, line).length === 0) throw new YaarError('Khaali queue se kya nikaaloge? Line mein koi hai hi nahi.', line);
        return l.shift();
      });
      def('dabba', [1, 2], ([n, fill = null], line) => {
        int('dabba', n, line);
        if (n < 0 || n > 10_000_000) throw new YaarError('Itna bada dabba? Godown chahiye uske liye.', line);
        return Array.from({ length: n }, () => (Array.isArray(fill) ? fill.slice() : fill instanceof Map ? new Map(fill) : fill));
      });
      def('line_lagao', [1, 2], ([l, cmp], line) => {
        list('line_lagao', l, line);
        if (cmp !== undefined) {
          return l.sort((a, b) => {
            const r = this.call(cmp, [a, b], line, 'compare');
            if (typeof r === 'boolean') return r ? -1 : 1;
            if (typeof r !== 'number') throw new YaarError("'line_lagao' ka compare jugaad number (ya pakka/nakko) lautaye.", line);
            return r;
          });
        }
        const allNum = l.every((x) => typeof x === 'number');
        const allStr = l.every((x) => typeof x === 'string');
        if (!allNum && !allStr) throw new YaarError('Line mein sab ek jaise hone chahiye — sab number ya sab shabd. Apples aur aam ek line mein nahi lagte.', line);
        return allNum ? l.sort((a, b) => a - b) : l.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
      });
      def('ulta', [1], ([v], line) => {
        seq('ulta', v, line);
        return typeof v === 'string' ? [...v].reverse().join('') : v.slice().reverse();
      });
      def('kaato', [2, 3], ([v, a, b], line) => {
        seq('kaato', v, line);
        int('kaato', a, line);
        if (b !== undefined) int('kaato', b, line);
        return v.slice(a, b);
      });
      def('dhundo', [2], ([v, x], line) => {
        if (typeof v === 'string') return v.indexOf(str('dhundo', x, line));
        list('dhundo', v, line);
        return v.findIndex((y) => equals(x, y));
      });
      def('hai_kya', [2], ([v, x], line) => {
        if (v instanceof Map) return v.has(x);
        if (typeof v === 'string') return v.includes(str('hai_kya', x, line));
        if (Array.isArray(v)) return v.some((y) => equals(x, y));
        throw new YaarError(`'hai_kya' list, shabd ya potli mein dhundta hai, ${typeName(v)} mein nahi.`, line);
      });
      def('hatao', [2], ([v, k], line) => {
        if (v instanceof Map) { const had = v.get(k); v.delete(k); return had === undefined ? null : had; }
        list('hatao', v, line);
        int('hatao', k, line);
        const i = k < 0 ? v.length + k : k;
        if (i < 0 || i >= v.length) throw new YaarError(`Index ${k} pe kuch hai hi nahi, kya hataun?`, line);
        return v.splice(i, 1)[0];
      });
      def('jodo', [1, 2], ([l, sep = ''], line) => list('jodo', l, line).map((x) => stringify(x)).join(str('jodo', sep, line)));
      def('todo', [1, 2], ([s, sep = ''], line) => str('todo', s, line).split(str('todo', sep, line)));

      // --- potli (dictionary)
      def('chaabiyan', [1], ([m], line) => [...potli('chaabiyan', m, line).keys()]);
      def('maal', [1], ([m], line) => [...potli('maal', m, line).values()]);

      // --- maths
      def('sabse_chhota', null, (args, line) => Math.min(...numbers('sabse_chhota', args, line)));
      def('sabse_bada', null, (args, line) => Math.max(...numbers('sabse_bada', args, line)));
      def('neeche', [1], ([v], line) => Math.floor(num('neeche', v, line)));
      def('upar', [1], ([v], line) => Math.ceil(num('upar', v, line)));
      def('gol', [1], ([v], line) => Math.round(num('gol', v, line)));
      def('positive_vibes', [1], ([v], line) => Math.abs(num('positive_vibes', v, line)));
      def('jadd', [1], ([v], line) => {
        if (num('jadd', v, line) < 0) throw new YaarError('Negative ka square root? Itna imaginary mat socho.', line);
        return Math.sqrt(v);
      });
      def('kismat', [2], ([a, b], line) => {
        num('kismat', a, line); num('kismat', b, line);
        const lo = Math.ceil(Math.min(a, b));
        const hi = Math.floor(Math.max(a, b));
        return lo + Math.floor(Math.random() * (hi - lo + 1));
      });
    }

    tick(line) {
      if (++this.steps > this.maxSteps) {
        throw new YaarError("Ye loop toh 'Picture abhi baaki hai mere dost' ho gaya — khatam hi nahi ho raha! Infinite loop?", line);
      }
    }

    runProgram(program) {
      let last;
      try {
        for (const stmt of program.body) last = this.execute(stmt, this.globals);
      } catch (e) {
        if (e instanceof BreakSignal) throw new YaarError("'chal nikal' kahan se? Tum toh kisi loop mein ho hi nahi.", e.line);
        if (e instanceof ContinueSignal) throw new YaarError("'koi na' sirf loop ke andar chalta hai.", e.line);
        if (e instanceof ReturnSignal) throw new YaarError("'le beta' kisko de rahe ho? Ye sirf jugaad (function) ke andar chalta hai.", e.line);
        if (e instanceof RangeError) throw new YaarError('Itna recursion? Mere dimaag ka dahi ho gaya! Base case bhool toh nahi gaye?');
        throw e;
      }
      return last;
    }

    execBlock(body, env) {
      for (const stmt of body) this.execute(stmt, env);
    }

    execute(node, env) {
      this.tick(node.line);
      switch (node.type) {
        case 'Empty':
          return undefined;
        case 'VarDecl':
          env.define(node.name, node.init ? this.evaluate(node.init, env) : null, node.line);
          return undefined;
        case 'Print':
          this.out(node.args.map((a) => stringify(this.evaluate(a, env))).join(' '));
          return undefined;
        case 'ExprStmt': {
          const v = this.evaluate(node.expr, env);
          return node.expr.type === 'Assign' ? undefined : v;
        }
        case 'Block':
          this.execBlock(node.body, new Env(env));
          return undefined;
        case 'If':
          if (truthy(this.evaluate(node.test, env))) this.execute(node.then, env);
          else if (node.else) this.execute(node.else, env);
          return undefined;
        case 'While':
          while (truthy(this.evaluate(node.test, env))) {
            if (this.loopBody(node.body, env)) break;
          }
          return undefined;
        case 'For': {
          const loopEnv = new Env(env);
          if (node.init) this.execute(node.init, loopEnv);
          while (!node.test || truthy(this.evaluate(node.test, loopEnv))) {
            if (this.loopBody(node.body, loopEnv)) break;
            if (node.update) this.evaluate(node.update, loopEnv);
          }
          return undefined;
        }
        case 'ForEach': {
          const it = this.evaluate(node.iterable, env);
          let pairs;
          if (Array.isArray(it)) pairs = it.map((x, i) => [i, x]);
          else if (typeof it === 'string') pairs = [...it].map((x, i) => [i, x]);
          else if (it instanceof Map) pairs = [...it].map(([k, v]) => [k, v]);
          else throw new YaarError(`'har ek ... mein' list, shabd ya potli pe chalta hai, ${typeName(it)} pe nahi.`, node.line);
          const map = it instanceof Map;
          for (const [k, v] of pairs) {
            const loopEnv = new Env(env);
            if (node.names.length === 1) loopEnv.vars.set(node.names[0], map ? k : v);
            else { loopEnv.vars.set(node.names[0], k); loopEnv.vars.set(node.names[1], v); }
            if (this.loopBody(node.body, loopEnv)) break;
          }
          return undefined;
        }
        case 'FuncDecl':
          env.define(node.name, this.makeFn(node, env), node.line);
          return undefined;
        case 'Return':
          throw new ReturnSignal(node.value ? this.evaluate(node.value, env) : null, node.line);
        case 'Break':
          throw new BreakSignal(node.line);
        case 'Continue':
          throw new ContinueSignal(node.line);
        default:
          throw new YaarError(`Andar ki gadbad: '${node.type}' statement samajh nahi aaya.`, node.line);
      }
    }

    loopBody(body, env) {
      try {
        this.execute(body, env);
      } catch (e) {
        if (e instanceof BreakSignal) return true;
        if (e instanceof ContinueSignal) return false;
        throw e;
      }
      return false;
    }

    makeFn(node, env) {
      return { kind: 'fn', name: node.name, params: node.params, body: node.body, closure: env };
    }

    evaluate(node, env) {
      switch (node.type) {
        case 'Literal': return node.value;
        case 'Ident': return env.get(node.name, node.line);
        case 'List': return node.items.map((i) => this.evaluate(i, env));
        case 'Map': {
          const m = new Map();
          for (const [k, v] of node.entries) m.set(this.checkKey(this.evaluate(k, env), k.line), this.evaluate(v, env));
          return m;
        }
        case 'Func': return this.makeFn(node, env);
        case 'Range': {
          const a = this.evaluate(node.from, env);
          const b = this.evaluate(node.to, env);
          if (!Number.isInteger(a) || !Number.isInteger(b)) throw new YaarError(`'se' sirf poore numbers ke beech chalta hai, jaise 1 se 10.`, node.line);
          if (Math.abs(b - a) > 10_000_000) throw new YaarError('Itni lambi range? Thoda kam karo yaar.', node.line);
          const out = [];
          if (a <= b) for (let i = a; i <= b; i++) out.push(i);
          else for (let i = a; i >= b; i--) out.push(i);
          return out;
        }
        case 'Unary': {
          const v = this.evaluate(node.operand, env);
          if (node.op === '!') return !truthy(v);
          if (typeof v !== 'number') throw new YaarError(`'-' sirf sankhya ke aage lagta hai, ${typeName(v)} ke nahi.`, node.line);
          return -v;
        }
        case 'Logical': {
          const left = this.evaluate(node.left, env);
          if (node.op === 'or') return truthy(left) ? left : this.evaluate(node.right, env);
          return truthy(left) ? this.evaluate(node.right, env) : left;
        }
        case 'Binary':
          return this.binary(node.op, this.evaluate(node.left, env), this.evaluate(node.right, env), node.line);
        case 'Index':
          return this.getIndex(this.evaluate(node.object, env), this.evaluate(node.index, env), node.line);
        case 'Assign':
          return this.assign(node, env);
        case 'Call': {
          const callee = this.evaluate(node.callee, env);
          const args = node.args.map((a) => this.evaluate(a, env));
          return this.call(callee, args, node.line, node.callee.type === 'Ident' ? node.callee.name : null);
        }
        default:
          throw new YaarError(`Andar ki gadbad: '${node.type}' expression samajh nahi aaya.`, node.line);
      }
    }

    checkKey(k, line) {
      if (typeof k === 'string' || typeof k === 'number' || typeof k === 'boolean') return k;
      throw new YaarError(`Potli ki chaabi sirf shabd, number ya pakka/nakko ho sakti hai, ${typeName(k)} nahi.`, line);
    }

    assign(node, env) {
      const t = node.target;
      if (t.type === 'Ident') {
        let value = this.evaluate(node.value, env);
        if (node.op !== '=') value = this.binary(node.op[0], env.get(t.name, node.line), value, node.line);
        env.assign(t.name, value, node.line);
        return value;
      }
      const obj = this.evaluate(t.object, env);
      const idx = this.evaluate(t.index, env);
      if (obj instanceof Map) {
        const key = this.checkKey(idx, node.line);
        let value = this.evaluate(node.value, env);
        if (node.op !== '=') {
          if (!obj.has(key)) throw new YaarError(`Potli mein '${stringify(key)}' hai hi nahi, toh '${node.op}' kaise karein? Pehle '= ...' se daalo.`, node.line);
          value = this.binary(node.op[0], obj.get(key), value, node.line);
        }
        obj.set(key, value);
        return value;
      }
      if (!Array.isArray(obj)) {
        throw new YaarError(`Sirf list ya potli ke andar cheez badal sakte ho, ${typeName(obj)} ke andar nahi.`, node.line);
      }
      const i = this.normIndex(obj, idx, node.line);
      let value = this.evaluate(node.value, env);
      if (node.op !== '=') value = this.binary(node.op[0], obj[i], value, node.line);
      obj[i] = value;
      return value;
    }

    normIndex(seq, idx, line) {
      if (typeof idx !== 'number' || !Number.isInteger(idx)) {
        throw new YaarError(`Index poora number hona chahiye, ${stringify(idx, true)} nahi.`, line);
      }
      const i = idx < 0 ? seq.length + idx : idx;
      if (i < 0 || i >= seq.length) {
        throw new YaarError(`Index ${idx} bahar hai! Isme sirf ${seq.length} cheezein hain (0 se ${seq.length - 1}). Out of syllabus!`, line);
      }
      return i;
    }

    getIndex(obj, idx, line) {
      if (obj instanceof Map) {
        const v = obj.get(this.checkKey(idx, line));
        return v === undefined ? null : v;
      }
      if (!Array.isArray(obj) && typeof obj !== 'string') {
        throw new YaarError(`${typeName(obj)} ke andar [ ] se kuch nahi nikalta. Sirf list, shabd ya potli mein.`, line);
      }
      return obj[this.normIndex(obj, idx, line)];
    }

    binary(op, a, b, line) {
      switch (op) {
        case '+':
          if (typeof a === 'number' && typeof b === 'number') return a + b;
          if (typeof a === 'string' || typeof b === 'string') return stringify(a) + stringify(b);
          if (Array.isArray(a) && Array.isArray(b)) return a.concat(b);
          throw new YaarError(`${typeName(a)} aur ${typeName(b)} ko jod nahi sakte. Ye rishta kya kehlata hai?`, line);
        case '-': case '*': case '/': case '%': {
          if (op === '*' && typeof a === 'string' && typeof b === 'number') return a.repeat(Math.max(0, Math.floor(b)));
          if (typeof a !== 'number' || typeof b !== 'number') {
            throw new YaarError(`'${op}' sirf sankhya ke saath chalta hai, par ${typeName(a)} aur ${typeName(b)} mile.`, line);
          }
          if ((op === '/' || op === '%') && b === 0) {
            throw new YaarError('Zero se divide? Mere paas maa hai, par infinity nahi.', line);
          }
          if (op === '-') return a - b;
          if (op === '*') return a * b;
          if (op === '/') return a / b;
          return a % b;
        }
        case '==': return equals(a, b);
        case '!=': return !equals(a, b);
        case '<': case '>': case '<=': case '>=': {
          const ok = (typeof a === 'number' && typeof b === 'number') || (typeof a === 'string' && typeof b === 'string');
          if (!ok) throw new YaarError(`${typeName(a)} aur ${typeName(b)} ko compare kar rahe ho? Apples aur aam!`, line);
          if (op === '<') return a < b;
          if (op === '>') return a > b;
          if (op === '<=') return a <= b;
          return a >= b;
        }
      }
      throw new YaarError(`Operator '${op}' samajh nahi aaya.`, line);
    }

    call(callee, args, line, name) {
      if (callee && callee.kind === 'builtin') {
        if (callee.arity && !callee.arity.includes(args.length)) {
          throw new YaarError(`'${callee.name}' ko ${callee.arity.join(' ya ')} cheez(ein) chahiye, tumne ${args.length} di.`, line);
        }
        return callee.fn(args, line);
      }
      if (!callee || callee.kind !== 'fn') {
        throw new YaarError(`${name ? `'${name}'` : 'Ye'} koi jugaad (function) nahi hai, ${typeName(callee)} hai. Isse call karke kya milega?`, line);
      }
      if (args.length !== callee.params.length) {
        throw new YaarError(`'${callee.name || 'bina-naam jugaad'}' ko ${callee.params.length} cheez(ein) chahiye thi, tumne ${args.length} di.`, line);
      }
      if (this.depth >= this.maxDepth) {
        throw new YaarError('Itna recursion? Mere dimaag ka dahi ho gaya! Base case bhool toh nahi gaye?', line);
      }
      const fnEnv = new Env(callee.closure);
      callee.params.forEach((p, i) => fnEnv.vars.set(p, args[i]));
      this.depth++;
      try {
        this.execBlock(callee.body.body, fnEnv);
      } catch (e) {
        if (e instanceof ReturnSignal) return e.value;
        if (e instanceof BreakSignal) throw new YaarError("'chal nikal' sirf loop ke andar chalta hai.", e.line);
        if (e instanceof ContinueSignal) throw new YaarError("'koi na' sirf loop ke andar chalta hai.", e.line);
        throw e;
      } finally {
        this.depth--;
      }
      return null;
    }
  }

  // ---------------------------------------------------------------- public API

  function parse(source, { snippet = false } = {}) {
    const parser = new Parser(tokenize(source));
    return snippet ? parser.snippet() : parser.program();
  }

  function run(source, options = {}) {
    const lines = [];
    const interp = new Interpreter({
      ...options,
      output: (s) => { lines.push(s); if (options.output) options.output(s); },
    });
    interp.runProgram(parse(source));
    return lines;
  }

  function createSession(options = {}) {
    const interp = new Interpreter({ ...options, repl: true });
    return {
      eval(source) { return interp.runProgram(parse(source, { snippet: true })); },
      stringify,
    };
  }

  return {
    run, parse, tokenize, createSession, stringify, typeName, YaarError, Interpreter,
    PHRASES: PHRASE_LIST.map(([t]) => t), KEYWORDS: Object.keys(KEYWORDS), version: '2.0.0',
  };
});
