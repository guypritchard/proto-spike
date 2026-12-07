import React, { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ProtoSpike } from '../src/react.js';
import '../dist/blueprint.css';

// Deliberately synthetic: this is not a product application or real user data.
function Fixture() {
  const [enabled, setEnabled] = useState(false);
  const [count, setCount] = useState(0);
  const [reverse, setReverse] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [render, setRender] = useState(0);
  return <>
    <h1>React browser test fixture</h1>
    <button onClick={() => setEnabled(!enabled)}>{enabled ? 'Disable overlay' : 'Enable overlay'}</button>
    <button onClick={() => setReverse(!reverse)}>Reorder</button>
    <button onClick={() => setHidden(!hidden)}>Toggle targets</button>
    <button onClick={() => setRender(render + 1)}>Rerender {render}</button>
    <a href="#/other">Navigate</a>
    <p>Host actions: <output data-testid="count">{count}</output></p>
    <section data-ux-proposed hidden={hidden}>
      {(reverse ? ['beta', 'alpha'] : ['alpha', 'beta']).map(name =>
        <button key={name} data-ux-id={name} onClick={() => setCount(count + 1)}>{name}</button>)}
    </section>
    <ProtoSpike enabled={enabled} proposal="browser-fixture" cssUrl="/dist/discussion.css" />
  </>;
}

createRoot(document.getElementById('app')).render(<StrictMode><Fixture /></StrictMode>);
