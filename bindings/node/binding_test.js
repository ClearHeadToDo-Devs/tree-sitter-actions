const assert = require("node:assert");
const { test } = require("node:test");

const Parser = require("tree-sitter");

test("can load grammar", () => {
  const parser = new Parser();
  assert.doesNotThrow(() => parser.setLanguage(require(".")));
});

test("predecessor UUID references require a # sigil", () => {
  const language = require(".");
  const parser = new Parser();
  parser.setLanguage(language);

  function reference(value) {
    const tree = parser.parse(`[ ] Task <${value}`);
    assert.equal(tree.rootNode.hasError, false, `unexpected parse error for ${value}`);
    const node = tree.rootNode.descendantsOfType("predecessor_reference")[0];
    assert.ok(node, `expected a predecessor reference for ${value}`);
    return node;
  }

  for (const uuid of [
    "#019f335b-5899-70e1-8ab5-347633eaabce",
    "#0123456789abcdef0123456789abcdef",
  ]) {
    const node = reference(uuid).namedChild(0);
    assert.equal(node.type, "uuid_reference");
    assert.equal(node.childForFieldName("sigil").type, "uuid_ref_sigil");
    assert.equal(node.childForFieldName("value").type, "uuid_value");
  }

  for (const shortUuid of ["#abcd", "#a1b2c3d4"]) {
    const node = reference(shortUuid).namedChild(0);
    assert.equal(node.type, "uuid_reference");
    assert.equal(node.childForFieldName("value").type, "short_uuid_value");
  }

  for (const bare of [
    "abcd",
    "a00000a00/a",
    "019f335b-5899-70e1-8ab5-347633eaabce",
  ]) {
    const node = reference(bare).namedChild(0);
    assert.equal(node.type, "predecessor_name");
    assert.equal(node.text, bare);
  }

  const tooShort = parser.parse("[ ] Task <#abc");
  assert.equal(tooShort.rootNode.hasError, true);
  assert.equal(tooShort.rootNode.descendantsOfType("short_uuid_value").length, 0);
});

test("typed predecessor references remain typed", () => {
  const parser = new Parser();
  parser.setLanguage(require("."));

  for (const typed of ["c:project/charter", "a:project/action"]) {
    const tree = parser.parse(`[ ] Task <${typed}`);
    const node = tree.rootNode.descendantsOfType("predecessor_reference")[0];
    assert.equal(node.namedChild(0).type, "typed_reference");
    assert.equal(node.namedChild(0).text, typed);
  }
});
