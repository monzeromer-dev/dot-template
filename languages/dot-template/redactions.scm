; Redact code expressions inside directives (may contain sensitive data)
(interpolation (code) @redact)
(conditional (code) @redact)
(conditional_else (code) @redact)
(loop (code) @redact)
(block_call (code) @redact)

; Redact front matter content (may contain configuration secrets)
(front_matter_content) @redact

; Redact plain content (may contain sensitive text)
(content) @redact
