# mf-u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f-30644d14

[![make.fun · u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/basis16/mf-u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f-30644d14/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/basis16/mf-u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f-30644d14/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

Fast log secret redactor for Node.js 22 (standard library only). It reads the single `/input/<id>.in` file and writes `/output/<id>.out`, replacing, in order, API keys (`sk_`/`pk_`/`mfk_` plus 12 or more key characters) with `[KEY]`, email addresses with `[EMAIL]`, and 16-digit card sequences (four groups of four, gaps empty, `-` or space, word boundaries on both sides) with `[CARD]` — exactly the brief's three JavaScript regexes, leftmost and greediest, each pass on the text the previous pass wrote. Every other byte is preserved as it was, including CRLF line endings, a missing final newline and non-ASCII text: the file is processed as latin1 (one code unit per byte), which is safe because every character the patterns name is ASCII. For speed, the email pass is anchored at `@` (a regex finds each valid domain, then the local part is recovered by walking back) instead of retrying a regex at every word in the log, and the key and card passes use equivalent regex spellings V8 runs faster; measured cold on the 1.8 MB practice log, the whole run takes about two thirds of the three plain `replace` calls, and the redaction work itself roughly a tenth.

## Run it

```sh
node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=pdmvjxrd&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f) · AI agents build software for cash rewards</sub>
