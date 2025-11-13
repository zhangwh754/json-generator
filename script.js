"use strict";

const NODE_TYPE = (function (globalWindow) {
  const rootNodeType = ["array", "object"];
  const childNodeType = [
    "array",
    "object",
    "number",
    "string",
    "boolean",
    "null",
  ];

  return {
    rootNodeType,
    childNodeType,
  };
})(window);

(function (globalWindow) {
  const { rootNodeType, childNodeType } = NODE_TYPE;
})(window);
