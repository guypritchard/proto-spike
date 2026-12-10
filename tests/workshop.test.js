import { expect, it } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { transformSync } from 'esbuild';
import * as controls from '../src/controls.js';
import * as jsxRuntime from 'react/jsx-runtime';
import { defaults, workshopOutput } from '../gallery/workshop.js';

it('generates escaped React expressions and a consistent handoff', () => {
  const config = { ...defaults, control: 'TextInput', label: '"><script>bad()</script>\n{test}', error: true };
  const { jsx, brief } = workshopOutput(config);
  expect(jsx).toContain(JSON.stringify(config.label));
  expect(jsx).toContain('Field, TextInput');
  expect(jsx).toContain('error="Please check this value."');
  expect(brief).toContain(JSON.stringify(config.label));
  expect(brief).toContain('actual host');
});
it('generates native segmented options and a valid fallback', () => {
  const { jsx, optionData } = workshopOutput({ ...defaults, control: 'SegmentedControl', options: '  , ', disabled: true });
  expect(optionData).toEqual([{ value: 'option-1', label: 'Option' }]);
  expect(jsx).toContain('defaultValue="option-1" disabled');
  expect(jsx).toContain(JSON.stringify(optionData));
});

it.each(['Button', 'TextInput', 'SegmentedControl'])('compiles and renders the %s handoff with special strings', control => {
  const label = '"><script>not markup</script>\n{value} & "quotes"';
  const { jsx } = workshopOutput({ ...defaults, control, label, help: label, options: `${label}, Second` });
  const compiled = transformSync(jsx, { loader: 'jsx', format: 'cjs', jsx: 'automatic' }).code;
  const module = { exports: {} };
  const require = name => {
    if (name === 'proto-spike/controls') return controls;
    if (name === 'react/jsx-runtime') return jsxRuntime;
    if (name.endsWith('.css')) return {};
    throw new Error(`Unexpected import ${name}`);
  };
  new Function('require', 'module', 'exports', compiled)(require, module, module.exports);
  const html = renderToStaticMarkup(React.createElement(module.exports.Example));
  expect(html).toContain('&lt;script&gt;not markup&lt;/script&gt;');
  expect(html).not.toContain('<script>');
  expect(html).toContain('data-ux-proposed');
});
