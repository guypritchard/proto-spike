import React, { useState } from 'react';
import { Button, Field, TextInput, SegmentedControl } from '../src/controls.js';
import { defaults, workshopOutput } from './workshop.js';

export function Workshop() {
  const [config, setConfig] = useState(defaults);
  const [message, setMessage] = useState('');
  const { jsx, brief, optionData } = workshopOutput(config);
  const update = (key, value) => setConfig(previous => ({ ...previous, [key]: value }));
  async function copy(text, label) {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(text);
      setMessage(`${label} copied.`);
    } catch {
      setMessage(`Could not copy ${label}. Select and copy the text below manually.`);
    }
  }
  return <section id="workshop" className="example workshop">
    <span className="section-number">UTILITY / CONTROL WORKSHOP</span>
    <h2>Start with a familiar control.</h2>
    <p>Shape a constrained starting point, not a production component. Novel behavior still needs agent implementation and actual-host validation.</p>
    <div className="workshop-grid">
      <div className="workshop-editor">
        <label>Starting control<select value={config.control} onChange={e => update('control', e.target.value)}><option>Button</option><option>TextInput</option><option>SegmentedControl</option></select></label>
        <label>Component name<input value={config.name} onChange={e => update('name', e.target.value)} /></label>
        <label>Label<input value={config.label} onChange={e => update('label', e.target.value)} /></label>
        <label>Help / context<input value={config.help} onChange={e => update('help', e.target.value)} /></label>
        {config.control === 'SegmentedControl' && <label>Options (comma separated)<input value={config.options} onChange={e => update('options', e.target.value)} /></label>}
        {config.control === 'Button' && <label>Variant<select value={config.variant} onChange={e => update('variant', e.target.value)}><option>primary</option><option>default</option><option>quiet</option></select></label>}
        <label><input type="checkbox" checked={config.disabled} onChange={e => update('disabled', e.target.checked)} /> Disabled</label>
        {config.control === 'TextInput' && <label><input type="checkbox" checked={config.error} onChange={e => update('error', e.target.checked)} /> Show error</label>}
        <button type="button" onClick={() => { setConfig(defaults); setMessage('Defaults restored.'); }}>Reset defaults</button>
      </div>
      <div><h3>Live preview</h3><div className="sample" data-ux-proposed data-ux-id="workshop-preview">
        {config.control === 'Button' && <Button variant={config.variant} disabled={config.disabled}>{config.label}</Button>}
        {config.control === 'TextInput' && <Field id="workshop-preview-field" label={config.label} hint={config.help} error={config.error ? 'Please check this value.' : undefined}>{props => <TextInput {...props} disabled={config.disabled} />}</Field>}
        {config.control === 'SegmentedControl' && <SegmentedControl key={config.options} label={config.label} options={optionData} defaultValue="option-1" disabled={config.disabled} />}
      </div></div>
    </div>
    <div className="workshop-output">
      <div className="row"><button type="button" onClick={() => copy(jsx, 'JSX')}>Copy JSX</button><button type="button" onClick={() => copy(brief, 'agent brief')}>Copy agent brief</button></div>
      <p role="status">{message}</p>
      <label>Generated JSX<textarea readOnly rows={10} value={jsx} onFocus={e => e.target.select()} /></label>
      <label>Agent handoff brief<textarea readOnly rows={8} value={brief} onFocus={e => e.target.select()} /></label>
    </div>
  </section>;
}
