const test = require('node:test');
const assert = require('node:assert/strict');
const {
  normalizeHex,
  contrastRatio,
  evaluateContrast,
  nudgeColorForContrast,
} = require('../contrast.js');

test('normalizeHex handles 3-digit, 6-digit, and invalid hex strings', () => {
  assert.equal(normalizeHex('#abc'), '#aabbcc');
  assert.equal(normalizeHex('  FFF '), '#ffffff');
  assert.equal(normalizeHex('0F172A'), '#0f172a');
  assert.equal(normalizeHex('#12345'), null);
  assert.equal(normalizeHex('not-a-color'), null);
});

test('contrastRatio computes expected WCAG ratios', () => {
  assert.equal(Math.round(contrastRatio('#000000', '#ffffff')), 21);
  assert.equal(contrastRatio('#336699', '#336699'), 1);
  const slateOnWhite = contrastRatio('#94a3b8', '#ffffff');
  assert.ok(slateOnWhite > 2.4 && slateOnWhite < 2.7);
});

test('evaluateContrast returns plain-English grades and flags', () => {
  const aaa = evaluateContrast(8.0);
  assert.equal(aaa.grade, 'AAA');
  assert.equal(aaa.aaNormal, true);
  assert.equal(aaa.aaaNormal, true);

  const aa = evaluateContrast(5.0);
  assert.equal(aa.grade, 'AA');
  assert.equal(aa.aaNormal, true);
  assert.equal(aa.aaaNormal, false);

  const largeOnly = evaluateContrast(3.5);
  assert.equal(largeOnly.grade, 'AA Large Only');
  assert.equal(largeOnly.aaNormal, false);
  assert.equal(largeOnly.aaLarge, true);

  const fail = evaluateContrast(2.0);
  assert.equal(fail.grade, 'Fail');
  assert.equal(fail.aaLarge, false);
});

test('nudgeColorForContrast finds a passing color on light and dark backgrounds', () => {
  const fixedLightBg = nudgeColorForContrast('#94a3b8', '#ffffff', 4.5);
  assert.ok(fixedLightBg);
  assert.ok(contrastRatio(fixedLightBg, '#ffffff') >= 4.5);

  const fixedDarkBg = nudgeColorForContrast('#334155', '#0f172a', 4.5);
  assert.ok(fixedDarkBg);
  assert.ok(contrastRatio(fixedDarkBg, '#0f172a') >= 4.5);
});
