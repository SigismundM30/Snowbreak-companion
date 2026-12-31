'use strict';

(() => {
  const get = id => document.getElementById(id);
  const switches = new Map();
  const buttons = new Map();
  const groups = new Map();
  const selected = new Map();
  const initialFlags = { mouseGreeting: true, windowPeek: true, drop: true, desktop: false, qq: false };
  const scenes = {
    mouseGreeting: ['鼠标问候', '把鼠标移到她身上，停留片刻。开启鼠标穿透时不会触发。'],
    windowPeek: ['窗口探头', '把普通窗口的边缘移到她身边，停稳片刻。她不会移动或关闭窗口。'],
    drop: ['拖入文件', '把文件拖到她身上松手，她会回应你。文件不会被读取、移动或修改。'],
    desktop: ['桌面新增', '只根据桌面新增文件的类型回应，不读取内容或移动文件。'],
    qq: ['QQ 提醒', 'QQ 窗口闪烁时，她会提醒你。不会读取或代发消息。']
  };
  const invalid = /[\x00-\x1f\x7f<>{}\[\]\u202a-\u202e\u2066-\u2069]|(?:https?|file):/i;
  let events = [], moods = [], saved, draft, current;
  let saving = false, playing = false;

  const defaults = () => ({
    enabled: true, quietFullscreen: true, flags: { ...initialFlags }, mapping: {}, lines: {}
  });

  // Keep the payload small. A missing entry follows the event or role default.
  function snapshot(source) {
    const result = defaults();
    if (!source) return result;
    result.enabled = source.enabled !== false;
    result.quietFullscreen = source.quietFullscreen !== false;
    for (const key of Object.keys(initialFlags)) {
      if (typeof source.flags?.[key] === 'boolean') result.flags[key] = source.flags[key];
    }
    for (const event of events) {
      const mood = source.mapping?.[event.id];
      if (mood && mood !== event.mood && moods.some(item => item.id === mood)) result.mapping[event.id] = mood;
      const line = source.lines?.[event.id];
      if (typeof line === 'string' && line.trim()) result.lines[event.id] = line.trim().replace(/\s+/gu, ' ');
    }
    return result;
  }

  const dirty = () => JSON.stringify(snapshot(draft)) !== JSON.stringify(saved);

  function notice(message, kind = '') {
    if (!message) {
      const pending = dirty();
      message = pending ? '有未保存的改动' : '开关即时生效，动作和台词需保存。';
      kind = pending ? 'dirty' : '';
    }
    get('notice').textContent = message;
    get('notice').dataset.kind = kind;
  }

  function enableControls() {
    const busy = saving || playing;
    const event = current.id;
    for (const input of [get('enabled'), get('quiet'), ...switches.values()]) input.disabled = saving;
    for (const id of ['reset', 'save', 'mood', 'line']) get(id).disabled = saving;
    get('preview').disabled = busy;
    get('reset-one').disabled = saving || !(draft.mapping[event] || draft.lines[event]);
    get('save').querySelector('span').textContent = saving ? '保存中…' : '保存设置';
    get('preview').querySelector('span').textContent = playing ? '发送中…' : '试播';
  }

  function updateSummary() {
    get('enabled').checked = draft.enabled;
    get('quiet').checked = draft.quietFullscreen;
    let count = 0;
    for (const [flag, input] of switches) {
      input.checked = draft.flags[flag];
      if (input.checked) count++;
      const button = buttons.get(flag);
      const active = flag === current.flag;
      button.setAttribute('aria-pressed', String(active));
      button.parentElement.classList.toggle('selected', active);
    }
    get('count').textContent = count + ' / ' + switches.size;
    get('count').title = '单独开启的场景数';
    const hint = !draft.enabled ? '已停用，仍可试播' : !draft.flags[current.flag] ? '未开启，可试播' : '';
    get('inactive').hidden = !hint;
    get('inactive').textContent = hint;
    enableControls();
  }

  function updateCounter() {
    const length = get('line').value.length;
    get('length').textContent = length + ' / 40';
    get('length').classList.toggle('full', length === 40);
    get('line').setAttribute('aria-invalid', String(invalid.test(get('line').value)));
  }

  function edit(event) {
    current = event;
    selected.set(event.flag, event);
    const list = groups.get(event.flag);
    get('scene-title').textContent = event.flag === 'desktop' ? '桌面新增文件' : event.label;
    get('description').textContent = scenes[event.flag][1];
    get('kind-field').hidden = list.length < 2;
    get('kind').replaceChildren(...list.map(item => new Option(item.label, item.id)));
    get('kind').value = event.id;
    get('mood').replaceChildren(...moods.map(item =>
      new Option(item.label + (item.id === event.mood ? '（默认）' : ''), item.id)));
    get('mood').value = draft.mapping[event.id] || event.mood;
    get('line').value = draft.lines[event.id] || '';
    updateCounter();
    updateSummary();
  }

  function choose(flag) {
    edit(selected.get(flag) || groups.get(flag)[0]);
    notice();
  }

  function makeScenes() {
    groups.clear();
    selected.clear();
    buttons.clear();
    switches.clear();
    get('scenes').replaceChildren();
    for (const [flag, [name]] of Object.entries(scenes)) {
      const items = events.filter(event => event.flag === flag);
      if (!items.length) continue;
      groups.set(flag, items);
      const row = document.createElement('div');
      row.className = 'scene';
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-controls', 'scene-title');
      const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      const use = document.createElementNS(icon.namespaceURI, 'use');
      use.setAttribute('href', '#' + flag);
      icon.setAttribute('aria-hidden', 'true');
      icon.append(use);
      button.append(icon, name);
      button.addEventListener('click', () => choose(flag));
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.setAttribute('role', 'switch');
      input.setAttribute('aria-label', '启用' + name);
      input.addEventListener('change', () => toggle(flag, input.checked));
      switches.set(flag, input);
      buttons.set(flag, button);
      row.append(button, input);
      get('scenes').append(row);
    }
  }

  // Switches apply immediately, without publishing any unconfirmed custom lines.
  async function toggle(key, value) {
    if (!draft || saving) return;
    const next = snapshot(saved);
    const target = Object.hasOwn(initialFlags, key) ? 'flags' : null;
    const model = target ? draft.flags : draft;
    const previous = model[key];
    model[key] = value;
    (target ? next.flags : next)[key] = value;
    if (target && current.flag !== key) choose(key);
    saving = true;
    updateSummary();
    notice('正在更新开关…');
    try {
      if (!await window.snowFun.save(next)) throw new Error();
      saved = next;
      if (dirty()) notice();
      else notice('开关已更新', 'saved');
    } catch {
      model[key] = previous;
      notice('开关更新失败，已还原。请重试。', 'error');
    } finally {
      saving = false;
      updateSummary();
    }
  }

  function valid(event) {
    const line = draft.lines[event.id] || '';
    if (!invalid.test(line) && line.length <= 40) return true;
    edit(event);
    get('line').focus();
    notice('台词请用 40 字以内的纯文本，去掉链接、尖括号或方括号等特殊符号。', 'error');
    return false;
  }

  async function save() {
    if (!draft || saving || !events.every(valid)) return;
    const next = snapshot(draft);
    saving = true;
    enableControls();
    notice('正在保存设置…');
    try {
      if (!await window.snowFun.save(next)) throw new Error();
      saved = next;
      draft = snapshot(saved);
      edit(current);
      notice('设置已保存', 'saved');
    } catch {
      notice('保存失败，改动仍在。请重试。', 'error');
    } finally {
      saving = false;
      enableControls();
    }
  }

  async function preview() {
    if (!draft || saving || playing || !valid(current)) return;
    const event = current;
    playing = true;
    enableControls();
    notice('正在发送试播…');
    try {
      const ok = await window.snowFun.preview(event.id, snapshot(draft));
      if (!saving && current === event) {
        if (ok) notice('试播已发送。桌宠忙碌时可能跳过。' + (dirty() ? '改动尚未保存。' : ''), 'saved');
        else notice('未能试播，请确认桌宠已显示并稍后重试。', 'error');
      }
    } catch {
      if (!saving) notice('发送试播失败，请重试。', 'error');
    } finally {
      playing = false;
      enableControls();
    }
  }

  async function load() {
    get('retry').hidden = true;
    get('loading-text').textContent = '正在读取交互设置…';
    try {
      const data = await window.snowFun.load();
      events = data.events;
      moods = data.moods;
      if (!events?.length || !moods?.length || !events.every(event =>
        Object.hasOwn(scenes, event.flag) && moods.some(m => m.id === event.mood))) throw new Error();
      saved = snapshot(data.settings);
      draft = snapshot(saved);
      makeScenes();
      choose(groups.keys().next().value);
      get('loading').hidden = true;
      get('workspace').hidden = get('quiet-row').hidden = false;
    } catch {
      get('loading-text').textContent = '暂时无法读取交互设置。';
      get('retry').hidden = false;
    }
  }

  get('retry').addEventListener('click', load);
  get('enabled').addEventListener('change', event => toggle('enabled', event.target.checked));
  get('quiet').addEventListener('change', event => toggle('quietFullscreen', event.target.checked));
  get('kind').addEventListener('change', event => {
    edit(events.find(item => item.id === event.target.value));
    notice();
  });
  get('mood').addEventListener('change', event => {
    if (event.target.value === current.mood) delete draft.mapping[current.id];
    else draft.mapping[current.id] = event.target.value;
    enableControls();
    notice();
  });
  get('line').addEventListener('input', event => {
    const el = event.target;
    if (!event.isComposing) el.value = el.value.replace(/[\r\n]+/g, ' ');
    draft.lines[current.id] = el.value;
    updateCounter();
    enableControls();
    if (!event.isComposing && invalid.test(el.value)) notice('请去掉台词中的链接或特殊符号。', 'error');
    else notice();
  });
  get('reset-one').addEventListener('click', () => {
    delete draft.mapping[current.id];
    delete draft.lines[current.id];
    edit(current);
    notice();
  });
  get('reset').addEventListener('click', () => {
    draft = defaults();
    edit(current);
    if (dirty()) notice('已填入默认设置，保存后全部生效。', 'dirty');
    else notice('当前已是默认设置。');
  });
  get('save').addEventListener('click', save);
  get('preview').addEventListener('click', preview);
  document.addEventListener('keydown', event => {
    if (event.isComposing || !draft || !event.ctrlKey || event.altKey || event.shiftKey) return;
    if (event.code === 'KeyS') { event.preventDefault(); save(); }
    if (event.key === 'Enter') { event.preventDefault(); preview(); }
  });
  // Dropping onto this settings window must never navigate away from the panel.
  for (const name of ['dragover', 'drop']) document.addEventListener(name, event => event.preventDefault());
  load();
})();
