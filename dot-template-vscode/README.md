# doT Template - VS Code Extension

Language support for [doT.js](https://olado.github.io/doT/) templates using `[[ ]]` delimiters.

## Features

- **Syntax highlighting** for doT template directives:
  - `[[= expression ]]` — Interpolation
  - `[[? condition ]]` / `[[??]]` / `[[?]]` — Conditionals (if / else if / end)
  - `[[~ array :item :index ]]` / `[[~]]` — Loops
  - `[[## name :` ... `#]]` — Block definitions
  - `[[# name ]]` — Block calls
- **Embedded language support**:
  - HTML content between directives
  - JavaScript inside directive expressions
  - YAML in front matter (`---` delimited)
- **Bracket matching** and **auto-closing** for `[[ ]]` and standard brackets
- **Indentation rules** for block definitions

## File Associations

The extension activates for files with the `.dot` extension.

## Installation

### From VSIX

1. Download or build the `.vsix` file
2. In VS Code, open the Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`)
3. Run **Extensions: Install from VSIX...**
4. Select the `.vsix` file

### From Source

```sh
cd dot-template-vscode
npm install
npm run package
```

Then install the generated `.vsix` file as above.

## Example

```html
---
title: My Page
---
<html>
<body>
  <h1>[[= it.title ]]</h1>

  [[? it.showList ]]
    <ul>
      [[~ it.items :item :index ]]
        <li>[[= index + 1 ]]. [[= item.name ]]</li>
      [[~]]
    </ul>
  [[??]]
    <p>No items to display.</p>
  [[?]]

  [[## sidebar:
    <aside>[[= it.sidebarContent ]]</aside>
  #]]

  [[# sidebar ]]
</body>
</html>
```

## License

MIT — see [LICENSE](../LICENSE)