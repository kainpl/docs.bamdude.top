// PromQL for Shiki: comments, functions and aggregations, `by`/`without` and the like,
// label matchers, strings, durations and numbers.
export default {
  name: "promql",
  scopeName: "source.promql",
  patterns: [
    { name: "comment.line.number-sign.promql", match: "#.*$" },
    { name: "string.quoted.double.promql", match: '"(?:[^"\\\\]|\\\\.)*"' },
    {
      name: "keyword.operator.word.promql",
      match: "\\b(?:by|without|on|ignoring|group_left|group_right|bool|offset|and|or|unless)\\b",
    },
    {
      name: "support.function.aggregation.promql",
      match: "\\b(?:sum|min|max|avg|group|stddev|stdvar|count|count_values|bottomk|topk|quantile)\\b(?=\\s*(?:by|without|\\())",
    },
    { name: "support.function.promql", match: "\\b[a-z_]+(?=\\s*\\()" },
    {
      name: "meta.label-matchers.promql",
      begin: "\\{",
      end: "\\}",
      patterns: [
        { name: "string.quoted.double.promql", match: '"(?:[^"\\\\]|\\\\.)*"' },
        { name: "keyword.operator.match.promql", match: "=~|!~|!=|=" },
        { name: "entity.name.tag.label.promql", match: "[a-zA-Z_][a-zA-Z0-9_]*" },
      ],
    },
    { name: "constant.other.duration.promql", match: "\\b\\d+(?:ms|s|m|h|d|w|y)\\b" },
    { name: "constant.numeric.promql", match: "\\b\\d+(?:\\.\\d+)?(?:e[+-]?\\d+)?\\b" },
    { name: "keyword.operator.promql", match: "==|!=|>=|<=|[-+*/%^<>]" },
    { name: "variable.other.metric.promql", match: "\\b[a-zA-Z_:][a-zA-Z0-9_:]*\\b" },
  ],
};
