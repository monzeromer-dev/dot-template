; Block definitions act as function-like text objects
; [[## name : ... content ... #]]
(block_definition) @function.around

; Conditional blocks act as class-like (large section) text objects
; [[? condition ]] ... [[?]]
(conditional) @class.around
(conditional_else) @class.around

; Loop blocks act as function-like text objects
; [[~ items :item ]] ... [[~]]
(loop) @function.around

; Code inside directives is the "inside" of the text object
(interpolation (code) @function.inside) @function.around
(conditional (code) @class.inside)
(conditional_else (code) @class.inside)
(loop (code) @function.inside)
(block_call (code) @function.inside) @function.around
