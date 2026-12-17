'use strict';
(() => {
  const byId = id => document.getElementById(id);
  const items = byId('items'), add = byId('add'), reset = byId('reset');
  const list = byId('list'), state = byId('state'), notice = byId('notice');
  const copy = byId('clipboard'), feedback = byId('copied'), manual = byId('manual');
  const fields = row => Array.from(row.querySelectorAll('input'));
  const maxRows = 32;
  const example = [['AA batteries', 8, 2], ['Granola bars', 6, 6], ['Phone cables', 2, 1]];
  let listText = '', prior = null;
  const read = () => Array.from(items.children, row => fields(row).map(el => el.value));
  function addItem([name='',target='',have=''] = []) {
    const row = byId('item').content.firstElementChild.cloneNode(true);
    const [item, goal, count] = fields(row);
    item.value = name; goal.value = target; count.value = have;
    items.append(row);
    return item;
  }
  function setRows(data) {
    items.replaceChildren();
    data.forEach(addItem);
    update();
  }
  function update() {
    let incomplete = false, invalid = false, completed = 0;
    const lines = [];
    list.replaceChildren();
    manual.hidden = true;
    manual.value = feedback.textContent = '';
    for (const [i, row] of Array.from(items.children).entries()) {
      const [item, goal, count] = fields(row);
      const name = item.value.trim();
      const label = name || 'item ' + (i+1);
      item.setAttribute('aria-label', 'Item ' + (i+1));
      goal.setAttribute('aria-label', 'Target for ' + label);
      count.setAttribute('aria-label', 'Have for ' + label);
      row.querySelector('button').setAttribute('aria-label', 'Remove ' + label);
      const out = row.querySelector('output');
      out.setAttribute('aria-label','Buy for ' + label);
      out.textContent = '–';
      out.classList.remove('stocked');
      const hasValues = Boolean(name || goal.value || count.value);
      const ok = input => /^[0-9]{1,4}$/.test(input.value);
      const valid = ok(goal) && ok(count);
      for (const input of [goal, count]) {
        const bad = Boolean(input.value) && !ok(input);
        input.setAttribute('aria-invalid',String(bad));
        invalid = invalid || bad;
      }
      if (!hasValues) continue;
      if (!name || !valid) {
        incomplete = true;
        continue;
      }
      completed++;
      const gap = Math.max(0, Number(goal.value) - Number(count.value));
      out.textContent = String(gap);
      out.classList.toggle('stocked', gap === 0);
      if (gap === 0) continue;
      const li = document.createElement('li'), qty = document.createElement('b');
      const title = document.createElement('span');
      title.textContent = name;
      qty.textContent = '× ' + gap;
      li.append(title, qty);
      list.append(li);
      lines.push(name + ' × ' + gap);
    }
    add.disabled = items.children.length >= maxRows;
    notice.textContent = invalid ? 'Enter whole numbers from 0 to 9,999 without commas.' :
      incomplete ? 'Fill in the item, target and count to include the row.' :
      add.disabled ? 'This sheet holds 32 items.' : '';
    state.textContent = invalid || incomplete ? 'Finish the highlighted or incomplete rows before copying.' :
      lines.length ? '' : completed ? 'You have enough of every item on this list.' : 'Add an item and both counts to begin.';
    copy.disabled = incomplete || invalid || !lines.length;
    listText = lines.join('\n');
    reset.textContent = prior ? 'Undo reset' : 'Reset example';
  }
  items.addEventListener('input', () => { prior = null; update(); });
  items.addEventListener('click', event => {
    const button = event.target.closest('button.remove');
    if (!button) return;
    prior = null;
    const row = button.closest('.row');
    const next = row.nextElementSibling || row.previousElementSibling;
    row.remove();
    if (!items.children.length) addItem();
    update();
    fields(next || items.firstElementChild)[0].focus();
  });
  add.addEventListener('click', () => {
    if (items.children.length >= maxRows) return;
    prior = null;
    const first = addItem();
    update();
    first.focus();
  });
  reset.addEventListener('click', () => {
    const saved = prior;
    prior = saved ? null : read();
    setRows(saved || example);
  });
  copy.addEventListener('click', async () => {
    if (copy.disabled) return;
    const plain = listText;
    try {
      await navigator.clipboard.writeText(plain);
      if (plain === listText) feedback.textContent = 'List copied. Paste it into Notes or a message.';
    } catch {
      if (plain !== listText) return;
      manual.hidden = false;
      manual.value = plain;
      manual.focus();
      manual.select();
      feedback.textContent = 'Select and copy the list below.';
    }
  });
  setRows(example);
  byId('calculator').hidden = reset.hidden = false;
})();
