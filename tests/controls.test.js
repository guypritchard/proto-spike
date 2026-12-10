// @vitest-environment jsdom
import React, { createRef } from 'react';
import { render, cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { Button, Field, TextInput, Tabs, Disclosure, Progress, SearchInput, Breadcrumbs, SegmentedControl, Pagination } from '../src/controls.js';

afterEach(cleanup);
it('forwards native props and refs and connects field descriptions', () => {
  const ref = createRef();
  render(React.createElement(Field, { id: 'name', label: 'Name', hint: 'Hint', error: 'Required' },
    props => React.createElement(TextInput, { ...props, ref, defaultValue: 'Draft' })));
  expect(ref.current.value).toBe('Draft');
  expect(screen.getByLabelText('Name').getAttribute('aria-describedby')).toBe('name-hint name-error');
  expect(ref.current.getAttribute('aria-invalid')).toBe('true');
});
it('exposes native disclosure, progress and navigation semantics', () => {
  render(React.createElement('div', null,
    React.createElement(Disclosure, { summary: 'More' }, 'Details'),
    React.createElement(Progress, { 'aria-label': 'Loading', value: 2, max: 4 }),
    React.createElement(Progress, { 'aria-label': 'Waiting' }),
    React.createElement(Breadcrumbs, { items: [{ label: 'Home', href: '/' }, { label: 'Here' }] })));
  expect(screen.getByText('More').parentElement.tagName).toBe('DETAILS');
  expect(screen.getByRole('progressbar', { name: 'Loading' }).value).toBe(2);
  expect(screen.getByRole('progressbar', { name: 'Waiting' }).hasAttribute('value')).toBe(false);
  expect(screen.getByText('Here').getAttribute('aria-current')).toBe('page');
});
it('clears uncontrolled and controlled search without owning filtering', () => {
  const change = vi.fn();
  const { rerender } = render(React.createElement(SearchInput, { 'aria-label': 'Search', defaultValue: 'hello', onValueChange: change }));
  fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
  expect(screen.getByRole('searchbox').value).toBe('');
  expect(change).toHaveBeenCalledWith('');
  rerender(React.createElement(SearchInput, { 'aria-label': 'Search', value: 'fixed', onValueChange: change }));
  fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
  expect(screen.getByRole('searchbox').value).toBe('fixed');
});
it('restores an uncontrolled search on form reset and respects canceled resets', async () => {
  render(React.createElement('form', null,
    React.createElement(SearchInput, { 'aria-label': 'Search', defaultValue: 'initial' }),
    React.createElement('button', { type: 'reset' }, 'Reset')));
  const input = screen.getByRole('searchbox');
  fireEvent.change(input, { target: { value: 'edited' } });
  fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
  await vi.waitFor(() => expect(input.value).toBe('initial'));
  fireEvent.change(input, { target: { value: 'kept' } });
  input.form.addEventListener('reset', event => event.preventDefault(), { once: true });
  fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
  await Promise.resolve();
  expect(input.value).toBe('kept');
});
it('uses native single-choice radios and caller-controlled pagination', () => {
  const change = vi.fn();
  render(React.createElement('div', null,
    React.createElement(SegmentedControl, { label: 'Size', defaultValue: 'a', onValueChange: change, options: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }] }),
    React.createElement(Pagination, { page: 1, pageCount: 3, onPageChange: change })));
  fireEvent.click(screen.getByRole('radio', { name: 'B' }));
  expect(screen.getByRole('radio', { name: 'B' }).checked).toBe(true);
  expect(screen.getByRole('radio', { name: 'A' }).checked).toBe(false);
  expect(screen.getByRole('button', { name: 'Previous' }).disabled).toBe(true);
  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  expect(change).toHaveBeenCalledWith(2);
  expect(screen.getByText('Page 1 of 3')).toBeTruthy();
});
it('keeps controlled segmented selection with its owner', () => {
  const onValueChange = vi.fn();
  const options = [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }];
  const { rerender } = render(React.createElement(SegmentedControl, { label: 'Size', value: 'a', options, onValueChange }));
  fireEvent.click(screen.getByRole('radio', { name: 'B' }));
  expect(onValueChange).toHaveBeenCalledWith('b');
  expect(screen.getByRole('radio', { name: 'A' }).checked).toBe(true);
  rerender(React.createElement(SegmentedControl, { label: 'Size', value: 'b', options, onValueChange }));
  expect(screen.getByRole('radio', { name: 'B' }).checked).toBe(true);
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
