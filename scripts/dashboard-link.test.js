const { test } = require('node:test');
const assert = require('node:assert/strict');
const { dashboardPath } = require('./dashboard-link');

test('no cookie means signed out', () => {
  assert.equal(dashboardPath(''), null);
  assert.equal(dashboardPath('theme=dark; _ga=GA1.1.1'), null);
  assert.equal(dashboardPath(undefined), null);
});

test('an empty cookie means signed out', () => {
  assert.equal(dashboardPath('sftptogo-signed-in='), null);
  assert.equal(dashboardPath('a=1; sftptogo-signed-in=; b=2'), null);
});

test('a cookie that is not valid percent-encoding is ignored', () => {
  assert.equal(dashboardPath('sftptogo-signed-in=%E0%A4%A'), null);
  assert.equal(dashboardPath('sftptogo-signed-in=%2Forganizations%'), null);
});

test('a cookie whose name only ends with ours is not ours', () => {
  assert.equal(dashboardPath('x-sftptogo-signed-in=%2Forganizations'), null);
});

test('dashboard paths are used as they are', () => {
  assert.equal(dashboardPath('sftptogo-signed-in=%2Forganizations'), '/organizations');
  assert.equal(
    dashboardPath('a=1; sftptogo-signed-in=%2Forganizations%2Forg_Ab-12%2Fdashboard; b=2'),
    '/organizations/org_Ab-12/dashboard',
  );
  assert.equal(dashboardPath('sftptogo-signed-in=/organizations/org1/dashboard'), '/organizations/org1/dashboard');
  assert.equal(dashboardPath('sftptogo-signed-in=%2Forganizations%2Forg1'), '/organizations/org1');
});

test('the first cookie of that name wins', () => {
  assert.equal(
    dashboardPath('sftptogo-signed-in=%2Forganizations%2Fa%2Fdashboard; sftptogo-signed-in=%2Forganizations%2Fb%2Fdashboard'),
    '/organizations/a/dashboard',
  );
});

test('anything else falls back to /organizations', () => {
  for (const value of [
    '%2Fevil',
    '%2F%2Fevil.example',
    'https%3A%2F%2Fevil.example%2Forganizations',
    '%2Forganizations%2F..%2Fsettings',
    '%2Forganizations%2F%252e%252e%2Fdashboard',
    '%2Forganizations%2Forg1%2Fdashboard%2Fextra',
    '%2Forganizations%2Forg1%2Fusers',
    '%2Forganizations%2F',
    '%2Forganizations%3Fnext%3D%2F%2Fevil.example',
    '%2Forganizations%0A',
    'javascript%3Aalert(1)',
  ]) {
    assert.equal(dashboardPath(`sftptogo-signed-in=${value}`), '/organizations', value);
  }
});
