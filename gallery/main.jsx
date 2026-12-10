import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ProtoSpike } from '../src/react.js';
import { Button, TextInput, Textarea, Select, Checkbox, Radio, Switch, Range, Field, Card, Badge, Alert, Tabs, Dialog, Table, Disclosure, Progress, SearchInput, Breadcrumbs, SegmentedControl, Pagination } from '../src/controls.js';
import { PanelExample } from './PanelExample.jsx';
import '../dist/blueprint.css';
import '../src/controls.css';
import discussionCss from '../dist/discussion.css?url';
import './style.css';

const tabs = [
  { id: 'overview', label: 'Overview', content: 'A small idea, ready for discussion.' },
  { id: 'details', label: 'Details', content: 'Use the arrow keys to move between tabs.' },
  { id: 'history', label: 'History', content: 'Notes stay local to your browser.' }
];

function Example({ id, title, description, code, children }) {
  return <section id={id} className="example">
    <div className="example-heading"><span className="section-number">COMPONENT / {id.toUpperCase()}</span><h2>{title}</h2><p>{description}</p></div>
    <div className="sample" data-ux-proposed data-ux-id={`gallery-${id}`}>{children}</div>
    <details><summary>View example code</summary><pre><code>{code}</code></pre></details>
  </section>;
}

function App() {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);
  const [review, setReview] = useState(false);
  const [name, setName] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(false);
  const [volume, setVolume] = useState(40);
  const [modal, setModal] = useState(false);
  const [count, setCount] = useState(0);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  return <div className="layout">
    <aside className="sidebar">
      <a className="brand" href="#start">PROTO<span> / </span>SPIKE</a>
      <p className="sidebar-label">FIELD GUIDE <span>01 — 06</span></p>
      <nav aria-label="Gallery sections">
        <a href="#start">Introduction</a><a href="#buttons">Buttons</a><a href="#forms">Form controls</a>
        <a href="#choices">Choices</a><a href="#feedback">Feedback &amp; data</a><a href="#tabs">Tabs</a><a href="#dialog">Dialog</a><a href="#more-controls">More controls</a><a href="#prototype-panel">Prototype panel</a>
      </nav>
      <div className="sidebar-note">A small toolkit for<br/><strong>unfinished ideas.</strong></div>
    </aside>
    <main>
      <header id="start" className="intro">
        <div className="eyebrow">PROTO SPIKE / COMPONENT LIBRARY <span>V 0.1</span></div>
        <h1>Make the idea<br/><em>visible.</em></h1>
        <p>Functional controls for work in progress. Sketch a direction, try the interaction, and invite a conversation—without mistaking the prototype for a finished product.</p>
        <div className="intro-meta"><span>● &nbsp; WIP BY DESIGN</span>{import.meta.env.DEV && <a href="/demo/">Explore the original demo ↗</a>}</div>
      </header>
      <div className="content">
        <section className="getting-started">
          <div><span className="section-number">GET STARTED / 01</span><h2>Build in the open.</h2><p>Import the optional React controls and styles. Mark only the region you are proposing; your host remains your own.</p></div>
          <pre><code>{`import { Button } from 'proto-spike/controls';\nimport 'proto-spike/blueprint.css';\nimport 'proto-spike/controls.css';\n\n<section data-ux-proposed>\n  <Button variant="primary">Try it</Button>\n</section>`}</code></pre>
        </section>
        <div className="review-bar"><div><strong>Review this gallery</strong><p>Opt in to local UX notes. Nothing is sent to a server.</p></div><label><input type="checkbox" checked={review} onChange={e => setReview(e.target.checked)} /> Enable review</label></div>
        <ProtoSpike enabled={review} proposal="controls-gallery" cssUrl={discussionCss} />
        <Example id="buttons" title="Buttons" description="Actions with a clear hierarchy. Disabled controls retain native semantics." code={`<Button variant="primary">Save draft</Button>\n<Button>Preview</Button>\n<Button variant="quiet">Cancel</Button>\n<Button disabled>Unavailable</Button>`}>
          <div className="row"><Button variant="primary" onClick={() => setCount(count + 1)}>Save draft</Button><Button onClick={() => setCount(0)}>Preview</Button><Button variant="quiet">Cancel</Button><Button disabled>Unavailable</Button></div>
          <p aria-live="polite">Draft saves: {count}</p>
        </Example>
        <Example id="forms" title="Form controls" description="Native inputs, labels and inline feedback. Submit the empty field to see validation." code={`<Field id="name" label="Project name" hint="A short working title." error={error ? 'Enter a project name.' : undefined}>\n  {props => <TextInput {...props} value={name} onChange={e => setName(e.target.value)} />}\n</Field>\n<Button type="submit" variant="primary">Save project</Button>`}>
          <form noValidate onSubmit={e => { e.preventDefault(); setError(!name.trim()); setSubmitted(!!name.trim()); }}>
            <Field id="project-name" label="Project name" hint="A short working title." error={error ? 'Enter a project name.' : undefined}>{props => <TextInput {...props} value={name} onChange={e => setName(e.target.value)} />}</Field>
            <Field id="project-notes" label="Notes" hint="Optional context for your team.">{props => <Textarea {...props} rows={3} />}</Field>
            <Field id="project-stage" label="Stage">{props => <Select {...props} defaultValue="exploring"><option value="exploring">Exploring</option><option value="testing">Testing</option></Select>}</Field>
            <Button type="submit" variant="primary">Save project</Button> {submitted && <span role="status">Saved locally for this demo.</span>}
          </form>
        </Example>
        <Example id="choices" title="Choices &amp; range" description="The browser handles state, keyboard interaction and form submission." code={`<label><Checkbox defaultChecked /> Include notes</label>\n<label><Radio name="density" value="compact" /> Compact</label>\n<label><Switch /> Show grid</label>\n<label htmlFor="detail">Detail level</label>\n<Range id="detail" min="0" max="100" value={volume} onChange={e => setVolume(Number(e.target.value))} />`}>
          <div className="choices"><label><Checkbox defaultChecked /> Include notes</label><fieldset><legend>Density</legend><label><Radio name="density" value="compact" defaultChecked /> Compact</label> <label><Radio name="density" value="spacious" /> Spacious</label></fieldset><label><Switch /> Show grid</label><label htmlFor="range">Detail level: {volume}</label><Range id="range" min="0" max="100" value={volume} onChange={e => setVolume(Number(e.target.value))} /></div>
        </Example>
        <Example id="feedback" title="Feedback &amp; data" description="Group related information and make status visible in words, not color alone." code={`<Card><Badge>In progress</Badge><p>Review handoff</p></Card>\n<Alert>Changes are stored locally.</Alert>\n<Table><thead>…</thead><tbody>…</tbody></Table>`}>
          <div className="stack"><Card><Badge>In progress</Badge><p>Review handoff</p></Card><Alert>Changes are stored locally.</Alert><Table><thead><tr><th scope="col">Item</th><th scope="col">Status</th></tr></thead><tbody><tr><td>Handoff</td><td>Exploring</td></tr></tbody></Table></div>
        </Example>
        <Example id="tabs" title="Tabs" description="Arrow keys move and activate; Home and End jump to the edges." code={`<Tabs label="Project information" tabs={[\n  { id: 'overview', label: 'Overview', content: 'A small idea.' },\n  { id: 'details', label: 'Details', content: 'More information.' }\n]} />`}>
          <Tabs label="Project information" tabs={tabs} />
        </Example>
        <Example id="dialog" title="Dialog" description="A native modal keeps focus in context and closes on Escape." code={`const [open, setOpen] = useState(false);\n<Button onClick={() => setOpen(true)}>Open dialog</Button>\n<Dialog open={open} onOpenChange={setOpen} aria-labelledby="dialog-title">\n  <h3 id="dialog-title">Share this idea?</h3>\n  <Button onClick={() => setOpen(false)}>Close</Button>\n</Dialog>`}>
          <Button onClick={() => setModal(true)}>Open dialog</Button>
          <Dialog open={modal} onOpenChange={setModal} aria-labelledby="dialog-title"><h3 id="dialog-title">Share this idea?</h3><p>This is a local example. No data will be sent.</p><Button onClick={() => setModal(false)}>Close</Button></Dialog>
        </Example>
        <Example id="more-controls" title="More common controls" description="Native disclosure, progress, search, navigation and single-choice radios. Search filtering and pagination are owned by the caller." code={`<Disclosure summary="Details">More context</Disclosure>\n<label htmlFor="progress">Upload progress</label><Progress id="progress" value={60} max={100} />\n<SearchInput aria-label="Search" value={query} onValueChange={setQuery} />\n<Breadcrumbs items={[{label: 'Home', href: '/'}, {label: 'Current'}]} />\n<SegmentedControl label="Density" options={[{value: 'a', label: 'Compact'}, {value: 'b', label: 'Spacious'}]} defaultValue="a" />\n<Pagination page={page} pageCount={3} onPageChange={setPage} />`}>
          <div className="stack">
            <Disclosure summary="Why prototype?"><p>Discuss the idea before committing to a design.</p></Disclosure>
            <div><label htmlFor="upload-progress">Upload progress</label> <Progress id="upload-progress" value={60} max={100} /></div>
            <div><label htmlFor="gallery-search">Search examples</label><SearchInput id="gallery-search" value={query} onValueChange={setQuery} /><p>Matching: {['Buttons', 'Forms', 'Tabs'].filter(item => item.toLowerCase().includes(query.toLowerCase())).join(', ') || 'None'}</p></div>
            <Breadcrumbs items={[{ label: 'Gallery', href: '#start' }, { label: 'More controls' }]} />
            <SegmentedControl label="Display density" options={[{ value: 'compact', label: 'Compact' }, { value: 'spacious', label: 'Spacious' }]} defaultValue="compact" />
            <Pagination page={page} pageCount={3} onPageChange={setPage} />
          </div>
        </Example>
        <PanelExample />
        <footer>PROTO SPIKE <span> / </span> IDEAS ARE MEANT TO BE DISCUSSED.</footer>
      </div>
    </main>
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
