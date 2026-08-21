/// <reference types="tree-sitter-cli/dsl" />
// IEC 61131-3 Structured Text grammar.
// https://github.com/kropochev/tree-sitter-st

const PREC = {
  or: 1,
  xor: 2,
  and: 3,
  eq: 4,
  cmp: 5,
  add: 6,
  mul: 7,
  pow: 8,
  unary: 9,
  typed: 10,
  postfix: 11,
  qual: 12,
};

function ci(word) {
  return new RegExp(
    word
      .split("")
      .map((ch) => {
        if (/[A-Za-z]/.test(ch)) {
          return `[${ch.toUpperCase()}${ch.toLowerCase()}]`;
        }
        return ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      })
      .join("")
  );
}

function kw(word) {
  return alias(token(prec(2, ci(word))), word);
}

function commaSep1(rule) {
  return seq(rule, repeat(seq(",", rule)));
}

function varBlock($, open) {
  return seq(
    kw(open),
    optional($.var_qualifier_list),
    repeat($.variable_declaration),
    kw("END_VAR")
  );
}

module.exports = grammar({
  name: "st",

  extras: ($) => [/\s/, $.comment, $.pragma],

  word: ($) => $.identifier,

  conflicts: ($) => [[$.case_clause]],

  rules: {
    source_file: ($) => repeat($._top_item),

    _top_item: ($) => choice($._declaration, $._statement),

    _declaration: ($) =>
      choice(
        $.namespace_declaration,
        $.program_declaration,
        $.function_declaration,
        $.function_block_declaration,
        $.class_declaration,
        $.interface_declaration,
        $.method_declaration,
        $.property_declaration,
        $.type_declaration,
        $.configuration_declaration,
        $.action_declaration,
        $.step_declaration,
        $.transition_declaration,
        $.using_directive,
        $._var_block
      ),

    using_directive: ($) =>
      seq(kw("USING"), field("name", $._type_name), ";"),

    namespace_declaration: ($) =>
      seq(
        kw("NAMESPACE"),
        field("name", $._type_name),
        repeat($._top_item),
        kw("END_NAMESPACE")
      ),

    program_declaration: ($) =>
      seq(
        kw("PROGRAM"),
        field("name", $.identifier),
        repeat($._var_block),
        field("body", repeat($._statement)),
        kw("END_PROGRAM")
      ),

    function_declaration: ($) =>
      seq(
        kw("FUNCTION"),
        field("name", $.identifier),
        optional(seq(":", field("return_type", $._type_specifier))),
        repeat($._var_block),
        field("body", repeat($._statement)),
        kw("END_FUNCTION")
      ),

    function_block_declaration: ($) =>
      seq(
        kw("FUNCTION_BLOCK"),
        optional($._class_modifier),
        field("name", $.identifier),
        optional($._inheritance),
        repeat(choice($._var_block, $.method_declaration, $.property_declaration)),
        field("body", repeat($._statement)),
        kw("END_FUNCTION_BLOCK")
      ),

    class_declaration: ($) =>
      seq(
        kw("CLASS"),
        optional($._class_modifier),
        field("name", $.identifier),
        optional($._inheritance),
        repeat(choice($._var_block, $.method_declaration, $.property_declaration)),
        field("body", repeat($._statement)),
        kw("END_CLASS")
      ),

    interface_declaration: ($) =>
      seq(
        kw("INTERFACE"),
        field("name", $.identifier),
        optional(seq(kw("EXTENDS"), commaSep1($._type_name))),
        repeat(choice($._var_block, $.method_signature, $.property_signature)),
        kw("END_INTERFACE")
      ),

    _inheritance: ($) =>
      choice(
        seq(
          kw("EXTENDS"),
          field("extends", $._type_name),
          optional(seq(kw("IMPLEMENTS"), commaSep1($._type_name)))
        ),
        seq(kw("IMPLEMENTS"), commaSep1($._type_name))
      ),

    _class_modifier: ($) =>
      choice(kw("ABSTRACT"), kw("FINAL"), $._access_modifier),

    _access_modifier: ($) =>
      choice(kw("PUBLIC"), kw("PRIVATE"), kw("PROTECTED"), kw("INTERNAL")),

    method_declaration: ($) =>
      seq(
        optional($._access_modifier),
        kw("METHOD"),
        optional(choice(kw("ABSTRACT"), kw("FINAL"), kw("OVERRIDE"))),
        field("name", $.identifier),
        optional(seq(":", field("return_type", $._type_specifier))),
        repeat($._var_block),
        field("body", repeat($._statement)),
        kw("END_METHOD")
      ),

    method_signature: ($) =>
      seq(
        kw("METHOD"),
        field("name", $.identifier),
        optional(seq(":", field("return_type", $._type_specifier))),
        repeat($._var_block),
        kw("END_METHOD")
      ),

    property_declaration: ($) =>
      seq(
        optional($._access_modifier),
        kw("PROPERTY"),
        field("name", $.identifier),
        optional(seq(":", field("type", $._type_specifier))),
        repeat($.property_accessor),
        kw("END_PROPERTY")
      ),

    property_signature: ($) =>
      seq(
        kw("PROPERTY"),
        field("name", $.identifier),
        optional(seq(":", field("type", $._type_specifier))),
        kw("END_PROPERTY")
      ),

    property_accessor: ($) =>
      choice(
        seq(kw("GET"), field("body", repeat($._statement)), kw("END_GET")),
        seq(kw("SET"), field("body", repeat($._statement)), kw("END_SET"))
      ),

    action_declaration: ($) =>
      seq(
        kw("ACTION"),
        field("name", $.identifier),
        optional(":"),
        field("body", repeat($._statement)),
        kw("END_ACTION")
      ),

    step_declaration: ($) =>
      seq(
        choice(kw("STEP"), kw("INITIAL_STEP")),
        field("name", $.identifier),
        optional(":"),
        field("body", repeat($._statement)),
        kw("END_STEP")
      ),

    transition_declaration: ($) =>
      seq(
        kw("TRANSITION"),
        optional(field("name", $.identifier)),
        optional(seq(kw("FROM"), $._type_name)),
        optional(seq(kw("TO"), $._type_name)),
        optional(seq(":=", $._expression, ";")),
        kw("END_TRANSITION")
      ),

    type_declaration: ($) =>
      seq(
        kw("TYPE"),
        repeat1($.type_definition),
        kw("END_TYPE")
      ),

    type_definition: ($) =>
      seq(
        field("name", $.identifier),
        ":",
        field("definition", $._type_specifier),
        optional(seq(":=", field("default", $._expression))),
        ";"
      ),

    configuration_declaration: ($) =>
      seq(
        kw("CONFIGURATION"),
        field("name", $.identifier),
        repeat(choice($._var_block, $.resource_declaration, $.task_declaration)),
        kw("END_CONFIGURATION")
      ),

    resource_declaration: ($) =>
      seq(
        kw("RESOURCE"),
        field("name", $.identifier),
        optional(seq(kw("ON"), field("cpu_type", $.identifier))),
        repeat(choice($._var_block, $.task_declaration, $.program_assignment)),
        kw("END_RESOURCE")
      ),

    task_declaration: ($) =>
      seq(
        kw("TASK"),
        field("name", $.identifier),
        optional($.argument_list),
        ";"
      ),

    program_assignment: ($) =>
      seq(
        kw("PROGRAM"),
        field("name", $.identifier),
        optional(seq(kw("WITH"), $.identifier)),
        optional($.argument_list),
        ";"
      ),

    _var_block: ($) =>
      choice(
        $.var_block,
        $.var_input,
        $.var_output,
        $.var_in_out,
        $.var_temp,
        $.var_global,
        $.var_external,
        $.var_access,
        $.var_config
      ),

    var_block: ($) => varBlock($, "VAR"),
    var_input: ($) => varBlock($, "VAR_INPUT"),
    var_output: ($) => varBlock($, "VAR_OUTPUT"),
    var_in_out: ($) => varBlock($, "VAR_IN_OUT"),
    var_temp: ($) => varBlock($, "VAR_TEMP"),
    var_global: ($) => varBlock($, "VAR_GLOBAL"),
    var_external: ($) => varBlock($, "VAR_EXTERNAL"),
    var_access: ($) => varBlock($, "VAR_ACCESS"),
    var_config: ($) => varBlock($, "VAR_CONFIG"),

    var_qualifier_list: ($) =>
      repeat1(
        choice(
          kw("CONSTANT"),
          kw("RETAIN"),
          kw("NON_RETAIN"),
          kw("PERSISTENT")
        )
      ),

    variable_declaration: ($) =>
      seq(
        field("names", commaSep1($.identifier)),
        optional(seq(kw("AT"), field("address", $.direct_address))),
        ":",
        field("type", $._type_specifier),
        optional(seq(":=", field("value", $._expression))),
        ";"
      ),

    structure_field: ($) =>
      seq(
        field("name", commaSep1($.identifier)),
        optional(seq(kw("AT"), field("address", $.direct_address))),
        ":",
        field("type", $._type_specifier),
        optional(seq(":=", field("value", $._expression))),
        ";"
      ),

    _type_specifier: ($) =>
      choice(
        $.array_type,
        $.pointer_type,
        $.ref_type,
        $.string_type,
        $.structure_type_inline,
        $.union_type_inline,
        $.enumerated_type_inline,
        $.elementary_type,
        $.generic_type,
        $.qualified_identifier,
        $.identifier
      ),

    _type_name: ($) => choice($.qualified_identifier, $.identifier),

    qualified_identifier: ($) =>
      seq($.identifier, repeat1(seq(".", $.identifier))),

    array_type: ($) =>
      seq(
        kw("ARRAY"),
        "[",
        commaSep1($._subrange),
        "]",
        kw("OF"),
        $._type_specifier
      ),

    _subrange: ($) => seq($._expression, $.range_op, $._expression),

    pointer_type: ($) => seq(kw("POINTER"), kw("TO"), $._type_specifier),

    ref_type: ($) => seq(kw("REF_TO"), $._type_specifier),

    string_type: ($) =>
      prec.right(
        seq(
          choice(kw("STRING"), kw("WSTRING"), kw("USTRING")),
          optional(
            choice(
              seq("[", $._expression, "]"),
              seq("(", $._expression, ")")
            )
          )
        )
      ),

    structure_type_inline: ($) =>
      seq(kw("STRUCT"), repeat($.structure_field), kw("END_STRUCT")),

    union_type_inline: ($) =>
      seq(kw("UNION"), repeat($.structure_field), kw("END_UNION")),

    enumerated_type_inline: ($) =>
      seq("(", commaSep1($.enumerator), ")"),

    enumerator: ($) =>
      seq(field("name", $.identifier), optional(seq(":=", $._expression))),

    elementary_type: ($) =>
      choice(
        kw("BOOL"),
        kw("BYTE"),
        kw("WORD"),
        kw("DWORD"),
        kw("LWORD"),
        kw("SINT"),
        kw("INT"),
        kw("DINT"),
        kw("LINT"),
        kw("USINT"),
        kw("UINT"),
        kw("UDINT"),
        kw("ULINT"),
        kw("REAL"),
        kw("LREAL"),
        kw("TIME"),
        kw("LTIME"),
        kw("DATE"),
        kw("LDATE"),
        kw("TIME_OF_DAY"),
        kw("TOD"),
        kw("LTIME_OF_DAY"),
        kw("LTOD"),
        kw("DATE_AND_TIME"),
        kw("DT"),
        kw("LDATE_AND_TIME"),
        kw("LDT"),
        kw("CHAR"),
        kw("WCHAR"),
        kw("UCHAR")
      ),

    generic_type: ($) =>
      choice(
        kw("ANY"),
        kw("ANY_DERIVED"),
        kw("ANY_ELEMENTARY"),
        kw("ANY_MAGNITUDE"),
        kw("ANY_NUM"),
        kw("ANY_REAL"),
        kw("ANY_INT"),
        kw("ANY_UNSIGNED"),
        kw("ANY_SIGNED"),
        kw("ANY_DURATION"),
        kw("ANY_BIT"),
        kw("ANY_CHARS"),
        kw("ANY_STRING"),
        kw("ANY_CHAR"),
        kw("ANY_DATE")
      ),

    _statement: ($) =>
      choice(
        $.assignment_statement,
        $.call_statement,
        $.if_statement,
        $.case_statement,
        $.for_statement,
        $.while_statement,
        $.repeat_statement,
        $.return_statement,
        $.exit_statement,
        $.continue_statement,
        $.try_statement,
        $.empty_statement
      ),

    assignment_statement: ($) =>
      seq(field("left", $._lvalue), ":=", field("right", $._expression), ";"),

    _lvalue: ($) =>
      choice(
        $.member_access_expression,
        $.index_expression,
        $.dereference_expression,
        $.this_expression,
        $.direct_address,
        $.identifier
      ),

    call_statement: ($) => seq($.call_expression, ";"),

    if_statement: ($) =>
      seq(
        kw("IF"),
        field("condition", $._expression),
        kw("THEN"),
        repeat($._statement),
        repeat($.elsif_clause),
        optional($.else_clause),
        kw("END_IF")
      ),

    elsif_clause: ($) =>
      prec.right(
        seq(
          choice(kw("ELSIF"), kw("ELSEIF")),
          field("condition", $._expression),
          kw("THEN"),
          field("body", repeat($._statement))
        )
      ),

    else_clause: ($) =>
      prec.right(seq(kw("ELSE"), field("body", repeat($._statement)))),

    case_statement: ($) =>
      seq(
        kw("CASE"),
        field("value", $._expression),
        kw("OF"),
        repeat($.case_clause),
        optional($.else_clause),
        kw("END_CASE")
      ),

    case_clause: ($) =>
      seq(
        field("labels", commaSep1($.case_value)),
        ":",
        field("body", repeat($._statement))
      ),

    case_value: ($) =>
      choice(seq($._expression, $.range_op, $._expression), $._expression),

    for_statement: ($) =>
      seq(
        kw("FOR"),
        field("control", $.identifier),
        ":=",
        field("from", $._expression),
        kw("TO"),
        field("to", $._expression),
        optional(seq(kw("BY"), field("step", $._expression))),
        kw("DO"),
        field("body", repeat($._statement)),
        kw("END_FOR")
      ),

    while_statement: ($) =>
      seq(
        kw("WHILE"),
        field("condition", $._expression),
        kw("DO"),
        field("body", repeat($._statement)),
        kw("END_WHILE")
      ),

    repeat_statement: ($) =>
      seq(
        kw("REPEAT"),
        field("body", repeat($._statement)),
        kw("UNTIL"),
        field("condition", $._expression),
        kw("END_REPEAT")
      ),

    return_statement: ($) => seq(kw("RETURN"), optional($._expression), ";"),

    exit_statement: ($) => seq(kw("EXIT"), ";"),

    continue_statement: ($) => seq(kw("CONTINUE"), ";"),

    try_statement: ($) =>
      seq(
        kw("__TRY"),
        repeat($._statement),
        optional($.catch_clause),
        optional($.finally_clause),
        kw("__ENDTRY")
      ),

    catch_clause: ($) =>
      prec.right(
        seq(
          kw("__CATCH"),
          optional(prec(PREC.postfix, seq("(", field("exception", $.identifier), ")"))),
          repeat($._statement)
        )
      ),

    finally_clause: ($) => seq(kw("__FINALLY"), repeat($._statement)),

    empty_statement: ($) => ";",

    _expression: ($) =>
      choice(
        $.binary_expression,
        $.unary_expression,
        $.call_expression,
        $.member_access_expression,
        $.index_expression,
        $.dereference_expression,
        $.parenthesized_expression,
        $.typed_literal,
        $._literal,
        $.this_expression,
        $.super_expression,
        $.identifier
      ),

    binary_expression: ($) =>
      choice(
        prec.left(PREC.or, seq($._expression, field("operator", choice(kw("OR"), kw("OR_ELSE"))), $._expression)),
        prec.left(PREC.xor, seq($._expression, field("operator", kw("XOR")), $._expression)),
        prec.left(PREC.and, seq($._expression, field("operator", choice(kw("AND"), kw("AND_THEN"), "&")), $._expression)),
        prec.left(PREC.eq, seq($._expression, field("operator", choice("=", "<>")), $._expression)),
        prec.left(PREC.cmp, seq($._expression, field("operator", choice("<", ">", "<=", ">=")), $._expression)),
        prec.left(PREC.cmp, seq($._expression, field("operator", $.range_op), $._expression)),
        prec.left(PREC.add, seq($._expression, field("operator", choice("+", "-")), $._expression)),
        prec.left(PREC.mul, seq($._expression, field("operator", choice("*", "/", kw("MOD"))), $._expression)),
        prec.right(PREC.pow, seq($._expression, field("operator", "**"), $._expression))
      ),

    unary_expression: ($) =>
      prec(
        PREC.unary,
        seq(
          field("operator", choice(kw("NOT"), kw("ADR"), "-", "+")),
          field("argument", $._expression)
        )
      ),

    call_expression: ($) =>
      prec(
        PREC.postfix,
        seq(
          field("function", $._expression),
          field("arguments", $.argument_list)
        )
      ),

    argument_list: ($) => seq("(", optional(commaSep1($._argument)), ")"),

    _argument: ($) => choice($.named_argument, $._expression),

    named_argument: ($) =>
      seq(
        field("name", $.identifier),
        field("operator", choice(":=", "=>")),
        field("value", $._expression)
      ),

    member_access_expression: ($) =>
      prec.left(
        PREC.postfix,
        seq($._expression, ".", field("member", $.identifier))
      ),

    index_expression: ($) =>
      prec(
        PREC.postfix,
        seq($._expression, "[", commaSep1($._expression), "]")
      ),

    dereference_expression: ($) =>
      prec(PREC.postfix, seq(field("pointer", $._expression), "^")),

    parenthesized_expression: ($) => seq("(", $._expression, ")"),

    this_expression: ($) => kw("THIS"),
    super_expression: ($) => kw("SUPER"),

    typed_literal: ($) =>
      prec(
        PREC.typed,
        seq(
          field("type", $.identifier),
          "#",
          field(
            "value",
            choice(
              $.integer_literal,
              $.real_literal,
              $.boolean_literal,
              $.direct_address
            )
          )
        )
      ),

    _literal: ($) =>
      choice(
        $.boolean_literal,
        $.integer_literal,
        $.real_literal,
        $.string_literal,
        $.time_literal,
        $.date_literal,
        $.time_of_day_literal,
        $.date_and_time_literal,
        $.direct_address
      ),

    boolean_literal: ($) => choice(kw("TRUE"), kw("FALSE")),

    integer_literal: ($) =>
      token(
        choice(
          /[0-9][0-9_]*/,
          /2#[01_]+/,
          /8#[0-7_]+/,
          /16#[0-9A-Fa-f_]+/,
          /[0-9]+#[0-9A-Fa-f_]+/
        )
      ),

    real_literal: ($) =>
      token(
        choice(
          /[0-9][0-9_]*\.[0-9][0-9_]*([eE][+-]?[0-9_]+)?/,
          /[0-9][0-9_]*[eE][+-]?[0-9_]+/
        )
      ),

    string_literal: ($) =>
      choice(
        token(seq("'", repeat(choice(/[^'$]/, /\$./)), "'")),
        token(seq('"', repeat(choice(/[^"$]/, /\$./)), '"'))
      ),

    time_literal: ($) =>
      token(prec(2, /([Tt]([Ii][Mm][Ee])?|[Ll][Tt]([Ii][Mm][Ee])?)#[0-9][0-9A-Za-z_.]*/)),

    date_literal: ($) =>
      token(prec(2, /([Dd]([Aa][Tt][Ee])?|[Ll][Dd]([Aa][Tt][Ee])?)#[0-9][0-9\-]*/)),

    time_of_day_literal: ($) =>
      token(
        prec(
          2,
          /(([Tt][Oo][Dd])|([Tt][Ii][Mm][Ee]_[Oo][Ff]_[Dd][Aa][Yy])|([Ll][Tt][Oo][Dd])|([Ll][Tt][Ii][Mm][Ee]_[Oo][Ff]_[Dd][Aa][Yy]))#[0-9][0-9:.]*/
        )
      ),

    date_and_time_literal: ($) =>
      token(
        prec(
          2,
          /(([Dd][Tt])|([Dd][Aa][Tt][Ee]_[Aa][Nn][Dd]_[Tt][Ii][Mm][Ee])|([Ll][Dd][Tt])|([Ll][Dd][Aa][Tt][Ee]_[Aa][Nn][Dd]_[Tt][Ii][Mm][Ee]))#[0-9][0-9\-:.]+/
        )
      ),

    direct_address: ($) =>
      token(/%[Pp]?[IiQqMm][XxBbWwDdLl]?[0-9]+(\.[0-9]+)*/),

    identifier: ($) => /[A-Za-z_][A-Za-z0-9_]*/,

    range_op: ($) => token(prec(3, "..")),

    comment: ($) =>
      token(
        choice(
          /\/\/[^\r\n]*/,
          /\(\*([^*]|\*+[^)*])*\*+\)/,
          /\/\*([^*]|\*+[^/*])*\*+\//
        )
      ),

    pragma: ($) => token(seq("{", /[^{}]*/, "}")),
  },
});
