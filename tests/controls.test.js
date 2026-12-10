// @vitest-environment jsdom
import React, { createRef } from 'react';
import { render, cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { Button, Field, TextInput, Tabs } from '../src/controls.js';

afterEach(cleanup);
it('forwards native props and refs and connects field descriptions', () => {
  const ref = createRef();
  render(React.createElement(Field, { id: 'name', label: 'Name', hint: 'Hint', error: 'Required' },
    props => React.createElement(TextInput, { ...props, ref, defaultValue: 'Draft' })));
  expect(ref.current.value).toBe('Draft');
  expect(screen.getByLabelText('Name').getAttribute('aria-describedby')).toBe('name-hint name-error');
  expect(ref.current.getAttribute('aria-invalid')).toBe('true');
});
it('defaults button to non-submit and handles tab navigation', () => {
  const change = vi.fn();
  render(React.createElement('div', null, React.createElement(Button, null, 'Action'),
    React.createElement(Tabs, { onValueChange: change, tabs: [
      { id: 'a', label: 'A', content: 'Panel A' }, { id: 'disabled', label: 'Disabled', disabled: true },
      { id: 'b', label: 'B', content: 'Panel B' }
    ] })));
  expect(screen.getByText('Action').type).toBe('button');
  fireEvent.keyDown(screen.getByRole('tab', { name: 'A' }), { key: 'ArrowRight' });
  expect(change).toHaveBeenCalledWith('b');
  expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'B' }));
  expect(screen.getByRole('tabpanel').textContent).toBe('Panel B');
});
