const test = require('node:test');
const assert = require('node:assert');
const { typeOf, fieldList, isFieldLine } = require('../plugins/api-markdown');

const object = (extra) => ({ type: 'object', properties: { Id: { type: 'string' } }, ...extra });

test('a union whose variants share a type names each variant', () => {
  const teamMember = object({ title: 'CreatedByTeamMember' });
  const portalUser = object({ title: 'CreatedByPortalUser' });
  assert.strictEqual(typeOf({ oneOf: [teamMember, portalUser, { type: 'null' }] }), 'CreatedByTeamMember or CreatedByPortalUser or null');

  // A field that tells them apart, skipping one that every variant shares.
  const tagged = (kind, fixed) => ({ type: 'object', properties: { Version: { const: 1 }, Kind: fixed(kind) } });
  assert.strictEqual(typeOf({ oneOf: [tagged('team', (v) => ({ enum: [v] })), tagged('portal', (v) => ({ const: v }))] }), '`Kind` `team` or `Kind` `portal`');

  const described = (description) => object({ description });
  assert.strictEqual(typeOf({ anyOf: [described('A team member.'), described('A web portal user.')] }), 'A team member or A web portal user');
});

test('a union whose variants cannot be named apart falls back', () => {
  // Same titles: options with fields are listed below the field.
  assert.strictEqual(typeOf({ oneOf: [object({ title: 'Same' }), object({ title: 'Same' })] }), 'one of the options below');
  assert.strictEqual(typeOf({ oneOf: [object(), object(), { type: 'null' }] }), 'one of the options below or null');
  // Nothing is listed below for plain values, so keep their types.
  assert.strictEqual(typeOf({ oneOf: [{ type: 'string', enum: ['a'] }, { type: 'string', pattern: 'x' }] }), 'string or string');
  assert.strictEqual(typeOf({ oneOf: [{ type: 'string' }, { type: 'integer' }] }), 'string or integer');
});

const permission = {
  type: 'string',
  enum: ['read-only', 'read-write'],
  description: 'What the link allows.\nSee the policy.\n\n- `read-only`: download and list.\n- `read-write`: download, upload\n  and delete.\n\nOther values may be added.\n',
};

test('a list in a field description stays a list under the field', () => {
  assert.deepStrictEqual(fieldList({ type: 'object', properties: { Permission: permission } }), [
    '- `Permission` (string, optional): What the link allows. See the policy. One of: `read-only`, `read-write`.',
    '  * `read-only`: download and list.',
    '  * `read-write`: download, upload and delete.',
    '',
    '  Other values may be added.',
  ]);
});

test('a description list keeps its indent in a nested field and stays apart from sub-fields', () => {
  const schema = {
    type: 'object',
    properties: {
      Link: {
        type: 'object',
        description: 'The link.\n\n1. Created.\n2. Opened.\n',
        properties: { Permission: permission, Id: { type: 'string' } },
      },
    },
  };
  assert.deepStrictEqual(fieldList(schema), [
    '- `Link` (object, optional): The link.',
    '  1. Created.',
    '  2. Opened.',
    '  - `Permission` (string, optional): What the link allows. See the policy. One of: `read-only`, `read-write`.',
    '    * `read-only`: download and list.',
    '    * `read-write`: download, upload and delete.',
    '',
    '    Other values may be added.',
    '  - `Id` (string, optional)',
  ]);
});

test('a description that starts with a list, and a number that only wraps', () => {
  const schema = {
    type: 'object',
    properties: {
      Mode: { type: 'string', maxLength: 5, description: '* `a`: first.\n* `b`: second.\n' },
      Limit: { type: 'integer', description: 'The limit is\n100. After that, requests fail.' },
    },
  };
  assert.deepStrictEqual(fieldList(schema), [
    '- `Mode` (string, optional): At most 5 characters.',
    '  * `a`: first.',
    '  * `b`: second.',
    '- `Limit` (integer, optional): The limit is 100. After that, requests fail.',
  ]);
});

test('the coverage check counts field lines, not description bullets', () => {
  const markdown = fieldList({ type: 'object', properties: { Permission: permission } }).join('\n');
  assert.ok(isFieldLine(markdown, 'Permission'));
  assert.ok(!isFieldLine(markdown, 'read-only'));
  assert.ok(isFieldLine('- `Link`: the next page.', 'Link'));
  assert.ok(!isFieldLine('- `Link` is a header.', 'Link'));
});
