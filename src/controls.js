import React, { forwardRef, useEffect, useId, useRef, useState } from 'react';

const h = React.createElement;
const classes = (...values) => values.filter(Boolean).join(' ');
const element = (tag, name, defaults = {}) => forwardRef(function Control({ className, ...props }, ref) {
  return h(tag, { ...defaults, ...props, ref, className: classes(`ps-${name}`, className) });
});

/** A WIP shell for arbitrary host-owned content, without styling its descendants. */
export const PrototypePanel = forwardRef(function PrototypePanel({ title, description, children, className, ...props }, ref) {
  const id = useId();
  const labelledBy = props['aria-labelledby'] || (props['aria-label'] ? undefined : title ? `${id}-title` : undefined);
  const describedBy = props['aria-describedby'] || (description ? `${id}-description` : undefined);
  return h('section', { ...props, ref, className: classes('ps-prototype-panel', className),
    'aria-label': props['aria-label'] || (!labelledBy ? 'Prototype' : undefined),
    'aria-labelledby': labelledBy, 'aria-describedby': describedBy },
    h('div', { className: 'ps-prototype-panel__header' },
      h('span', { className: 'ps-prototype-panel__legend' }, 'Prototype · WIP'),
      title && h('h3', { id: `${id}-title` }, title),
      description && h('p', { id: `${id}-description` }, description)),
    children);
});

export const Button = forwardRef(function Button({ variant = 'default', className, type = 'button', ...props }, ref) {
  return h('button', { ...props, type, ref, className: classes('ps-button', `ps-button--${variant}`, className) });
});
export const TextInput = element('input', 'input');
export const Textarea = element('textarea', 'input');
export const Select = element('select', 'input');
export const Checkbox = element('input', 'check', { type: 'checkbox' });
export const Radio = element('input', 'check', { type: 'radio' });
export const Switch = element('input', 'switch', { type: 'checkbox', role: 'switch' });
export const Range = element('input', 'range', { type: 'range' });
export const Card = element('div', 'card');
export const Badge = element('span', 'badge');
export const Alert = element('div', 'alert', { role: 'status' });
export const Table = element('table', 'table');

export const Disclosure = forwardRef(function Disclosure({ summary, children, className, ...props }, ref) {
  return h('details', { ...props, ref, className: classes('ps-disclosure', className) },
    h('summary', null, summary), children);
});
export const Progress = element('progress', 'progress');

/** Filtering is owned by the caller; onValueChange receives the updated string. */
export const SearchInput = forwardRef(function SearchInput({ value, defaultValue = '', onValueChange, onChange, disabled, className, ...props }, ref) {
  const [internal, setInternal] = useState(defaultValue);
  const initialValue = useRef(defaultValue);
  const inputRef = useRef(null);
  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form || value !== undefined) return;
    const reset = event => {
      queueMicrotask(() => {
        if (!event.defaultPrevented) setInternal(initialValue.current);
      });
    };
    form.addEventListener('reset', reset);
    return () => form.removeEventListener('reset', reset);
  });
  const current = value === undefined ? internal : value;
  function update(next) {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  }
  return h('div', { className: classes('ps-search', className) },
    h('input', { ...props, ref: node => {
      inputRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    }, type: 'search', className: 'ps-input', disabled, value: current,
      onChange: event => { update(event.target.value); onChange?.(event); } }),
    h('button', { type: 'button', className: 'ps-button', disabled: disabled || !current,
      'aria-label': 'Clear search', onClick: () => update('') }, 'Clear'));
});

export const Breadcrumbs = forwardRef(function Breadcrumbs({ items, label = 'Breadcrumb', className, ...props }, ref) {
  return h('nav', { ...props, ref, 'aria-label': label, className: classes('ps-breadcrumbs', className) },
    h('ol', null, items.map((item, index) => h('li', { key: index },
      index === items.length - 1 ? h('span', { 'aria-current': 'page' }, item.label) : h('a', { href: item.href }, item.label)))));
});

/** Native radio group; options are {value, label, disabled?}. */
export const SegmentedControl = forwardRef(function SegmentedControl({ label, options, name, value, defaultValue, onValueChange, disabled, className, ...props }, ref) {
  const id = useId();
  return h('fieldset', { ...props, ref, disabled, className: classes('ps-segmented', className) },
    h('legend', null, label),
    options.map(option => h('label', { key: option.value },
      h('input', { type: 'radio', name: name || id, value: option.value, disabled: option.disabled,
        ...(value !== undefined ? { checked: value === option.value } : { defaultChecked: defaultValue === option.value }),
        onChange: () => onValueChange?.(option.value) }), h('span', null, option.label))));
});

export const Pagination = forwardRef(function Pagination({ page, pageCount, onPageChange, label = 'Pagination', className, ...props }, ref) {
  return h('nav', { ...props, ref, 'aria-label': label, className: classes('ps-pagination', className) },
    h(Button, { disabled: page <= 1, onClick: () => onPageChange(page - 1) }, 'Previous'),
    h('span', { 'aria-live': 'polite' }, `Page ${page} of ${pageCount}`),
    h(Button, { disabled: page >= pageCount, onClick: () => onPageChange(page + 1) }, 'Next'));
});

/** Pass the field's id to its control and its describedBy to aria-describedby. */
export function Field({ id, label, hint, error, children, className }) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return h('div', { className: classes('ps-field', className) },
    h('label', { htmlFor: id }, label),
    typeof children === 'function' ? children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined }) : children,
    hint && h('small', { id: `${id}-hint` }, hint),
    error && h('small', { id: `${id}-error`, className: 'ps-error' }, error));
}

/** Automatic activation; tabs is an array of {id, label, content, disabled?}. */
export function Tabs({ tabs, defaultValue, value, onValueChange, label = 'Tabs', className }) {
  const prefix = useId();
  const [internal, setInternal] = useState(defaultValue ?? tabs.find(tab => !tab.disabled)?.id);
  const selected = value ?? internal;
  const refs = useRef([]);
  function select(tab, index) {
    if (value === undefined) setInternal(tab.id);
    onValueChange?.(tab.id);
    refs.current[index]?.focus();
  }
  function keyDown(event, index) {
    const enabled = tabs.map((tab, i) => !tab.disabled ? i : -1).filter(i => i !== -1);
    const position = enabled.indexOf(index);
    let next;
    if (event.key === 'ArrowRight') next = enabled[(position + 1) % enabled.length];
    if (event.key === 'ArrowLeft') next = enabled[(position - 1 + enabled.length) % enabled.length];
    if (event.key === 'Home') next = enabled[0];
    if (event.key === 'End') next = enabled[enabled.length - 1];
    if (next !== undefined) { event.preventDefault(); select(tabs[next], next); }
  }
  return h('div', { className: classes('ps-tabs', className) },
    h('div', { role: 'tablist', 'aria-label': label, className: 'ps-tablist' },
      tabs.map((tab, index) => h('button', {
        key: tab.id, ref: node => { refs.current[index] = node; }, type: 'button', role: 'tab',
        id: `${prefix}-tab-${index}`, 'aria-controls': `${prefix}-panel-${index}`,
        'aria-selected': selected === tab.id, tabIndex: selected === tab.id ? 0 : -1,
        disabled: tab.disabled, onClick: () => select(tab, index), onKeyDown: e => keyDown(e, index)
      }, tab.label))),
    tabs.map((tab, index) => h('div', { key: tab.id, role: 'tabpanel', id: `${prefix}-panel-${index}`,
      'aria-labelledby': `${prefix}-tab-${index}`, hidden: selected !== tab.id, tabIndex: 0 }, tab.content)));
}

/** Native modal dialog. onOpenChange must update open when Escape or a form closes it. */
export const Dialog = forwardRef(function Dialog({ open, onOpenChange, children, className, onClose, ...props }, forwardedRef) {
  const localRef = useRef(null);
  useEffect(() => {
    const dialog = localRef.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return h('dialog', { ...props, className: classes('ps-dialog', className), ref: node => {
    localRef.current = node;
    if (typeof forwardedRef === 'function') forwardedRef(node);
    else if (forwardedRef) forwardedRef.current = node;
  }, onClose: event => { onClose?.(event); onOpenChange?.(false); } }, children);
});
