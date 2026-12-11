import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { optimize } from "svgo";
import { parse, stringify } from "css-what";

test("the fixed CSS parser supports the selector consumer's Node 24 require path", () => {
  const nodeRequire = createRequire(import.meta.url);
  const parser = nodeRequire("css-what");
  assert.equal(typeof parser.parse, "function");
  assert.equal(stringify(parser.parse("svg > path.icon")), "svg > path.icon");
});
test("fixed parser rejects raw stylesheet structural delimiters", () => {
  assert.throws(() => parse(".scope }body{color:red}x"));
});
test("deep selectors parse and serialize without recursive stack exhaustion", () => {
  const selector = ":not(".repeat(2000) + "path" + ")".repeat(2000);
  assert.equal(stringify(parse(selector)), selector);
});
test("SVGO can inline CSS using the existing css-select consumer and fixed parser", () => {
  const result = optimize('<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><style>.icon{fill:red}</style><path class="icon" d="M0 0h16v16H0z"/></svg>', { multipass: true });
  assert.equal(typeof result.data, "string");
  assert.match(result.data, /<svg\b/u);
  assert.match(result.data, /(?:fill="(?:red|#f00)"|style="fill:(?:red|#f00)")/u);
  assert.doesNotMatch(result.data, /<style\b/u);
});
