; doT template delimiters
(interpolation "[[=" @open "]]" @close)
(conditional "[[?" @open "]]" @close)
(conditional_else "[[??" @open "]]" @close)
(loop "[[~" @open "]]" @close)
(block_call "[[#" @open "]]" @close)
(block_definition "[[##" @open)
(block_end) @close
