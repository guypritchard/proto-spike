import React, { useState } from 'react';
import { PrototypePanel } from '../src/controls.js';

export function PanelExample() {
  const [color, setColor] = useState('#1c519b');
  const [saved, setSaved] = useState('');
  return <section id="prototype-panel" className="example">
    <div className="example-heading"><span className="section-number">COMPONENT / PROTOTYPE PANEL</span>
      <h2>Prototype panel</h2><p>Put your own controls and layout inside a visible WIP shell. Their behavior stays yours.</p></div>
    <PrototypePanel title="Custom appearance" description="Try a color and attach a reference." data-ux-id="appearance-panel">
      <form className="panel-example-form" onSubmit={event => { event.preventDefault(); setSaved(color); }}>
        <div className="panel-example-row">
          <label>Accent color <input type="color" value={color} data-ux-id="appearance-color" onChange={event => setColor(event.target.value)} /></label>
          <output aria-label="Color preview" style={{ backgroundColor: color }} />
        </div>
        <label>Reference file <input type="file" name="reference" /></label>
        <button type="submit" data-ux-id="appearance-submit">Save appearance</button>
        {saved && <p role="status">Saved color: {saved}</p>}
      </form>
    </PrototypePanel>
    <details><summary>View example code</summary><pre><code>{`import { PrototypePanel } from 'proto-spike/controls';
import 'proto-spike/controls.css';

<PrototypePanel title="Custom appearance" data-ux-id="appearance-panel">
  <form onSubmit={saveAppearance}>
    <label>Accent color <input type="color" name="color" /></label>
    <button type="submit">Save appearance</button>
  </form>
</PrototypePanel>`}</code></pre></details>
  </section>;
}
