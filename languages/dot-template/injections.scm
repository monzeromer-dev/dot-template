; Inject HTML into content between doT directives
; Combined so all content fragments are parsed as one HTML document
((content) @injection.content
  (#set! injection.language "html")
  (#set! injection.combined))

; Inject JavaScript into code expressions inside directives
((interpolation (code) @injection.content)
  (#set! injection.language "javascript"))

((conditional (code) @injection.content)
  (#set! injection.language "javascript"))

((conditional_else (code) @injection.content)
  (#set! injection.language "javascript"))

((loop (code) @injection.content)
  (#set! injection.language "javascript"))

((block_call (code) @injection.content)
  (#set! injection.language "javascript"))

; Inject YAML into front matter
((front_matter_content) @injection.content
  (#set! injection.language "yaml"))
