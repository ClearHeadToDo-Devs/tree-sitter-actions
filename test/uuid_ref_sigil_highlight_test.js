const assert = require('assert');
const fs = require('fs');
const path = require('path');

const queryPath = path.join(__dirname, '..', 'queries', 'actions', 'highlights.scm');
const query = fs.readFileSync(queryPath, 'utf8');
const rule = query.match(/^\(\(uuid_ref_sigil\)([^\n]*)$/m);

assert.ok(rule, 'UUID reference sigil should have an explicit highlight rule');
assert.match(
  rule[1],
  /^\s+@punctuation\.special(?:\s|\)|$)/,
  'UUID reference sigil should keep its literal # visible with punctuation highlighting'
);
assert.doesNotMatch(
  rule[1],
  /#set!\s+conceal/,
  'UUID reference sigil must not be concealed because it distinguishes UUID references from aliases'
);

console.log('UUID reference sigil remains visible and highlighted');
