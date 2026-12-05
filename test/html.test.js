import test from 'node:test';
import assert from 'node:assert/strict';
import { html, raw, setHtml, SafeHtml, escapeHtml } from '../src/utils.js';

test('escapes interpolated strings', () => {
  const evil = '<img src=x onerror="alert(1)">';
  assert.equal(html`<b>${evil}</b>`.value, '<b>&lt;img src=x onerror=&quot;alert(1)&quot;&gt;</b>');
});

test('escapes attribute-breaking quotes', () => {
  assert.equal(html`<a title="${'" onclick="x'}">`.value, '<a title="&quot; onclick=&quot;x">');
});

test('keeps nested SafeHtml and arrays intact', () => {
  const items = ['a', '<b>'].map(i => html`<li>${i}</li>`);
  assert.equal(html`<ul>${items}</ul>`.value, '<ul><li>a</li><li>&lt;b&gt;</li></ul>');
});

test('null, undefined and false render as nothing; 0 renders', () => {
  assert.equal(html`${null}|${undefined}|${false}|${0}`.value, '|||0');
});

test('raw() opts out of escaping', () => {
  assert.equal(html`${raw('<svg/>')}`.value, '<svg/>');
});

test('setHtml refuses plain strings', () => {
  const el = { innerHTML: '' };
  assert.throws(() => setHtml(el, '<b>x</b>'), TypeError);
  setHtml(el, html`<b>ok</b>`);
  assert.equal(el.innerHTML, '<b>ok</b>');
  assert.ok(html`x` instanceof SafeHtml);
});

test('escapeHtml handles nullish', () => {
  assert.equal(escapeHtml(null), '');
  assert.equal(escapeHtml("O'Neil & <Co>"), 'O&#39;Neil &amp; &lt;Co&gt;');
});
