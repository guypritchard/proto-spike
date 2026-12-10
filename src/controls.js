import React, { forwardRef, useEffect, useId, useRef, useState } from 'react';

const h = React.createElement;
const classes = (...values) => values.filter(Boolean).join(' ');
const element = (tag, name, defaults = {}) => forwardRef(function Control({ className, ...props }, ref) {
  return h(tag, { ...defaults, ...props, ref, className: classes(`ps-${name}`, className) });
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
