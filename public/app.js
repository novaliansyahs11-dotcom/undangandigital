const app = document.querySelector('#app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const $ = (s, r = app) => r.querySelector(s), $$ = (s, r = app) => [...r.querySelectorAll(s)];
const JENIS = { nikah: 'Pernikahan', ulangtahun: 'Ulang tahun', khitan: 'Khitanan', syukuran: 'Syukuran' }, TEMA = { janur: 'Janur', renda: 'Renda', mendung: 'Mega Mendung', pesta: 'Pesta' };
async function api(m, p, b) {
  let r;
  try { r = await fetch('/api/' + p, { method: m, ...(b && (b instanceof Blob ? { body: b } : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })) }); } catch { throw new Error('Tidak tersambung. Periksa internetmu lalu coba lagi.'); }
  const j = await r.json().catch(() => ({ pesan: 'Ada gangguan di server. Coba lagi sebentar.' }));
  if (!r.ok) { const e = new Error(j.pesan); e.status = r.status; throw e; }
  return j;
}
const atas = (masuk) => `<header class="atas"><a class="merek" href="${masuk ? '/dasbor' : '/'}">Rawuh</a>${masuk ? '<nav><button class="polos" id="keluar">Keluar</button></nav>' : ''}</header>`;
const pasangKeluar = () => { $('#keluar').onclick = async () => { await api('POST', 'keluar').catch(() => {}); location.href = '/'; }; };
const pilihan = (nama, o, v) => `<div class="pilih">${Object.entries(o).map(([k, l]) => `<label><input type="radio" name="${nama}" value="${k}"${k === v ? ' checked' : ''}>${l}</label>`).join('')}</div>`;
const namaU = (d) => (d.jenis === 'nikah' && d.nama2 ? `${d.nama1} & ${d.nama2}` : d.nama1 || 'Tanpa nama');
const labelNama = (j) => ({ nikah: ['Nama mempelai pertama', 'Orang tua mempelai pertama'], ulangtahun: ['Yang berulang tahun', 'Keterangan (misalnya nama orang tua)'], khitan: ['Nama anak', 'Orang tua'], syukuran: ['Nama acara', 'Keluarga atau tuan rumah'] })[j];

function akun(daftar) {
  document.title = (daftar ? 'Daftar' : 'Masuk') + ' di Rawuh';
  app.innerHTML = atas() + `<main class="sempit"><h1>${daftar ? 'Buat akun' : 'Masuk'}</h1><form class="isian">${daftar ? '<label>Nama<input name="nama" required maxlength="80" autocomplete="name"></label>' : ''}<label>Email<input name="email" type="email" required autocomplete="email"></label><label>Kata sandi<input name="sandi" type="password" required minlength="8" autocomplete="${daftar ? 'new' : 'current'}-password"></label>${daftar ? '<p class="kecil">Minimal 8 karakter. Simpan baik-baik, karena kata sandi belum bisa diatur ulang lewat email.</p>' : ''}<p class="galat" role="alert"></p><button>${daftar ? 'Buat akun' : 'Masuk'}</button></form><p>${daftar ? 'Sudah punya akun? <a href="/masuk">Masuk</a>' : 'Belum punya akun? <a href="/daftar">Buat akun</a>'}</p></main>`;
  const f = $('form');
  f.onsubmit = async (e) => { e.preventDefault(); const b = $('button', f); b.disabled = true; $('.galat').textContent = ''; try { await api('POST', daftar ? 'daftar' : 'masuk', Object.fromEntries(new FormData(f))); location.href = '/dasbor'; } catch (x) { $('.galat').textContent = x.message; b.disabled = false; } };
}

async function dasbor() {
  document.title = 'Undanganku';
  const [saya, l] = await Promise.all([api('GET', 'saya'), api('GET', 'undangan')]);
  app.innerHTML = atas(1) + `<main class="lebar"><h1>Undanganku</h1>${l.length ? `<ul class="daftar">${l.map((u) => `<li><div><h2>${esc(namaU(u.data))}</h2><p>${JENIS[u.data.jenis]}, ${u.terbit ? 'sudah terbit' : 'masih draf'}. ${u.jawaban ? `${u.jawaban} jawaban, ${u.orang} orang hadir` : 'Belum ada jawaban'}.</p></div><a class="tbl polos" href="/undangan/${u.id}">Buka</a></li>`).join('')}</ul><button id="baru">Buat undangan baru</button>` : ''}
<form class="isian sempit" id="fbaru"${l.length ? ' hidden' : ''}><h2>${l.length ? 'Undangan baru' : 'Mulai undangan pertamamu'}</h2>${pilihan('jenis', JENIS, 'nikah')}<label><span id="l1"></span><input name="nama1" required maxlength="60"></label><label id="w2">Nama mempelai kedua<input name="nama2" maxlength="60"></label><h2>Tema</h2>${pilihan('tema', TEMA, 'janur')}<p class="galat" role="alert"></p><button>Lanjut isi acara</button></form>
<p class="kecil">Masuk sebagai ${esc(saya.email)}. <a href="#" id="hapusakun">Hapus akun</a></p></main>`;
  pasangKeluar();
  const f = $('#fbaru'), atur = () => { const j = f.jenis.value; $('#l1').textContent = labelNama(j)[0]; $('#w2').hidden = j !== 'nikah'; };
  f.onchange = atur; atur();
  if ($('#baru')) $('#baru').onclick = () => { f.hidden = false; $('#baru').hidden = true; f.nama1.focus(); };
  f.onsubmit = async (e) => { e.preventDefault(); const b = $('button', f); b.disabled = true; const d = Object.fromEntries(new FormData(f)); try { const u = await api('POST', 'undangan', { tema: d.tema, data: { ...d, acara: d.jenis === 'nikah' ? [{ nama: 'Akad nikah' }, { nama: 'Resepsi' }] : [{ nama: JENIS[d.jenis] }] } }); location.href = '/undangan/' + u.id; } catch (x) { $('.galat', f).textContent = x.message; b.disabled = false; } };
  $('#hapusakun').onclick = async (e) => { e.preventDefault(); if (confirm('Hapus akun beserta semua undangan, foto, dan jawaban tamu? Ini tidak bisa dibatalkan.')) try { await api('DELETE', 'saya'); location.href = '/'; } catch (x) { alert(x.message); } };
}

async function kecilkan(file) {
  const img = await createImageBitmap(file).catch(() => { throw new Error('Foto ini tidak bisa dibaca. Coba format JPG atau PNG.'); });
  for (const [sisi, q] of [[1400, 0.82], [1200, 0.7], [900, 0.6]]) {
    const s = Math.min(1, sisi / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    const b = await new Promise((r) => c.toBlob(r, 'image/jpeg', q));
    if (b && b.size < 690000) return b;
  }
  throw new Error('Fotonya terlalu besar. Coba foto lain.');
}

async function editor(id) {
  const u = await api('GET', 'undangan/' + id), d = u.data;
  document.title = namaU(d);
  app.innerHTML = atas(1) + `<main class="lebar"><p><a href="/dasbor">Kembali ke undanganku</a></p><h1></h1><div class="tab"><button data-t="isi">Isi</button><button data-t="tamu">Bagikan</button><button data-t="jawaban">Jawaban</button></div><div id="panel"></div></main>`;
  pasangKeluar();
  const judul = () => { $('h1').textContent = namaU(d); }; judul();
  let jeda, antre = Promise.resolve(), kotor = false;
  const status = (s, g) => { const e = $('.status'); if (e) { e.textContent = s; e.classList.toggle('galat', !!g); } };
  const segar = () => { const i = $('.pratinjau'); if (i) i.src = `/u/${u.slug}?v=${Date.now()}#isi`; };
  const simpan = () => { clearTimeout(jeda); kotor = false; status('Menyimpan…'); return (antre = antre.catch(() => {}).then(async () => { try { const r = await api('PUT', 'undangan/' + id, { slug: u.slugBaru ?? u.slug, tema: u.tema, terbit: u.terbit, data: d }); u.slug = r.slug; delete u.slugBaru; status(u.terbit ? 'Tersimpan. Undangan sudah terbit.' : 'Tersimpan sebagai draf.'); segar(); } catch (x) { kotor = true; status(x.message, 1); throw x; } })); };
  const nanti = () => { kotor = true; clearTimeout(jeda); status('Ada perubahan…'); jeda = setTimeout(() => simpan().catch(() => {}), 900); };
  addEventListener('beforeunload', (e) => { if (kotor) e.preventDefault(); });
  const link = (n) => `${location.origin}/u/${u.slug}${n ? '?kepada=' + encodeURIComponent(n) : ''}`;

  function isi() {
    const [n1, o1] = labelNama(d.jenis), nk = d.jenis === 'nikah';
    const t = (k, l, x = '') => `<label>${l}<input data-k="${k}" value="${esc(d[k])}" maxlength="160"${x}></label>`;
    $('#panel').innerHTML = `<div class="editor"><div><fieldset class="bagian"><h2>Tema</h2>${pilihan('tema', TEMA, u.tema)}</fieldset>
<fieldset class="bagian"><h2>${nk ? 'Mempelai' : 'Yang punya acara'}</h2>${t('nama1', n1)}${t('ortu1', o1)}${nk ? t('nama2', 'Nama mempelai kedua') + t('ortu2', 'Orang tua mempelai kedua') : ''}<label>Kalimat pembuka<textarea data-k="pembuka" rows="3" maxlength="600" placeholder="Kosongkan untuk memakai kalimat bawaan">${esc(d.pembuka)}</textarea></label></fieldset>
<div class="bagian"><h2>Acara</h2>${d.acara.map((a, i) => `<fieldset class="bagian satuacara" data-i="${i}"><label>Nama acara<input data-a="nama" value="${esc(a.nama)}" maxlength="60"></label><label>Tanggal<input type="date" data-a="tanggal" value="${esc(a.tanggal)}"></label><div class="dua"><label>Mulai<input type="time" data-a="mulai" value="${esc(a.mulai)}"></label><label>Selesai<input type="time" data-a="selesai" value="${esc(a.selesai)}"></label></div><label>Zona waktu<select data-a="zona">${['WIB', 'WITA', 'WIT'].map((z) => `<option${z === a.zona ? ' selected' : ''}>${z}</option>`).join('')}</select></label><label>Nama tempat<input data-a="tempat" value="${esc(a.tempat)}" maxlength="100"></label><label>Alamat<textarea data-a="alamat" rows="2" maxlength="300">${esc(a.alamat)}</textarea></label><label>Link Google Maps<input type="url" data-a="maps" value="${esc(a.maps)}" placeholder="https://maps.app.goo.gl/…"></label><div><button type="button" class="bahaya" data-hapus="${i}">Hapus acara ini</button></div></fieldset>`).join('')}${d.acara.length < 5 ? '<div><button type="button" class="polos" id="tambah">Tambah acara</button></div>' : ''}</div>
<div class="bagian"><h2>Foto</h2><p class="kecil">Foto pertama jadi foto utama. Maksimal 7 foto. Siapa pun yang punya link undangan bisa melihatnya.</p><div class="fotos">${u.foto.map((x) => `<figure><img src="/foto/${x}" alt=""><button type="button" data-foto="${x}">Hapus foto</button></figure>`).join('')}</div>${u.foto.length < 7 ? '<label>Tambah foto<br><input type="file" id="unggah" accept="image/*" multiple></label>' : ''}<p class="galat" id="gfoto" role="alert"></p></div>
<fieldset class="bagian"><h2>Penutup dan alamat</h2><label>Kalimat penutup<textarea data-k="penutup" rows="2" maxlength="400">${esc(d.penutup)}</textarea></label><label>Alamat undangan<input id="slug" value="${esc(u.slug)}" maxlength="50"></label><p class="kecil">Mengganti alamat membuat link yang sudah kamu sebar tidak berlaku.</p></fieldset>
<div><button type="button" class="bahaya" id="hapus">Hapus undangan</button></div></div><iframe class="pratinjau" title="Pratinjau undangan" src="/u/${u.slug}#isi"></iframe></div>
<div class="bar"><p class="status" role="status">${u.terbit ? 'Undangan sudah terbit.' : 'Masih draf, belum bisa dibuka tamu.'}</p><button type="button" class="polos" id="lihat">Lihat undangan</button><button type="button" id="terbit">${u.terbit ? 'Jadikan draf' : 'Terbitkan'}</button></div>`;
    const P = $('#panel');
    P.oninput = (e) => {
      const el = e.target;
      if (el.name === 'tema') u.tema = el.value;
      else if (el.dataset.k) { d[el.dataset.k] = el.value; judul(); }
      else if (el.dataset.a) d.acara[el.closest('[data-i]').dataset.i][el.dataset.a] = el.value;
      else if (el.id === 'slug') u.slugBaru = el.value;
      else return;
      nanti();
    };
    P.onclick = async (e) => {
      const b = e.target.closest('button'); if (!b) return;
      try {
        if (b.id === 'tambah') { d.acara.push({ nama: '', zona: 'WIB', tanggal: d.acara.at(-1)?.tanggal || '' }); isi(); nanti(); }
        else if (b.dataset.hapus) { if (confirm('Hapus acara ini?')) { d.acara.splice(b.dataset.hapus, 1); isi(); nanti(); } }
        else if (b.dataset.foto) { if (confirm('Hapus foto ini?')) { await api('DELETE', `undangan/${id}/foto/${b.dataset.foto}`); u.foto = u.foto.filter((x) => x !== b.dataset.foto); isi(); } }
        else if (b.id === 'lihat') { const w = open('', '_blank'); await simpan().catch((x) => { w?.close(); throw x; }); if (w) w.location = link(); else location.href = link(); }
        else if (b.id === 'terbit') { b.disabled = true; u.terbit = !u.terbit; try { await simpan(); } catch (x) { u.terbit = !u.terbit; b.disabled = false; throw x; } if (u.terbit) buka('tamu'); else isi(); }
        else if (b.id === 'hapus' && confirm('Hapus undangan ini beserta foto dan jawaban tamunya? Ini tidak bisa dibatalkan.')) { await api('DELETE', 'undangan/' + id); kotor = false; location.href = '/dasbor'; }
      } catch (x) { status(x.message, 1); }
    };
    if ($('#unggah')) $('#unggah').onchange = async (e) => {
      const g = $('#gfoto'), fs = [...e.target.files]; e.target.disabled = true; let gagal = '';
      for (const [i, file] of fs.entries()) { g.textContent = `Mengunggah foto ${i + 1} dari ${fs.length}…`; try { u.foto.push((await api('POST', `undangan/${id}/foto`, await kecilkan(file))).id); } catch (x) { gagal = x.message; break; } }
      isi(); $('#gfoto').textContent = gagal;
    };
  }

  function bagikan() {
    const pesan = (n) => `Kepada Yth. ${n || 'Bapak/Ibu/Saudara/i'}\n\nKami mengundang Anda ke acara ${JENIS[d.jenis].toLowerCase()} ${namaU(d)}. Detail acara dan konfirmasi kehadiran ada di link ini:\n${link(n)}\n\nTerima kasih.`;
    const P = $('#panel'); P.oninput = P.onclick = null;
    P.innerHTML = `${u.terbit ? '' : '<p class="galat">Undangan masih draf. Terbitkan dulu di tab Isi supaya link bisa dibuka tamu.</p>'}<div class="bagian"><h2>Link umum</h2><p class="kecil patah">${esc(link())}</p><div class="aksi"><button data-salin="">Salin link</button></div></div>
<div class="bagian"><h2>Link bernama</h2><label>Daftar tamu, satu nama per baris<textarea id="tamu" rows="7" placeholder="Bu Ratna dan keluarga&#10;Pak Dedi">${esc(d.tamu.join('\n'))}</textarea></label><div class="aksi"><button id="buat">Simpan dan buat link</button><p class="status" role="status"></p></div></div><ul class="daftar" id="ltamu"></ul>`;
    const daftar = () => { $('#ltamu').innerHTML = d.tamu.map((n) => `<li><strong>${esc(n)}</strong><div class="aksi"><a class="tbl" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(pesan(n))}">Kirim WhatsApp</a><button class="polos" data-salin="${esc(n)}">Salin pesan</button></div></li>`).join(''); };
    daftar();
    P.onclick = async (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.id === 'buat') { d.tamu = [...new Set($('#tamu').value.split('\n').map((x) => x.trim()).filter(Boolean))].slice(0, 1000); try { await simpan(); daftar(); status(`${d.tamu.length} link siap dikirim.`); } catch {} }
      else if ('salin' in b.dataset) { const l = b.textContent, n = b.dataset.salin; try { await navigator.clipboard.writeText(n ? pesan(n) : link()); b.textContent = 'Tersalin'; } catch { b.textContent = 'Gagal menyalin'; } setTimeout(() => { b.textContent = l; }, 1500); }
    };
  }

  async function jawaban() {
    const P = $('#panel'); P.oninput = P.onclick = null; P.innerHTML = '<p class="muat">Memuat…</p>';
    try { u.rsvp = (await api('GET', 'undangan/' + id)).rsvp; } catch (x) { P.innerHTML = `<p class="galat">${esc(x.message)}</p>`; return; }
    const r = u.rsvp, h = r.filter((x) => x.hadir);
    P.innerHTML = r.length ? `<dl class="angka"><div><dt>orang akan hadir</dt><dd>${h.reduce((a, x) => a + x.jumlah, 0)}</dd></div><div><dt>jawaban hadir</dt><dd>${h.length}</dd></div><div><dt>tidak bisa hadir</dt><dd>${r.length - h.length}</dd></div></dl><button class="polos" id="csv">Unduh CSV</button><ul class="daftar">${r.map((x) => `<li><div><strong>${esc(x.nama)}</strong><p>${x.hadir ? `Hadir, ${x.jumlah} orang` : 'Tidak bisa hadir'}${x.ucapan ? `<br>${esc(x.ucapan)}` : ''}</p></div><button class="bahaya" data-id="${x.id}">Hapus</button></li>`).join('')}</ul>` : '<h2>Belum ada jawaban</h2><p>Jawaban tamu muncul di sini setelah mereka mengisi formulir di undangan. Kirim link-nya dari tab Bagikan.</p>';
    P.onclick = async (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.id === 'csv') { const q = (s) => { s = String(s); if (/^[=+\-@\t]/.test(s)) s = "'" + s; return '"' + s.replaceAll('"', '""') + '"'; }; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + [['Nama', 'Kehadiran', 'Jumlah', 'Ucapan', 'Waktu'], ...r.map((x) => [x.nama, x.hadir ? 'Hadir' : 'Tidak hadir', x.jumlah, x.ucapan, x.dibuat])].map((l) => l.map(q).join(',')).join('\r\n')], { type: 'text/csv' })); a.download = `rsvp-${u.slug}.csv`; a.click(); }
      else if (b.dataset.id && confirm('Hapus jawaban ini?')) try { await api('DELETE', `undangan/${id}/rsvp/${b.dataset.id}`); jawaban(); } catch (x) { alert(x.message); }
    };
  }
  const buka = (t) => { $$('.tab button').forEach((b) => (b.dataset.t === t ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'))); ({ isi, tamu: bagikan, jawaban })[t](); scrollTo(0, 0); };
  $('.tab').onclick = async (e) => { const t = e.target.dataset.t; if (!t) return; if (kotor) try { await simpan(); } catch { return; } buka(t); };
  buka('isi');
}

(async () => {
  const p = location.pathname;
  try {
    if (p === '/masuk' || p === '/daftar') akun(p === '/daftar');
    else if (p === '/dasbor') await dasbor();
    else await editor(p.split('/')[2]);
  } catch (x) {
    if (x.status === 401) location.href = '/masuk';
    else app.innerHTML = atas(0) + `<main class="sempit"><h1>Gagal dimuat</h1><p>${esc(x.message)}</p><a class="tbl" href="/dasbor">Ke undanganku</a></main>`;
  }
})();
