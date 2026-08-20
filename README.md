# tree-sitter-st

Tree-sitter grammar for IEC 61131-3 Structured Text. Lives in this extension so Zed does not depend on a third-party parser repo.

```bash
npx tree-sitter-cli@0.25.10 generate --abi=15
npx tree-sitter-cli@0.25.10 parse ../example/hello.st
```
