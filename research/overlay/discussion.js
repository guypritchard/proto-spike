(() => {
  'use strict';

  const hostId = 'ux-proposal-discussion-host';
  if (document.getElementById(hostId)) return;
  const script = document.currentScript;
  const namespace = script?.dataset.proposal || 'default';
  const KEY = 'ux-proposal-discussions.v1.' + namespace;
  const host = document.createElement('div');
  host.id = hostId;
  document.body.append(host);
  const shadow = host.attachShadow({
    mode: 'open'
  });
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = script?.src ? new URL('discussion.css', script.src).href : chrome.runtime.getURL('overlay/discussion.css');
  shadow.append(css);
  const route = () => location.pathname + (location.hash.startsWith('#/') ? location.hash : '');
  const root = document.createElement('div');
  root.id = 'ux-layer';
  root.innerHTML = `<div class="ux-pins"></div><div class="ux-boxes"></div><div class="ux-glass" hidden tabindex="0" role="group" aria-label="Element picker. Use arrow keys to browse elements and Space to select."></div>
<button class="ux-launch" aria-expanded="false" aria-controls="ux-drawer"><span aria-hidden="true">▤</span> UX notes <b>0</b></button>
<aside id="ux-drawer" class="ux-drawer" aria-label="UX discussion" hidden></aside>
<div class="ux-bar" hidden><p>Pick one or more elements. Click again to deselect.</p><div class="ux-buttons"><span aria-live="polite"></span><button class="primary" data-next>Write note</button><button data-cancel>Cancel</button></div></div>`;
  shadow.append(root);
  const $ = s => root.querySelector(s);
  const drawer = $('.ux-drawer'),
    launch = $('.ux-launch'),
    glass = $('.ux-glass'),
    bar = $('.ux-bar');
  let saving = false;
  let threads = [],
    picking = false,
    selection = [],
    hover = null,
    active = null,
    composing = false,
    frame = 0,
    storageError = '';
  const drafts = new Map();
  for (const name of ['click', 'dblclick', 'pointerdown', 'pointerup', 'submit', 'input', 'change']) {
    root.addEventListener(name, event => event.stopPropagation());
  }
  function load() {
    try {
      const value = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (!Array.isArray(value)) throw Error();
      threads = value;
      storageError = '';
    } catch {
      storageError = 'Saved notes could not be loaded. Browser storage may be unavailable.';
    }
  }
  function node(tag, text, cls) {
    const e = document.createElement(tag);
    if (text != null) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  }
  function button(text, fn, cls) {
    const b = node('button', text, cls);
    b.onclick = fn;
    return b;
  }
  function anchor(e) {
    const pieces = [];
    let n = e;
    while (n && n !== document.documentElement) {
      const stable = ['data-ux-id', 'data-testid', 'data-anchor'].find(attr => n.getAttribute(attr) && document.querySelectorAll('[' + attr + '=' + CSS.escape(n.getAttribute(attr)) + ']').length === 1);
      if (stable) {
        pieces.unshift('[' + stable + '=' + CSS.escape(n.getAttribute(stable)) + ']');
        break;
      }
      if (n.id && document.querySelectorAll('#' + CSS.escape(n.id)).length === 1) {
        pieces.unshift('#' + CSS.escape(n.id));
        break;
      }
      const peers = n.parentElement ? [...n.parentElement.children].filter(s => s.tagName === n.tagName) : [];
      pieces.unshift(n.localName + (peers.length > 1 ? ':nth-of-type(' + (peers.indexOf(n) + 1) + ')' : ''));
      n = n.parentElement;
    }
    const label = (e.getAttribute('aria-label') || e.labels?.[0]?.textContent || e.innerText || e.getAttribute('placeholder') || e.id || e.localName).trim().replace(/\s+/g, ' ').slice(0, 85);
    return {
      selector: pieces.join(' > '),
      label,
      tag: e.localName,
      view: e.closest('[data-ux-view]')?.dataset.uxView || '',
      path: route()
    };
  }
  function resolve(a) {
    if (a.path !== route()) return null;
    const e = document.querySelector(a.selector);
    if (!e || e.localName !== a.tag || root.contains(e) || a.view && e.closest('[data-ux-view]')?.dataset.uxView !== a.view || !e.getClientRects().length) return null;
    return e;
  }
  const same = (a, b) => a.selector === b.selector && a.view === b.view && a.path === b.path;
  function date(t) {
    return new Date(t).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short'
    });
  }
  function chips(parent, targets) {
    const group = node('div', null, 'ux-chips');
    for (const a of targets) {
      const c = node('span', a.label, 'ux-chip');
      c.title = a.selector;
      group.append(c);
    }
    parent.append(group);
  }
  function persist(changed) {
    try {
      localStorage.setItem(KEY, JSON.stringify(changed));
      threads = changed;
      storageError = '';
      return true;
    } catch {
      storageError = 'Could not save to this browser. Your draft is still here.';
      draw();
      return false;
    }
  }
  async function save(text) {
    if (saving) return;
    saving = true;
    const entry = {
      id: crypto.randomUUID(),
      at: new Date().toISOString(),
      text
    };
    const draftKey = composing ? 'new' : active;
    const commit = () => {
      load();
      if (storageError) {
        draw();
        return;
      }
      let next,
        id = active;
      if (composing) {
        id = crypto.randomUUID();
        next = [...threads, {
          id,
          targets: selection,
          context: {
            title: document.title,
            path: route()
          },
          entries: [entry]
        }];
      } else {
        if (!threads.some(t => t.id === id)) return;
        next = threads.map(t => t.id === id ? {
          ...t,
          entries: [...t.entries, entry]
        } : t);
      }
      if (!persist(next)) return;
      drafts.delete(draftKey);
      active = id;
      selection = [];
      composing = false;
      draw();
      schedule();
      drawer.querySelector('textarea')?.focus();
    };
    try {
      if (navigator.locks) await navigator.locks.request(KEY, commit);else commit();
    } finally {
      saving = false;
    }
  }
  function exportNotes() {
    const data = {
      schemaVersion: 1,
      proposal: document.title,
      proposalKey: namespace,
      path: route(),
      exportedAt: new Date().toISOString(),
      threads
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json'
    }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ux-discussion-' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function close() {
    drawer.hidden = true;
    launch.setAttribute('aria-expanded', 'false');
    schedule();
    launch.focus();
  }
  function open(id = null) {
    active = id;
    composing = false;
    drawer.hidden = false;
    draw();
    launch.setAttribute('aria-expanded', 'true');
    drawer.querySelector('button')?.focus();
    schedule();
  }
  function draw() {
    launch.querySelector('b').textContent = threads.length;
    drawer.replaceChildren();
    const thread = threads.find(t => t.id === active);
    const title = composing ? 'New UX note' : thread ? 'Discussion thread' : 'UX discussion';
    const head = node('div', null, 'line');
    head.append(node('h2', title), button('Close', close));
    drawer.append(head);
    if (storageError) drawer.append(node('p', storageError, 'ux-warning'));
    if (!composing && !thread) {
      const actions = node('div', null, 'ux-buttons');
      actions.append(button('Pick elements', () => startPick(true), 'primary'));
      const exp = button('Export JSON', exportNotes);
      exp.disabled = !threads.length;
      actions.append(exp);
      drawer.append(actions);
      if (!threads.length) drawer.append(node('p', 'Pick a control, label or group of elements to start a discussion.', 'ux-help'));
      for (const t of [...threads].reverse()) {
        const b = button(t.entries[0].text, () => open(t.id), 'ux-thread');
        drawer.append(b);
        chips(drawer, t.targets);
      }
      drawer.append(node('p', 'Notes are saved in this browser.', 'ux-help'));
      return;
    }
    const targets = composing ? selection : thread.targets;
    drawer.append(node('h3', 'Linked elements'));
    chips(drawer, targets);
    if (composing) drawer.append(button('Change selection', () => startPick(false)));else {
      for (const m of thread.entries) {
        const group = node('div', null, 'ux-message');
        group.append(node('time', date(m.at)), node('p', m.text));
        drawer.append(group);
      }
    }
    const form = node('form');
    const label = node('label', composing ? 'Discussion note' : 'Add a reply');
    label.htmlFor = 'ux-message';
    const input = node('textarea');
    input.id = 'ux-message';
    input.required = true;
    input.maxLength = 12000;
    const k = composing ? 'new' : active;
    input.value = drafts.get(k) || '';
    input.oninput = () => {
      drafts.set(k, input.value);
      input.setCustomValidity('');
    };
    const actions = node('div', null, 'ux-buttons');
    const submit = node('button', composing ? 'Save note' : 'Add reply', 'primary');
    const back = button('All notes', () => open());
    back.type = 'button';
    actions.append(submit, back);
    form.append(label, input, actions);
    form.onsubmit = e => {
      e.preventDefault();
      if (input.value.trim()) save(input.value.trim());else {
        input.setCustomValidity('Enter some text first.');
        input.reportValidity();
      }
    };
    drawer.append(form);
  }
  function startPick(fresh) {
    if (fresh) {
      selection = [];
      drafts.delete('new');
    }
    picking = true;
    active = null;
    composing = true;
    hover = null;
    drawer.hidden = true;
    launch.hidden = true;
    glass.hidden = bar.hidden = false;
    glass.focus({
      preventScroll: true
    });
    schedule();
  }
  function finishPick(cancel) {
    picking = false;
    hover = null;
    glass.hidden = bar.hidden = true;
    launch.hidden = false;
    if (cancel) {
      open();
      return;
    }
    drawer.hidden = false;
    draw();
    drawer.querySelector('textarea').focus();
    schedule();
  }
  function choose(e) {
    if (!e) return;
    const a = anchor(e);
    const i = selection.findIndex(x => same(x, a));
    if (i < 0) selection.push(a);else selection.splice(i, 1);
    schedule();
  }
  function elementAt(x, y) {
    return document.elementsFromPoint(x, y).find(e => e !== host && !root.contains(e) && !['HTML', 'BODY', 'SCRIPT', 'STYLE'].includes(e.tagName));
  }
  glass.onpointermove = e => {
    hover = elementAt(e.clientX, e.clientY);
    schedule();
  };
  glass.onclick = e => choose(elementAt(e.clientX, e.clientY));
  glass.onpointerleave = () => {
    hover = null;
    schedule();
  };
  glass.onkeydown = e => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      choose(hover);
      return;
    }
    if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    const all = [...document.querySelectorAll('body *')].filter(n => n !== host && n.checkVisibility() && n.getBoundingClientRect().width);
    let i = all.indexOf(hover) + (e.key === 'ArrowDown' ? 1 : -1);
    hover = all[(i + all.length) % all.length];
    hover?.scrollIntoView({
      block: 'nearest'
    });
    schedule();
  };
  $('[data-next]').onclick = () => finishPick(false);
  $('[data-cancel]').onclick = () => finishPick(true);
  launch.onclick = () => drawer.hidden ? open() : close();
  document.addEventListener('keydown', e => {
    if (picking && e.key === 'Tab') {
      const stops = [glass, ...bar.querySelectorAll('button:not(:disabled)')];
      const i = stops.indexOf(shadow.activeElement);
      stops[(i + (e.shiftKey ? -1 : 1) + stops.length) % stops.length].focus();
      e.preventDefault();
      return;
    }
    if (e.key === 'Escape') {
      if (picking) finishPick(true);else if (!drawer.hidden) close();
    }
  });
  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  function paint() {
    frame = 0;
    const boxes = $('.ux-boxes');
    boxes.replaceChildren();
    const pins = $('.ux-pins');
    pins.replaceChildren();
    function box(e, extra = '') {
      if (!e) return;
      const r = e.getBoundingClientRect();
      const b = node('div', null, 'ux-box ' + extra);
      Object.assign(b.style, {
        left: r.left + 'px',
        top: r.top + 'px',
        width: r.width + 'px',
        height: r.height + 'px'
      });
      boxes.append(b);
    }
    if (picking) {
      bar.querySelector('span').textContent = selection.length + ' selected';
      $('[data-next]').disabled = !selection.length;
      selection.forEach(a => box(resolve(a)));
      box(hover, 'hover');
      return;
    }
    const current = threads.find(t => t.id === active);
    if (!drawer.hidden) (composing ? selection : current?.targets || []).forEach(a => box(resolve(a)));
    const used = [];
    for (const [i, t] of threads.entries()) for (const target of t.targets) {
      const e = resolve(target);
      if (!e) continue;
      const r = e.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
      const x = Math.max(1, Math.min(innerWidth - 32, r.right - 13));
      let y = Math.max(1, r.top - 11);
      while (used.some(p => Math.abs(x - p.x) < 26 && Math.abs(y - p.y) < 22)) y += 23;
      used.push({
        x,
        y
      });
      const b = button(String(i + 1), () => open(t.id), 'ux-pin');
      b.setAttribute('aria-label', 'Open UX note ' + (i + 1) + ' on ' + target.label);
      b.title = t.entries[0].text;
      Object.assign(b.style, {
        left: x + 'px',
        top: y + 'px'
      });
      pins.append(b);
    }
  }
  new MutationObserver(schedule).observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    characterData: true
  });
  window.addEventListener('resize', schedule);
  window.addEventListener('hashchange', schedule);
  window.addEventListener('popstate', schedule);
  document.addEventListener('scroll', schedule, true);
  window.addEventListener('storage', e => {
    if (e.key === KEY || e.key === null) {
      load();
      draw();
      schedule();
    }
  });
  load();
  draw();
  schedule();
})();
