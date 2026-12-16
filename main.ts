import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';

// The three patterns, applied in the brief's order, are:
//   1. /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g                 -> [KEY]
//   2. /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g -> [EMAIL]
//   3. /\b(?:\d{4}[- ]?){3}\d{4}\b/g                     -> [CARD]
//
// Every character those patterns name is ASCII, and the input is valid
// UTF-8, so the text is handled as latin1: each byte becomes one code
// unit, bytes >= 128 belong to no character class above (and are not
// \w, exactly as the multi-byte characters they came from are not), and
// writing back as latin1 reproduces every untouched byte as it was --
// CRLF endings, a missing final newline and non-ASCII text included.
//
// Pass 2 is the expensive one as a plain regex: it retries its local
// part at every word in the log. Instead it is anchored at '@': a
// regex finds each '@' with a valid domain after it (the domain part
// of the brief's pattern, greedy exactly as written), and the local
// part is recovered by walking back over local characters. That takes
// the same leftmost, greediest match the brief's regex would: a match
// is the first '@' (in order) with a valid domain and a non-empty
// local run before it, where the local run may not reach back past
// the previous match. An '@' with an empty local run starts no match
// and consumes nothing, so a later '@' can still match with a local
// part reaching back across the rejected domain (but never across
// the rejected '@' itself, which is no local character).
//
// Passes 1 and 3 keep regexes, with equivalent spellings V8 runs
// faster: [-\w] is [A-Za-z0-9_-], (?:sk|pk|mfk) drops the capture
// group, and \d\d\d\d is \d{4} spelled out. Each pass runs on the
// text the previous pass wrote, so a ']' before a digit is the word
// boundary the brief's order creates for cards, and a [KEY] inside
// what would have been an email breaks that email, as it should.

// Email local characters [A-Za-z0-9._%+-], indexed by latin1 code unit.
const L = new Uint8Array(256);
for (let c = 48; c <= 57; c++) L[c] = 1; // 0-9
for (let c = 65; c <= 90; c++) L[c] = 1; // A-Z
for (let c = 97; c <= 122; c++) L[c] = 1; // a-z
L[46] = L[95] = L[37] = L[43] = L[45] = 1; // . _ % + -

function redactEmails(s) {
  const re = /@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
  let m;
  let pos = 0; // end of the last match; a local part starts at or after it
  let parts = null;
  let last = 0; // start of the not-yet-copied span
  while ((m = re.exec(s)) !== null) {
    const a = m.index;
    const e = a + m[0].length;
    let start = a;
    while (start > pos && L[s.charCodeAt(start - 1)]) start--;
    if (start === a) continue; // empty local part: no match at this '@'
    if (parts === null) parts = [];
    parts.push(s.slice(last, start), '[EMAIL]');
    last = e;
    pos = e;
  }
  if (parts === null) return s;
  parts.push(s.slice(last));
  return parts.join('');
}

// The harness may hand the directories over as MAKEFUN_INPUT_DIR /
// MAKEFUN_OUTPUT_DIR (grade-local's process driver); a container sets
// them to /input and /output, which are also the fallbacks.
const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir)[0];
const text = redactEmails(
    readFileSync(inDir + '/' + name, 'latin1').replace(/(?:sk|pk|mfk)_[-\w]{12,}/g, '[KEY]'))
  .replace(/\b\d\d\d\d[- ]?\d\d\d\d[- ]?\d\d\d\d[- ]?\d\d\d\d\b/g, '[CARD]');
const out = outDir + '/' + (name.endsWith('.in') ? name.slice(0, -3) + '.out' : name + '.out');
try {
  writeFileSync(out, text, 'latin1');
} catch {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(out, text, 'latin1');
}
