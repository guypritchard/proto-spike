// @vitest-environment jsdom
import React, { StrictMode } from 'react';
import { render, cleanup } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, expect, it } from 'vitest';
import { ProtoSpike } from '../src/react.js';

afterEach(cleanup);
it('is inert during server rendering and disabled by default', () => {
  expect(renderToString(React.createElement(ProtoSpike, { enabled: true }))).toBe('');
  render(React.createElement(ProtoSpike));
  expect(document.querySelector('#ux-proposal-discussion-host')).toBeNull();
});
it('handles StrictMode effects, option changes and unmount', () => {
  const tree = props => React.createElement(StrictMode, null, React.createElement(ProtoSpike, props));
  const view = render(tree({ enabled: true, proposal: 'first' }));
  expect(document.querySelectorAll('#ux-proposal-discussion-host')).toHaveLength(1);
  view.rerender(tree({ enabled: true, proposal: 'second' }));
  expect(document.querySelectorAll('#ux-proposal-discussion-host')).toHaveLength(1);
  view.rerender(tree({ enabled: false }));
  expect(document.querySelector('#ux-proposal-discussion-host')).toBeNull();
  view.unmount();
});
