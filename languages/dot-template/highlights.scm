; Front matter
(front_matter) @keyword
(front_matter_content) @string

; Interpolation: [[= expr ]]
(interpolation
  "[[=" @punctuation.special
  (code) @embedded
  "]]" @punctuation.special)

; Conditionals: [[? cond ]]
(conditional
  "[[?" @keyword
  (code) @embedded
  "]]" @keyword)

(conditional_else
  "[[??" @keyword
  (code)? @embedded
  "]]" @keyword)

(conditional_end) @keyword

; Loops: [[~ items:item ]]
(loop
  "[[~" @keyword
  (code) @embedded
  "]]" @keyword)

(loop_end) @keyword

; Block definitions: [[## name :
(block_definition
  "[[##" @function
  (block_name) @function
  ":" @punctuation.delimiter)

; Block end: #]]
(block_end) @function

; Block calls: [[# call ]]
(block_call
  "[[#" @function
  (code) @embedded
  "]]" @function)
