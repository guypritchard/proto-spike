// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mountDiscussion } from '../dist/index.js';

const host = () => document.querySelector('#ux-proposal-discussion-host');
let instance;
beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML = '<button id="target">Target</button>';
});
afterEach(() => {
  instance?.destroy();
  instance = undefined;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('mountDiscussion', () => {
  it('mounts an isolated overlay and destroys it idempotently', () => {
    const remove = vi.spyOn(document, 'removeEventListener');
    instance = mountDiscussion({ proposal: 'test', cssUrl: '/assets/notes.css' });
    expect(host().shadowRoot.querySelector('link').getAttribute('href')).toBe('/assets/notes.css');
    expect(host().shadowRoot.querySelector('.ux-launch').textContent).toContain('UX notes');
    expect(() => mountDiscussion()).toThrow(/already mounted/);
    instance.destroy();
    instance.destroy();
    expect(host()).toBeNull();
    expect(remove).toHaveBeenCalledWith('keydown', expect.any(Function));
    instance = mountDiscussion();
    expect(host()).not.toBeNull();
  });

  it('loads only the selected local namespace and opens existing threads', () => {
    localStorage.setItem('ux-proposal-discussions.v1.chosen', JSON.stringify([{
      id: 'one', targets: [], entries: [{ text: 'Local note', at: new Date().toISOString() }]
    }]));
    instance = mountDiscussion({ proposal: 'chosen' });
    const shadow = host().shadowRoot;
    shadow.querySelector('.ux-launch').click();
    expect(shadow.querySelector('.ux-thread').textContent).toBe('Local note');
    expect(shadow.querySelector('.ux-launch b').textContent).toBe('1');
  });

  it('leaves host controls usable while not picking', () => {
    const callback = vi.fn();
    document.querySelector('#target').addEventListener('click', callback);
    instance = mountDiscussion();
    document.querySelector('#target').click();
    expect(callback).toHaveBeenCalledOnce();
  });

  it('saves a single local thread for two picked targets without host clicks', async () => {
    document.body.innerHTML = '<input id="reviewer"><button id="save">Save</button>';
    vi.stubGlobal('CSS', { escape: value => value });
    const reviewer = document.querySelector('#reviewer');
    const save = document.querySelector('#save');
    const click = vi.fn();
    save.addEventListener('click', click);
    let target = reviewer;
    Object.defineProperty(document, 'elementsFromPoint', { configurable: true, value: () => [target] });
    instance = mountDiscussion({ proposal: 'multi' });
    const shadow = host().shadowRoot;
    shadow.querySelector('.ux-launch').click();
    [...shadow.querySelectorAll('button')].find(b => b.textContent === 'Pick elements').click();
    shadow.querySelector('.ux-glass').click();
    target = save;
    shadow.querySelector('.ux-glass').click();
    await vi.waitFor(() => expect(shadow.querySelector('[data-next]').disabled).toBe(false));
    shadow.querySelector('[data-next]').click();
    const textarea = shadow.querySelector('textarea');
    textarea.value = 'Review together';
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
    shadow.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(localStorage.getItem('ux-proposal-discussions.v1.multi')).not.toBeNull());
    const [thread] = JSON.parse(localStorage.getItem('ux-proposal-discussions.v1.multi'));
    expect(thread.targets.map(a => a.selector)).toEqual(['#reviewer', '#save']);
    expect(thread.entries[0].text).toBe('Review together');
    expect(click).not.toHaveBeenCalled();
  });
});
