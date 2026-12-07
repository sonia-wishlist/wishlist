const $ = id => document.getElementById(id);
(async () => {
  const u = await Auth.user();
  if (!u) return location.replace('login.html');
  $('hello').textContent = 'Привет, ' + u + '! Сюда складываем всё, от чего горят глаза ✨';
  render();
})();
$('out').onclick = async () => { await Auth.logout(); location.replace('login.html'); };
$('share').onclick = async () => {
  const url = new URL('view.html', location.href).href;
  try {
    await navigator.clipboard.writeText(url);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = url; document.body.appendChild(ta); ta.select();
    document.execCommand('copy'); ta.remove();
  }
  const btn = $('share'), orig = btn.textContent;
  btn.textContent = '✔ Ссылка скопирована!';
  setTimeout(() => { btn.textContent = orig; }, 2200);
};

// вкладки
document.querySelectorAll('.tab').forEach(t => t.onclick = () => {
  if (t.dataset.tab === 'add' && !editingGift) resetForm();
  showTab(t.dataset.tab);
});
function showTab(name) {
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
  $('list').classList.toggle('hidden', name !== 'list');
  $('add').classList.toggle('hidden', name !== 'add');
  if (name === 'list') render();
}

// модалка для удобного просмотра карточки на телефоне
function openModal(g) {
  const ph = $('mPh'); ph.innerHTML = '';
  if (g.image_url) { const im = document.createElement('img'); im.src = g.image_url; ph.appendChild(im); }
  else ph.textContent = '🎁';
  $('mTitle').textContent = g.title;
  $('mComment').textContent = g.comment || '';
  $('mComment').classList.toggle('hidden', !g.comment);
  const ml = $('mLink'); ml.innerHTML = '';
  if (g.link) {
    const a = document.createElement('a'); a.href = g.link; a.target = '_blank';
    a.rel = 'noopener noreferrer'; a.textContent = '🔗 Открыть ссылку'; ml.appendChild(a);
  }
  $('modal').classList.remove('hidden');
  if (window.applySnowCaps) applySnowCaps();
}
$('mClose').onclick = () => $('modal').classList.add('hidden');
$('modal').onclick = e => { if (e.target === $('modal')) $('modal').classList.add('hidden'); };

// фото и режим редактирования
let photo = null;
let editingGift = null;

function setPreview(src) {
  const old = $('drop').querySelector('img'); if (old) old.remove();
  if (src) {
    const im = document.createElement('img'); im.src = src;
    $('drop').appendChild(im); $('dropTxt').textContent = '';
  } else {
    $('dropTxt').textContent = '📷 Нажми, чтобы выбрать фото';
  }
}

function resetForm() {
  editingGift = null;
  $('form').reset();
  photo = null;
  setPreview(null);
  $('ftitle').textContent = 'Новое желание';
  $('saveBtn').textContent = 'Сохранить';
  $('cancelEdit').classList.add('hidden');
  $('err').textContent = '';
}

function startEdit(g) {
  editingGift = g;
  photo = null;
  $('title').value = g.title || '';
  $('link').value = g.link || '';
  $('comment').value = g.comment || '';
  setPreview(g.image_url || null);
  if (g.image_url) $('dropTxt').textContent = '';
  $('ftitle').textContent = 'Изменить желание';
  $('saveBtn').textContent = 'Сохранить изменения';
  $('cancelEdit').classList.remove('hidden');
  $('err').textContent = '';
  showTab('add');
}

$('cancelEdit').onclick = () => { resetForm(); showTab('list'); };

function shrink(file) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 900 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob(b => b ? res(b) : rej(), 'image/jpeg', 0.85);
    };
    img.onerror = () => rej(new Error('bad image'));
    img.src = url;
  });
}
$('file').onchange = async e => {
  const f = e.target.files[0];
  if (!f) return;
  try {
    photo = await shrink(f);
    setPreview(URL.createObjectURL(photo));
  } catch { $('err').textContent = 'Не удалось прочитать картинку'; }
};

function safeUrl(s) {
  s = s.trim(); if (!s) return '';
  if (!/^[a-z]+:\/\//i.test(s)) s = 'https://' + s;
  try { const u = new URL(s); return /^https?:$/.test(u.protocol) ? u.href : null; } catch { return null; }
}

$('form').onsubmit = async e => {
  e.preventDefault(); $('err').textContent = '';
  const link = safeUrl($('link').value);
  if (link === null) return $('err').textContent = 'Ссылка выглядит неверно';
  const btn = $('saveBtn'); btn.disabled = true;
  try {
    const payload = {
      title: $('title').value.trim(),
      link,
      comment: $('comment').value.trim(),
    };
    if (editingGift) {
      await DB.put({ id: editingGift.id, ...payload, ...(photo ? { image: photo } : {}) });
    } else {
      await DB.add({ ...payload, image: photo, done: false, created: Date.now() });
    }
    resetForm();
    showTab('list');
  } catch (err) {
    $('err').textContent = 'Ошибка сохранения: ' + (err && err.message ? err.message : 'попробуй ещё раз');
  } finally {
    btn.disabled = false;
  }
};

async function render() {
  const gifts = await DB.all();
  const grid = $('grid'); grid.innerHTML = '';
  $('cnt').textContent = gifts.length ? '(' + gifts.length + ')' : '';
  $('empty').classList.toggle('hidden', gifts.length > 0);
  for (const g of gifts) {
    const card = document.createElement('div');
    card.className = 'glass card snowy' + (g.done ? ' done' : '');
    card.dataset.snowSeed = (g.id || 1) * 7919 + 131;
    const ph = document.createElement('div'); ph.className = 'ph';
    if (g.image_url) { const im = document.createElement('img'); im.src = g.image_url; ph.appendChild(im); }
    else ph.textContent = '🎁';
    ph.onclick = () => openModal(g);
    const body = document.createElement('div'); body.className = 'body';
    const h = document.createElement('h2'); h.textContent = g.title; h.onclick = () => openModal(g); body.appendChild(h);
    if (g.comment) { const p = document.createElement('p'); p.textContent = g.comment; body.appendChild(p); }
    if (g.link) {
      const p = document.createElement('p'), a = document.createElement('a');
      a.href = g.link; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = '🔗 Открыть ссылку';
      p.appendChild(a); body.appendChild(p);
    }
    const row = document.createElement('div'); row.className = 'row';
    const edit = document.createElement('button'); edit.className = 'btn ghost'; edit.textContent = '✏ Изменить';
    edit.onclick = () => startEdit(g);
    const done = document.createElement('button'); done.className = 'btn ghost';
    done.textContent = g.done ? '↩ Вернуть' : '✔ Получено';
    done.onclick = async () => { g.done = !g.done; await DB.put({ id: g.id, done: g.done }); render(); };
    const del = document.createElement('button'); del.className = 'btn danger'; del.textContent = 'Удалить';
    del.onclick = async () => { if (confirm('Удалить «' + g.title + '»?')) { await DB.remove(g.id); render(); } };
    row.append(edit, done, del); body.appendChild(row);
    card.append(ph, body); grid.appendChild(card);
  }
  if (window.applySnowCaps) applySnowCaps();
}
