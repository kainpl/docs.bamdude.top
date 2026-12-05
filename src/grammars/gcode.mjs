// G-code for Shiki: comments, G/M/T words, axis and parameter letters with their numbers,
// and BambuStudio's {placeholder} variables. Small on purpose — the docs show a few lines.
export default {
  name: "gcode",
  scopeName: "source.gcode",
  patterns: [
    { name: "comment.line.semicolon.gcode", match: ";.*$" },
    { name: "comment.block.parenthesis.gcode", match: "\\([^)]*\\)" },
    { name: "variable.other.placeholder.gcode", match: "\\{[A-Za-z_][A-Za-z0-9_\\[\\]]*\\}" },
    { name: "keyword.control.command.gcode", match: "\\b[GMT]\\d+(?:\\.\\d+)?\\b" },
    {
      match: "\\b([A-FH-LN-SU-Z])\\s?([-+]?(?:\\d+\\.?\\d*|\\.\\d+))",
      captures: {
        1: { name: "variable.parameter.gcode" },
        2: { name: "constant.numeric.gcode" },
      },
    },
    { name: "variable.parameter.gcode", match: "\\b[A-FH-LN-SU-Z]\\b" },
  ],
};
