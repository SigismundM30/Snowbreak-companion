'use strict';

// Adapted from SO1 Interactions by dsh-pet-inbox contributors, MIT (2026).
// https://github.com/so1lab/dsh-pet-so1-interactions/blob/8d06f198f4a36121d48f539846ba5d7349cab54a/so1_dafeiyu_inbox/component/desktop-watch.cjs
// Keep the initial baseline, identity checks and stability window on the host.
// The only output is a fixed category. No shell, file contents, IPC or network.
const fs = require('node:fs');
const path = require('node:path');

const groups = new Map();
for (const [category, list] of Object.entries({
  fileImage: 'png jpg jpeg jpe jfif bmp gif webp apng svg tif tiff avif heic heif ico dng raw psd kra jxl',
  fileDoc: 'doc docx docm odt wps rtf txt md markdown pdf ppt pps pptx ppsx pptm odp dps xls xlsx xlsm xlsb ods et csv tsv epub xmind one',
  fileMedia: 'mp4 m4v mov avi webm mkv mpg mpeg wmv flv m2ts ogv 3gp wav flac aac mp3 ogg opus m4a wma aiff amr mid midi'
})) for (const ext of list.split(' ')) groups.set('.' + ext, category);

const noise = /^(?:\.|~|desktop\.ini$|thumbs\.db$|ehthumbs\.db$)|(?:\.(?:tmp|temp|swp|swo|crdownload|opdownload|download|partial|part|filepart|aria2|bc!|ut!|xltd|td|td\.cfg|baiduyun\.downloading|downloading|bak|lock)|~)$/i;
function classify(fileName) {
  if (typeof fileName !== 'string' || /[\u0000-\u001f]|[\\/]$/.test(fileName)) return null;
  const name = path.win32.basename(fileName).trim();
  if (!name || name.includes(':') || noise.test(name)) return null;
  return groups.get(path.win32.extname(name).toLowerCase()) || 'fileOther';
}

const stableMs = 650;
const keyOf = name => process.platform === 'win32' ? name.toLowerCase() : name;

// Created only by the explicitly enabled feature. The caller owns the stop
// function and must call it on disable, host shutdown or a profile change.
function watch(desktopDirectory, emit) {
  if (typeof desktopDirectory !== 'string' || !path.isAbsolute(desktopDirectory) ||
      typeof emit !== 'function') return () => {};

  let closed = false, scanning = false, dirty = false, baseline = false;
  let watcher, timer, due, batchTimer, batch = '', quietUntil = 0;
  let known = new Map(), retryAt = 0, backoff = 1000;
  const retired = new Map();

  function schedule(ms) {
    if (closed) return;
    if (scanning) { dirty = true; return; }
    const when = Date.now() + ms;
    if (timer && due <= when) return;
    clearTimeout(timer);
    due = when;
    timer = setTimeout(scan, Math.max(20, ms));
    timer.unref();
  }

  function later() {
    retryAt = Date.now() + backoff;
    backoff = Math.min(backoff * 2, 60000);
  }
  function detach() {
    const handle = watcher;
    watcher = null;
    try { handle?.close(); } catch { /* Nothing to report outside the host. */ }
  }
  function listen() {
    if (watcher || Date.now() < retryAt) return;
    try {
      const handle = fs.watch(desktopDirectory, {persistent:false, recursive:false}, (change, name) => {
        if (closed || watcher !== handle) return;
        if (change === 'change' && typeof name === 'string' &&
            (known.has(keyOf(name)) || !classify(name))) return;
        schedule(100);
      });
      watcher = handle;
      handle.on('error', () => {
        if (closed || watcher !== handle) return;
        detach();
        later();
        schedule(backoff / 2);
      });
    } catch { later(); }
  }

  function found(category) {
    if (closed || Date.now() < quietUntil) return;
    batch = batch ? 'fileBatch' : category;
    clearTimeout(batchTimer);
    batchTimer = setTimeout(() => {
      if (closed || !batch) return;
      const event = batch;
      batch = '';
      if (event === 'fileBatch') quietUntil = Date.now() + 3000;
      try { Promise.resolve(emit(event)).catch(() => {}); } catch { /* Host shutting down. */ }
    }, 350);
    batchTimer.unref();
  }

  async function scan() {
    if (closed) return;
    timer = null;
    scanning = true;
    dirty = false;
    let nextMs = 30000;
    try {
      listen();
      const entries = await fs.promises.readdir(desktopDirectory, {withFileTypes:true});
      if (closed) return;
      const next = new Map(), checks = [];
      for (const entry of entries) {
        if (!entry.isFile() || entry.isSymbolicLink()) continue;
        const category = classify(entry.name);
        if (!category) continue;
        const key = keyOf(entry.name), old = known.get(key);
        next.set(key, old || {});
        // No repeated stat calls on settled files. A save/overwrite isn't a new file.
        if (!old || old.pending) checks.push({key, name:entry.name, category, old});
      }

      const now = Date.now();
      for (const [key, row] of known)
        if (row.id && !row.pending && !next.has(key)) retired.set(row.id, now + 60000);
      for (const [id, expiry] of retired) if (now >= expiry) retired.delete(id);

      // Bound outstanding metadata calls during bulk copies and on redirected desktops.
      let cursor = 0;
      async function inspect() {
        while (!closed && cursor < checks.length) {
          const {key, name, category, old} = checks[cursor++];
          try {
            const stat = await fs.promises.lstat(path.join(desktopDirectory, name), {bigint:true});
            if (closed || !stat.isFile() || stat.isSymbolicLink()) continue;
            const id = stat.ino ? [stat.dev, stat.ino, stat.birthtimeNs].join(':') : '';
            if (!baseline || (id && retired.has(id))) { next.set(key, {id}); continue; }
            const stamp = stat.size + ':' + stat.mtimeNs;
            const since = old?.id === id && old.stamp === stamp ? old.since : Date.now();
            const remaining = since + stableMs - Date.now();
            if (remaining > 0) {
              next.set(key, {id, pending:true, stamp, since});
              nextMs = Math.min(nextMs, remaining);
            } else {
              next.set(key, {id});
              found(category);
            }
          } catch { next.set(key, {}); } // Disappeared or inaccessible. Never surface a path.
        }
      }
      await Promise.all(Array.from({length:Math.min(checks.length, 6)}, inspect));
      if (closed) return;
      baseline = true;
      known = next;
      if (watcher) backoff = 1000;
    } catch {
      // Re-establish a silent baseline after permissions or the directory change.
      baseline = false;
      known.clear();
      retired.clear();
      batch = '';
      clearTimeout(batchTimer);
      detach();
      if (Date.now() >= retryAt) later();
      dirty = false;
    } finally {
      scanning = false;
      if (!closed) {
        if (!watcher) nextMs = Math.min(nextMs, Math.max(100, retryAt - Date.now()));
        schedule(dirty ? Math.min(100, nextMs) : nextMs);
      }
    }
  }

  void scan();
  return function stop() {
    if (closed) return;
    closed = true;
    clearTimeout(timer);
    clearTimeout(batchTimer);
    detach();
    known.clear();
    retired.clear();
    batch = '';
  };
}

module.exports = {watch, classify};
