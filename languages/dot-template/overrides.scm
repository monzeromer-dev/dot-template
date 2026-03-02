; Mark code inside directives as embedded scope
; This allows different editor behavior inside doT expressions
(interpolation (code) @embedded)
(conditional (code) @embedded)
(conditional_else (code) @embedded)
(loop (code) @embedded)
(block_call (code) @embedded)

; Mark content regions as string scope for completion behavior
(content) @string

; Mark front matter content as string scope
(front_matter_content) @string
