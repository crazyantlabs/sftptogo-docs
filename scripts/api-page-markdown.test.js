// Tests for the plan box (`x-plan`). Run with `yarn test`; `yarn build` runs them first.
const test = require('node:test');
const assert = require('node:assert/strict');
const { planNotice, planText } = require('./api-page-markdown');

const PRICING = 'Read more about our different plans [here](https://sftptogo.com/pricing).';

test('a single feature with a field path keeps the path as code', () => {
  assert.equal(
    planNotice({ feature: 'inbound-rules', appliesTo: 'Settings.Network.InboundRules' }),
    `:::info\n\nOnly some plans include inbound rules (\`Settings.Network.InboundRules\`). ${PRICING}\n\n:::`,
  );
});

test('a single limit is one sentence', () => {
  assert.equal(planText({ limit: 'credentials' }), `Counts against your plan's credentials limit. ${PRICING}`);
});

test('a list of one reads like a single object', () => {
  assert.equal(planText([{ limit: 'credentials' }]), planText({ limit: 'credentials' }));
});

test('a list of several is one box with a bullet each and the pricing link once', () => {
  const notice = planNotice([
    { feature: 'share-links', appliesTo: 'share links', limit: 'share links' },
    { feature: 'web-portal', appliesTo: 'login links' },
  ]);
  assert.equal(
    notice,
    [
      ':::info',
      '',
      'This operation depends on your plan:',
      '',
      "- Only some plans include share links. Counts against your plan's share links limit.",
      '- Only some plans include web portal (login links).',
      '',
      PRICING,
      '',
      ':::',
    ].join('\n'),
  );
  assert.equal(notice.split(PRICING).length - 1, 1);
});

test('an unknown shape still says a plan applies', () => {
  assert.equal(planText('enterprise'), `What this operation can do depends on your plan. ${PRICING}`);
  assert.match(planText([{ tier: 'x' }, { feature: 'sso' }]), /- What this operation can do depends on your plan\.\n- Only some plans include sso\./);
});

test('spec text is reduced to safe words and paths', () => {
  assert.equal(planText({ feature: '<b>{x}</b>', appliesTo: 'a.b{c}' }), `Only some plans include bxb (\`a.bc\`). ${PRICING}`);
});

const { versionLabel } = require('./api-reference');

test('the introduction badge says when a dated spec last changed', () => {
  assert.equal(versionLabel('2026-11-30'), 'Last updated: 2026-11-30');
});

test('a version that is not a real date keeps the Version label', () => {
  assert.equal(versionLabel('1.2.0'), 'Version: 1.2.0');
  assert.equal(versionLabel('2026-02-30'), 'Version: 2026-02-30');
  assert.equal(versionLabel('2026-13-01'), 'Version: 2026-13-01');
  assert.equal(versionLabel('2026-07-32'), 'Version: 2026-07-32');
  assert.equal(versionLabel('2026-7-31'), 'Version: 2026-7-31');
  assert.equal(versionLabel(''), '');
});
