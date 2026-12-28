// Tests for leaving unpublished sections out of the spec (scripts/filter-api-spec.js).
// Run with `yarn test`; `yarn build` runs them first.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const { filterSpec, unpublishedIn, unusedComponents } = require('./filter-api-spec');
const { SPEC_PATH, UNPUBLISHED_TAGS } = require('./api-reference');

const BUNDLE = `openapi: 3.1.0
info:
  title: Example
  version: '2026-01-01'
tags:
  - name: Things
    description: Things you keep.
  - name: Hidden
    description: |
      Not published yet.

      Its second paragraph.
  - name: Other
    description: Other things.
paths:
  /things:
    get:
      operationId: ListThings
      tags:
        - Things
      responses:
        '200':
          $ref: '#/components/responses/ThingList'
        '404':
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Error'
              example:
                id: not_found
                message: Not found.
  /hidden/{id}:
    parameters:
      - $ref: '#/components/parameters/HiddenId'
    get:
      operationId: GetHidden
      tags:
        - Hidden
      responses:
        '200':
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Hidden'
        '500':
          content:
            application/json:
              example:
                id: hidden_failed
                message: It failed.
  /mixed:
    get:
      operationId: GetMixed
      tags:
        - Other
      responses:
        '200':
          description: OK.
    post:
      operationId: CreateHidden
      tags:
        - Hidden
      responses:
        '201':
          $ref: '#/components/responses/HiddenCreated'
components:
  securitySchemes:
    bearer:
      type: http
      scheme: bearer
  parameters:
    HiddenId:
      name: id
      in: path
  schemas:
    Thing:
      type: object
      properties:
        Name:
          type: string
        Inner:
          $ref: '#/components/schemas/Shared/properties/Inner'
    Hidden:
      type: object
      properties:
        Thing:
          $ref: '#/components/schemas/Thing'
        Detail:
          $ref: '#/components/schemas/HiddenDetail'
        Extra:
          $ref: '#/components/schemas/Shared'
    HiddenDetail:
      type: string
    Shared:
      type: object
      properties:
        Inner:
          type: string
    Error:
      type: object
      properties:
        id:
          type: string
          enum:
            - not_found
            - hidden_failed
            - never_seen
          x-enumDescriptions:
            not_found: Not found.
            hidden_failed: |
              Only the hidden section
              returns this.
            never_seen: In no example.
  responses:
    ThingList:
      description: The things.
      content:
        application/json:
          schema:
            type: array
            items:
              $ref: '#/components/schemas/Thing'
    HiddenCreated:
      description: Created.
`;

test('removes the section, what only it uses, and nothing else', () => {
  const { text } = filterSpec(BUNDLE, ['Hidden']);
  const spec = yaml.load(text);

  assert.deepEqual(spec.tags.map((tag) => tag.name), ['Things', 'Other']);
  assert.deepEqual(Object.keys(spec.paths), ['/things', '/mixed']);
  assert.deepEqual(Object.keys(spec.paths['/mixed']), ['get']);
  assert.deepEqual(Object.keys(spec.components.schemas), ['Thing', 'Shared', 'Error'], 'a component referred to from inside stays');
  assert.deepEqual(Object.keys(spec.components.responses), ['ThingList']);
  assert.equal(spec.components.parameters, undefined, 'a kind of component left empty goes');
  assert.ok(spec.components.securitySchemes.bearer, 'security schemes stay');
  // An error id only the removed operations return goes; one in no example stays.
  assert.deepEqual(spec.components.schemas.Error.properties.id.enum, ['not_found', 'never_seen']);
  assert.deepEqual(Object.keys(spec.components.schemas.Error.properties.id['x-enumDescriptions']), ['not_found', 'never_seen']);
  assert.deepEqual(unusedComponents(spec), []);
});

test('keeps every other line as it was', () => {
  const { text } = filterSpec(BUNDLE, ['Hidden']);
  const kept = BUNDLE.split('\n');
  let at = 0;
  for (const line of text.split('\n')) {
    at = kept.indexOf(line, at);
    assert.notEqual(at, -1, `"${line}" is not a line of the bundle, in order`);
    at++;
  }
  assert.doesNotMatch(text, /Hidden|hidden/);
});

test('a spec with no such section comes back unchanged', () => {
  assert.equal(filterSpec(BUNDLE, ['Nothing']).text, BUNDLE);
});

test('fails when something left links to a removed page', () => {
  const linked = BUNDLE.replace('Other things.', 'Other things. See [hidden](https://sftptogo.com/docs/api/get-hidden).');
  assert.throws(() => filterSpec(linked, ['Hidden']), /api\/get-hidden/);
});

test('the committed spec has no section that is not published yet', () => {
  const spec = yaml.load(fs.readFileSync(path.join(__dirname, '..', SPEC_PATH), 'utf8'));
  assert.deepEqual(
    unpublishedIn(spec, UNPUBLISHED_TAGS),
    [],
    'Run node scripts/filter-api-spec.js <bundle> to copy the bundle in (README.md, "API reference").',
  );
  assert.deepEqual(unusedComponents(spec), []);
});
