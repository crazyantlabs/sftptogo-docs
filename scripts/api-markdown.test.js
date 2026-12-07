const test = require('node:test');
const assert = require('node:assert');
const { typeOf, fieldList } = require('../plugins/api-markdown');

test('a union whose variants share a type names each variant', () => {
  const teamMember = { title: 'CreatedByTeamMember', type: 'object', properties: { Id: { type: 'string' } } };
  const portalUser = { title: 'CreatedByPortalUser', type: 'object', properties: { Id: { type: 'string' } } };
  assert.strictEqual(typeOf({ oneOf: [teamMember, portalUser, { type: 'null' }] }), 'CreatedByTeamMember or CreatedByPortalUser or null');

  const byField = (kind) => ({ type: 'object', properties: { Kind: { type: 'string', enum: [kind] } } });
  assert.strictEqual(typeOf({ oneOf: [byField('team'), byField('portal')] }), '`Kind` `team` or `Kind` `portal`');

  const described = (description) => ({ type: 'object', description });
  assert.strictEqual(typeOf({ anyOf: [described('A team member.'), described('A web portal user.')] }), 'A team member or A web portal user');

  assert.strictEqual(typeOf({ oneOf: [{ type: 'object' }, { type: 'object' }] }), 'one of the options below');
  assert.strictEqual(typeOf({ oneOf: [{ type: 'string' }, { type: 'integer' }] }), 'string or integer');
});

test('a list in a field description stays a list under the field', () => {
  const schema = {
    type: 'object',
    properties: {
      Permission: {
        type: 'string',
        enum: ['read-only', 'read-write'],
        description: 'What the link allows.\n\n- `read-only`: download and list.\n- `read-write`: download, upload\n  and delete.\n\nOther values may be added.\n',
      },
    },
  };
  assert.deepStrictEqual(fieldList(schema), [
    '- `Permission` (string, optional): What the link allows. One of: `read-only`, `read-write`.',
    '  - `read-only`: download and list.',
    '  - `read-write`: download, upload and delete.',
    '',
    '  Other values may be added.',
  ]);
});
