; Syntax highlighting for IEC 61131-3 Structured Text.
; Capture names follow Zed's theme vocabulary, with fallbacks for extra specificity.

; ---------------------------------------------------------------------------
; Comments and pragmas
; ---------------------------------------------------------------------------

(comment) @comment
(pragma) @preproc @attribute

((comment) @hint
 (#match? @hint "(TODO|FIXME|XXX|HACK)"))

; ---------------------------------------------------------------------------
; Literals
; ---------------------------------------------------------------------------

(boolean_literal) @boolean
(integer_literal) @number
(real_literal) @number
(string_literal) @string
(time_literal) @string.special
(date_literal) @string.special
(time_of_day_literal) @string.special
(date_and_time_literal) @string.special

(typed_literal
  type: (identifier) @type)

; ---------------------------------------------------------------------------
; Types
; ---------------------------------------------------------------------------

(elementary_type) @type.builtin
(generic_type) @type.builtin

(string_type
  (_) @type.builtin)

(type_definition
  name: (identifier) @type)

(variable_declaration
  type: (identifier) @type)

(variable_declaration
  type: (qualified_identifier) @type)

(structure_field
  type: (identifier) @type)

; ---------------------------------------------------------------------------
; Declarations
; ---------------------------------------------------------------------------

(program_declaration
  name: (identifier) @function)

(function_declaration
  name: (identifier) @function)

(function_block_declaration
  name: (identifier) @type)

(interface_declaration
  name: (identifier) @type)

(method_declaration
  name: (identifier) @function)

(method_signature
  name: (identifier) @function)

(property_declaration
  name: (identifier) @property)

(property_signature
  name: (identifier) @property)

(namespace_declaration
  name: (_) @type)

(variable_declaration
  names: (identifier) @variable)

(structure_field
  name: (identifier) @property)

(enumerator
  name: (identifier) @constant)

(for_statement
  control: (identifier) @variable)

(named_argument
  name: (identifier) @variable.parameter)

(member_access_expression
  member: (identifier) @property)

(call_expression
  function: (identifier) @function)

(call_expression
  function: (member_access_expression
    member: (identifier) @function))

; ---------------------------------------------------------------------------
; Special identifiers
; ---------------------------------------------------------------------------

(this_expression) @variable.special
(super_expression) @variable.special
(direct_address) @constant.builtin

"THIS" @variable.special
"SUPER" @variable.special

; ---------------------------------------------------------------------------
; Keywords
; ---------------------------------------------------------------------------

[
  "PROGRAM"
  "END_PROGRAM"
  "FUNCTION"
  "END_FUNCTION"
  "FUNCTION_BLOCK"
  "END_FUNCTION_BLOCK"
  "INTERFACE"
  "END_INTERFACE"
  "METHOD"
  "END_METHOD"
  "PROPERTY"
  "END_PROPERTY"
  "GET"
  "END_GET"
  "SET"
  "END_SET"
  "TYPE"
  "END_TYPE"
  "STRUCT"
  "END_STRUCT"
  "NAMESPACE"
  "END_NAMESPACE"
  "CLASS"
  "END_CLASS"
  "ACTION"
  "END_ACTION"
  "STEP"
  "INITIAL_STEP"
  "END_STEP"
  "TRANSITION"
  "END_TRANSITION"
  "UNION"
  "END_UNION"
  "USING"
  "CONFIGURATION"
  "END_CONFIGURATION"
  "RESOURCE"
  "END_RESOURCE"
  "TASK"
] @keyword

[
  "VAR"
  "END_VAR"
  "VAR_INPUT"
  "VAR_OUTPUT"
  "VAR_IN_OUT"
  "VAR_TEMP"
  "VAR_GLOBAL"
  "VAR_EXTERNAL"
  "VAR_ACCESS"
  "VAR_CONFIG"
] @keyword

[
  "CONSTANT"
  "RETAIN"
  "NON_RETAIN"
  "PERSISTENT"
  "ABSTRACT"
  "FINAL"
  "OVERRIDE"
  "PUBLIC"
  "PRIVATE"
  "PROTECTED"
  "INTERNAL"
] @keyword

[
  "EXTENDS"
  "IMPLEMENTS"
] @keyword

[
  "IF"
  "THEN"
  "ELSIF"
  "ELSEIF"
  "ELSE"
  "END_IF"
  "CASE"
  "OF"
  "END_CASE"
  "FOR"
  "FROM"
  "TO"
  "BY"
  "DO"
  "END_FOR"
  "WHILE"
  "END_WHILE"
  "REPEAT"
  "UNTIL"
  "END_REPEAT"
  "EXIT"
  "CONTINUE"
  "RETURN"
] @keyword

[
  "ARRAY"
  "AT"
  "POINTER"
  "REF_TO"
  "ON"
  "WITH"
] @keyword

[
  "AND"
  "AND_THEN"
  "OR"
  "OR_ELSE"
  "XOR"
  "NOT"
  "MOD"
  "ADR"
] @operator

[
  "__TRY"
  "__CATCH"
  "__FINALLY"
  "__ENDTRY"
] @keyword

; ---------------------------------------------------------------------------
; Operators
; ---------------------------------------------------------------------------

[
  ":="
  "=>"
  "="
  "<>"
  "<"
  ">"
  "<="
  ">="
  "+"
  "-"
  "*"
  "/"
  "**"
  "&"
  "^"
] @operator

(range_op) @operator

; ---------------------------------------------------------------------------
; Punctuation
; ---------------------------------------------------------------------------

["(" ")" "[" "]"] @punctuation.bracket
["," ":" ";" "."] @punctuation.delimiter
"#" @punctuation.special
