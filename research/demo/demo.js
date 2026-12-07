const el = id => document.getElementById(id);
const people = ['Alex Morgan', 'Sam Patel', 'Jo Ellis'];
const titles = ['Power-on diagnostics', 'Telemetry retention', 'Interface compatibility', 'Recovery timing', 'Configuration baseline'];
const key = 'review-desk-blueprint-v1';
let records = titles.map((title, i) => ({
  title,
  id: 'REQ-' + (104 + i),
  owner: people[i % 3],
  status: i === 1 ? 'In review' : 'Ready',
  log: ['Requirement added to review queue.']
}));
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (Array.isArray(saved) && saved.length === records.length && saved.every((r, i) => r.id === records[i].id && Array.isArray(r.log))) records = saved;
} catch {}
let selected = 0,
  tab = 'Assignment';
const drafts = new Map();
function current() {
  return records[selected];
}
function addEntry(message) {
  current().log.unshift(message);
  try {
    localStorage.setItem(key, JSON.stringify(records));
  } catch {}
  render();
  el('notice').textContent = message;
}
function visible() {
  return records.map((r, i) => ({
    r,
    i
  })).filter(({
    r
  }) => !el('overlay').checked || el('filter').value === 'All statuses' || r.status === el('filter').value);
}
function render() {
  const matches = visible(),
    rowArea = el('rows');
  rowArea.replaceChildren();
  el('count').textContent = matches.length + ' of ' + records.length;
  for (const {
    r,
    i
  } of matches) {
    const b = document.createElement('button');
    b.className = 'item';
    b.dataset.anchor = r.id;
    b.setAttribute('aria-pressed', String(i === selected));
    b.innerHTML = '<span><small></small><strong></strong></span><span class="status"></span>';
    b.querySelector('small').textContent = r.id + ' · ' + r.owner;
    b.querySelector('strong').textContent = r.title;
    b.lastChild.textContent = r.status;
    b.onclick = () => {
      selected = i;
      render();
      el('rows').querySelector('[aria-pressed=true]')?.focus();
    };
    rowArea.append(b);
  }
  if (!matches.length) {
    const p = document.createElement('p');
    p.className = 'pad';
    p.textContent = 'No requirements match this status.';
    rowArea.append(p);
  }
  const r = current();
  el('detail').textContent = r.title;
  el('meta').textContent = r.id + ' / ' + r.owner + ' / ' + r.status;
  el('activityItem').textContent = r.id;
  el('history').replaceChildren(...r.log.map((entry, index) => {
    const li = document.createElement('li');
    li.dataset.anchor = r.id + '-' + entry + '-' + r.log.slice(index + 1).filter(x => x === entry).length;
    li.textContent = entry;
    return li;
  }));
  el('tools').hidden = el('sheet').hidden = !el('overlay').checked;
  el('notice').textContent = '';
  el('tabs').replaceChildren(...['Assignment', 'Review note', 'Handoff'].map(t => {
    const b = document.createElement('button');
    b.textContent = t;
    b.dataset.anchor = t;
    b.setAttribute('aria-pressed', String(t === tab));
    b.onclick = () => {
      tab = t;
      render();
      el('tabs').querySelector('[aria-pressed=true]').focus();
    };
    return b;
  }));
  const panel = el('panel');
  panel.dataset.uxView = tab + '-' + (tab === 'Handoff' ? r.status : '');
  if (tab === 'Assignment') {
    panel.innerHTML = '<form><label for="person">Assigned reviewer</label><select id="person"></select><button class="action">Save assignment</button></form>';
    people.forEach(p => el('person').add(new Option(p, p)));
    el('person').value = r.owner;
    const btn = panel.querySelector('button');
    btn.disabled = true;
    el('person').onchange = () => btn.disabled = el('person').value === r.owner;
    panel.firstChild.onsubmit = e => {
      e.preventDefault();
      r.owner = el('person').value;
      addEntry('Assigned to ' + r.owner + '.');
    };
  }
  if (tab === 'Review note') {
    panel.innerHTML = '<form><label for="note">Review note</label><textarea id="note" rows="4" maxlength="1000" placeholder="What needs clarification?" required></textarea><button class="action">Add note</button></form>';
    el('note').value = drafts.get(r.id) || '';
    el('note').oninput = () => {
      el('note').setCustomValidity('');
      drafts.set(r.id, el('note').value);
    };
    panel.firstChild.onsubmit = e => {
      e.preventDefault();
      const v = el('note').value.trim();
      if (!v) {
        el('note').setCustomValidity('Enter a review note.');
        el('note').reportValidity();
        return;
      }
      drafts.delete(r.id);
      addEntry(v);
    };
  }
  if (tab === 'Handoff') {
    if (r.status === 'In review') {
      panel.innerHTML = '<p>This requirement is in review.</p><button class="action">Return to queue</button>';
      panel.querySelector('button').onclick = () => {
        r.status = 'Ready';
        addEntry('Returned to the queue for another handoff.');
      };
      return;
    }
    panel.innerHTML = '<form><fieldset><legend>Choose a handoff route</legend><div class="route"><label><input type="radio" name="route" value="Owner" checked> Owner review</label><label><input type="radio" name="route" value="Peer"> Peer review</label></div></fieldset><div id="recipient"></div><button class="action">Send for review</button></form>';
    const form = panel.firstChild;
    function route() {
      const dest = el('recipient');
      dest.replaceChildren();
      if (form.elements.route.value === 'Peer') {
        dest.innerHTML = '<label for="peer">Peer reviewer</label><select id="peer"></select>';
        people.filter(p => p !== r.owner).forEach(p => el('peer').add(new Option(p, p)));
      } else {
        dest.textContent = 'Assigned reviewer · ' + r.owner;
      }
    }
    form.onchange = e => {
      if (e.target.name === 'route') route();
    };
    route();
    form.onsubmit = e => {
      e.preventDefault();
      const path = form.elements.route.value;
      const dest = path === 'Peer' ? el('peer').value : r.owner;
      r.status = 'In review';
      addEntry(path + ' review requested from ' + dest + '.');
    };
  }
}
el('filter').onchange = () => {
  const matches = visible();
  if (matches.length && !matches.some(m => m.i === selected)) selected = matches[0].i;
  render();
};
el('overlay').onchange = () => {
  el('filter').value = 'All statuses';
  render();
};
render();
