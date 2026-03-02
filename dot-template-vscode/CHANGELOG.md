# Change Log

All notable changes to the "dot-template" extension will be documented in this file.

## [0.0.1] - 2026-03-02

### Added

- Initial release
- Syntax highlighting for doT.js templates with `[[ ]]` delimiters
- Support for interpolation (`[[= expr ]]`)
- Support for conditionals (`[[? cond ]]`, `[[?? ]]`, `[[? ]]`)
- Support for loops (`[[~ items :item :index ]]`, `[[~ ]]`)
- Support for block definitions (`[[## name :` ... `#]]`)
- Support for block calls (`[[# name ]]`)
- Support for YAML front matter (`---` delimited)
- Embedded HTML highlighting in template content
- Embedded JavaScript highlighting inside directives
- Embedded YAML highlighting in front matter
- Auto-closing pairs for brackets and doT delimiters
- `.dot` file extension association