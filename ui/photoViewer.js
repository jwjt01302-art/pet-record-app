let _blobs = [];
let _index = 0;
let _urls  = [];

function getOrCreate() {
  let v = document.getElementById('photo-viewer');
  if (v) return v;

  v = document.createElement('div');
  v.id = 'photo-viewer';
  v.className = 'hidden';
  v.innerHTML = `
    <button class="photo-viewer-close" id="pv-close" aria-label="關閉">✕</button>
    <span class="photo-viewer-counter" id="pv-counter"></span>
    <img class="photo-viewer-img" id="pv-img" alt="就醫照片"/>
    <button class="photo-viewer-prev" id="pv-prev" aria-label="上一張">&#8249;</button>
    <button class="photo-viewer-next" id="pv-next" aria-label="下一張">&#8250;</button>
  `;
  document.body.appendChild(v);

  document.getElementById('pv-close').addEventListener('click', close);
  document.getElementById('pv-prev').addEventListener('click', () => go(-1));
  document.getElementById('pv-next').addEventListener('click', () => go(1));
  document.addEventListener('keydown', onKey);
  return v;
}

function renderCurrent() {
  if (!_urls[_index]) {
    _urls[_index] = URL.createObjectURL(_blobs[_index]);
  }
  document.getElementById('pv-img').src     = _urls[_index];
  document.getElementById('pv-counter').textContent = `${_index + 1} / ${_blobs.length}`;

  const multi = _blobs.length > 1;
  document.getElementById('pv-prev').style.display = multi ? '' : 'none';
  document.getElementById('pv-next').style.display = multi ? '' : 'none';
}

function go(dir) {
  _index = (_index + dir + _blobs.length) % _blobs.length;
  renderCurrent();
}

function onKey(e) {
  const v = document.getElementById('photo-viewer');
  if (!v || v.classList.contains('hidden')) return;
  if (e.key === 'Escape')     close();
  if (e.key === 'ArrowLeft')  go(-1);
  if (e.key === 'ArrowRight') go(1);
}

function close() {
  const v = document.getElementById('photo-viewer');
  if (v) v.classList.add('hidden');
  _urls.forEach(u => { if (u) URL.revokeObjectURL(u); });
  _urls  = [];
  _blobs = [];
  document.body.style.overflow = '';
}

export function openPhotoViewer(blobs, startIndex = 0) {
  _blobs = blobs;
  _index = startIndex;
  _urls  = new Array(blobs.length).fill(null);

  const v = getOrCreate();
  v.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  renderCurrent();
}
