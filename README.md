# tree-sitter-st

[Tree-sitter](https://tree-sitter.github.io) grammar for [IEC 61131-3](https://en.wikipedia.org/wiki/IEC_61131-3) Structured Text (ST).

- Repository: [github.com/kropochev/tree-sitter-st](https://github.com/kropochev/tree-sitter-st)
- Used by the Zed extension: [`st-lang`](https://github.com/kropochev/st-lang)

The grammar covers IEC 61131-3 ST (POUs, VAR blocks, types, OOP, SFC textual elements) plus common dialect forms such as CODESYS `__TRY` / `__CATCH`.

## Build

Requires [Node.js](https://nodejs.org/) and [tree-sitter-cli](https://github.com/tree-sitter/tree-sitter/tree/master/cli) 0.25.x. Zed currently needs ABI 15.

```bash
npx tree-sitter-cli@0.25.10 generate --abi=15
npx tree-sitter-cli@0.25.10 parse example/hello.st
npx tree-sitter-cli@0.25.10 test
```

## Layout

```
grammar.js          # source grammar
src/parser.c        # generated parser (ABI 15)
queries/            # editor highlight queries
example/hello.st    # sample program
```

## License

MIT. See [LICENSE](LICENSE).
