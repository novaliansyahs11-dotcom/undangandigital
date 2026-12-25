export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const baris = (s) => esc(s).replace(/\n/g, '<br>');

export const TEMA = { janur: 'Janur', renda: 'Renda', mendung: 'Mega Mendung', pesta: 'Pesta' };
export const JENIS = {
  nikah: { label: 'Pernikahan', buka: 'Dengan memohon rahmat Tuhan Yang Maha Esa, kami mengundang Bapak/Ibu/Saudara/i untuk hadir di hari pernikahan kami.' },
  ulangtahun: { label: 'Ulang tahun', buka: 'Ada yang tambah usia. Datang ya, kita rayakan bareng.' },
  khitan: { label: 'Khitanan', buka: 'Dengan penuh syukur, kami mengundang Bapak/Ibu/Saudara/i untuk hadir di acara khitanan putra kami.' },
  syukuran: { label: 'Syukuran', buka: 'Sebagai ungkapan syukur, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan mendoakan bersama.' },
};

const f = (n) => n.toFixed(1);
function janur() {
  const P = [[-10, 330], [10, 60], [150, -40], [330, 90]];
  const at = (t) => [0, 1].map((k) => (1 - t) ** 3 * P[0][k] + 3 * (1 - t) ** 2 * t * P[1][k] + 3 * (1 - t) * t * t * P[2][k] + t ** 3 * P[3][k]);
  let d = '';
  for (let i = 0; i < 34; i++) {
    const t = 0.1 + i * 0.0265, [x, y] = at(t), p = 60 + 70 * Math.sin(Math.PI * Math.min(1, t * 1.05)), s = i % 2 ? 1 : -0.35;
    const ux = x + s * p * 0.42, uy = y + p;
    d += `<path class="${i % 2 ? 'm1' : 'm2'}" d="M${f(x)} ${f(y)}Q${f(x + s * p * 0.5 + 7)} ${f(y + p * 0.35)} ${f(ux)} ${f(uy)}Q${f(x + s * p * 0.2 - 4)} ${f(y + p * 0.55)} ${f(x)} ${f(y)}"/>`;
  }
  return `<svg class="motif" viewBox="0 0 400 330" preserveAspectRatio="xMinYMin meet" aria-hidden="true">${d}<path class="m3" d="M${P[0]}C${P[1]} ${P[2]} ${P[3]}"/></svg>`;
}
function renda() {
  let d = '';
  for (let r = 0; r < 3; r++) for (let i = -1; i < 9; i++) {
    const cx = i * 50 + (r % 2 ? 25 : 0) + 25, cy = 112 - r * 38;
    d += `<circle class="m1" cx="${cx}" cy="${cy}" r="29"/><circle class="m3" cx="${cx}" cy="${cy}" r="25"/>`;
    for (let k = 0; k < 7; k++) { const a = Math.PI * (k / 6), x = cx + 18 * Math.cos(a), y = cy + 18 * Math.sin(a); d += `<ellipse class="m2" cx="${f(x)}" cy="${f(y)}" rx="4.6" ry="2.3" transform="rotate(${f((a * 180) / Math.PI)} ${f(x)} ${f(y)})"/>`; }
    d += `<circle class="m2" cx="${cx}" cy="${cy + 6}" r="3.4"/>`;
  }
  return `<svg class="motif" viewBox="0 0 400 145" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${d}</svg>`;
}
function mendung() {
  const awan = 'M-95 28C-128 26-126-14-92-12C-92-46-48-52-36-28C-24-66 34-62 38-26C58-46 98-32 88-4C122-6 124 28 92 28C70 44 40 40 30 26C8 46-26 44-36 26C-54 42-82 40-95 28Z';
  const satu = (x, y, s) => { let o = ''; for (let i = 0; i < 6; i++) o += `<path class="a${i}" transform="translate(${x} ${y}) scale(${f(s * (1 - i * 0.155) * 10) / 10} ${f(s * (1 - i * 0.165) * 10) / 10})" d="${awan}"/>`; return o; };
  return `<svg class="motif" viewBox="0 0 400 260" preserveAspectRatio="xMidYMin meet" aria-hidden="true">${satu(350, 40, 1.2)}${satu(70, 60, 1.35)}${satu(255, 130, 1)}${satu(20, 175, 0.75)}</svg>`;
}
function pesta() {
  let d = '';
  const tali = (y, l, w) => {
    for (let i = 0; i < 8; i++) { const x = i * 52 - 8, m = (u) => y + l * Math.sin((Math.PI * u) / 400); d += `<path class="b${(i + w) % 4}" d="M${x + 3} ${f(m(x + 3))}L${x + 47} ${f(m(x + 47))}L${x + 25} ${f(m(x + 25) + 50)}Z"/>`; }
    d += `<path class="m3" d="M0 ${y}Q200 ${y + l * 1.55} 400 ${y}"/>`;
  };
  tali(74, 44, 2); tali(8, 40, 0);
  return `<svg class="motif" viewBox="0 0 400 190" preserveAspectRatio="xMidYMin meet" aria-hidden="true">${d}</svg>`;
}
const MOTIF = { janur, renda, mendung, pesta };

const FONT = '<link rel="stylesheet" href="/font.css">';
const IKON = `<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%23134231'/%3E%3Cpath d='M6 27C7 13 15 6 27 6c-1 12-8 20-21 21Z' fill='%23dfe26b'/%3E%3C/svg%3E">`;
const kepala = (judul, css, extra = '') => `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(judul)}</title>${IKON}${FONT}<link rel="stylesheet" href="${css}">${extra}</head>`;

const tgl = (s, opsi = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) => { const d = new Date(s + 'T00:00:00Z'); return isNaN(d) ? '' : new Intl.DateTimeFormat('id-ID', { ...opsi, timeZone: 'UTC' }).format(d); };
const jam = (a) => (a.mulai ? `Pukul ${a.mulai.replace(':', '.')}${a.selesai ? ' sampai ' + a.selesai.replace(':', '.') : ''} ${a.zona}` : '');
export const namaUtama = (d) => (d.jenis === 'nikah' && d.nama2 ? `${d.nama1} & ${d.nama2}` : d.nama1 || 'Undangan');
const namaHtml = (d) => (d.jenis === 'nikah' && d.nama2 ? `${esc(d.nama1)}<span class="dan">&amp;</span>${esc(d.nama2)}` : esc(d.nama1 || 'Undangan'));
const label = (tamu) => `<div class="label"><span>Kepada Yth.</span><strong>${esc(tamu || 'Bapak/Ibu/Saudara/i')}</strong></div>`;

function kalender(d, a) {
  if (!a.tanggal || !a.mulai) return '';
  const tz = { WIB: 'Asia/Jakarta', WITA: 'Asia/Makassar', WIT: 'Asia/Jayapura' }[a.zona];
  const t = (h) => a.tanggal.replaceAll('-', '') + 'T' + h.replace(':', '') + '00';
  const [H, M] = a.mulai.split(':').map(Number);
  const akhir = a.selesai > a.mulai ? a.selesai : H < 22 ? `${String(H + 2).padStart(2, '0')}:${String(M).padStart(2, '0')}` : '23:59';
  const q = new URLSearchParams({ action: 'TEMPLATE', text: `${a.nama}: ${namaUtama(d)}`, dates: `${t(a.mulai)}/${t(akhir)}`, ctz: tz, location: [a.tempat, a.alamat].filter(Boolean).join(', ') });
  return `https://calendar.google.com/calendar/render?${q}`;
}

export const ucapanHtml = (r) => `<li><strong>${esc(r.nama)}</strong><span class="stat">${r.hadir ? 'Hadir' : 'Tidak bisa hadir'}</span>${r.ucapan ? `<p>${baris(r.ucapan)}</p>` : ''}</li>`;

export function halamanUndangan({ u, foto = [], rsvp = [], tamu = '', asal, contoh = false }) {
  const d = u.data, j = JENIS[d.jenis] || JENIS.syukuran, nama = namaUtama(d), acara = (d.acara || []).filter((a) => a.tanggal || a.tempat), pertama = acara.find((a) => a.tanggal);
  const ket = [pertama && tgl(pertama.tanggal), pertama?.tempat].filter(Boolean).join(', ');
  const og = `<meta name="robots" content="noindex"><meta property="og:title" content="${esc(`${j.label} ${nama}`)}"><meta property="og:description" content="${esc(ket || 'Anda diundang.')}">${foto[0] ? `<meta property="og:image" content="${asal}/foto/${foto[0]}">` : ''}`;
  const ortu = (o) => (o ? `<p class="ortu">${baris(o)}</p>` : '');
  const [utama, ...galeri] = foto;
  return kepala(`${j.label} ${nama}`, '/undangan.css', og) + `<body data-tema="${esc(u.tema)}" data-slug="${esc(u.slug)}">
<section class="sampul" id="sampul">${MOTIF[u.tema]()}<div class="isi-sampul"><p class="jenis">${esc(j.label)}</p><h1>${namaHtml(d)}</h1>${pertama ? `<p class="tgl">${tgl(pertama.tanggal)}</p>` : ''}</div>
<div class="kaki">${label(tamu)}<button id="buka" type="button">Buka undangan</button></div></section>
<main id="isi">
${!u.terbit && !contoh ? '<p class="draf">Ini masih draf. Hanya kamu yang bisa melihatnya.</p>' : ''}
<section class="pembuka">${MOTIF[u.tema]()}<p class="salam">${baris(d.pembuka || j.buka)}</p>
${utama ? `<img class="utama" src="/foto/${utama}" alt="Foto ${esc(nama)}">` : ''}
${d.jenis === 'nikah' && d.nama2 ? `<h2 class="nama">${esc(d.nama1)}</h2>${ortu(d.ortu1)}<p class="dan-besar" aria-hidden="true">&amp;</p><h2 class="nama">${esc(d.nama2)}</h2>${ortu(d.ortu2)}` : `<h2 class="nama">${esc(d.nama1)}</h2>${ortu(d.ortu1)}`}</section>
${acara.length ? `<section class="acara">${acara.map((a) => { const k = kalender(d, a); return `<article><h2>${esc(a.nama || 'Acara')}</h2>${a.tanggal ? `<p class="kapan">${tgl(a.tanggal)}<br>${esc(jam(a))}</p>` : ''}<p><strong>${esc(a.tempat)}</strong>${a.alamat ? `<br>${baris(a.alamat)}` : ''}</p><p class="tautan">${a.maps ? `<a href="${esc(a.maps)}" target="_blank" rel="noopener noreferrer">Buka peta</a>` : ''}${k ? `<a href="${esc(k)}" target="_blank" rel="noopener noreferrer">Simpan ke kalender</a>` : ''}</p></article>`; }).join('')}${pertama ? `<p class="hitung" id="hitung" data-tanggal="${esc(pertama.tanggal)}"></p>` : ''}</section>` : ''}
${galeri.length ? `<section class="galeri" aria-label="Galeri foto">${galeri.map((x, i) => `<img src="/foto/${x}" alt="Foto ${i + 2}" loading="lazy">`).join('')}</section>` : ''}
<section class="rsvp"><h2>Bisa hadir?</h2>
<form id="rsvp" data-contoh="${contoh ? 1 : ''}"><label>Nama<input name="nama" required maxlength="80" value="${esc(tamu)}" autocomplete="name"></label>
<fieldset><legend>Kehadiran</legend><label><input type="radio" name="hadir" value="ya" required> Hadir</label><label><input type="radio" name="hadir" value="tidak"> Tidak bisa hadir</label></fieldset>
<label id="jumlah">Jumlah orang<select name="jumlah">${[1, 2, 3, 4, 5].map((n) => `<option>${n}</option>`).join('')}</select></label>
<label>Ucapan dan doa (boleh dikosongkan)<textarea name="ucapan" rows="4" maxlength="500"></textarea></label>
<button>Kirim jawaban</button><p class="pesan" role="status"></p></form>
<h3 id="judul-ucapan"${rsvp.length ? '' : ' hidden'}>Ucapan untuk tuan rumah</h3><ul class="ucapan" id="ucapan">${rsvp.map(ucapanHtml).join('')}</ul></section>
<footer>${d.penutup ? `<p>${baris(d.penutup)}</p>` : ''}<p class="tutup">${namaHtml(d)}</p><a href="/">Dibuat di Rawuh</a></footer>
</main><script src="/undangan.js" defer></script></body></html>`;
}

export const CONTOH = {
  janur: { jenis: 'nikah', nama1: 'Sekar', nama2: 'Bimo', ortu1: 'Putri Bapak Suryono dan Ibu Lastri', ortu2: 'Putra Bapak Hartoyo dan Ibu Ningsih', acara: [{ nama: 'Akad nikah', tanggal: '2027-06-12', mulai: '08:00', selesai: '10:00', zona: 'WIB', tempat: 'Pendopo Kencana', alamat: 'Pamulang, Tangerang Selatan' }, { nama: 'Resepsi', tanggal: '2027-06-12', mulai: '11:00', selesai: '14:00', zona: 'WIB', tempat: 'Pendopo Kencana', alamat: 'Pamulang, Tangerang Selatan' }] },
  renda: { jenis: 'nikah', nama1: 'Ayu', nama2: 'Reza', ortu1: 'Putri Bapak Iskandar dan Ibu Wati', ortu2: 'Putra Bapak Mulyadi dan Ibu Rina', acara: [{ nama: 'Resepsi', tanggal: '2027-08-21', mulai: '18:30', selesai: '21:00', zona: 'WIB', tempat: 'Gedung Melati', alamat: 'Bandung' }] },
  mendung: { jenis: 'khitan', nama1: 'Fathan', ortu1: 'Putra Bapak Yusuf dan Ibu Aminah', acara: [{ nama: 'Syukuran khitanan', tanggal: '2027-07-04', mulai: '10:00', selesai: '15:00', zona: 'WIB', tempat: 'Rumah keluarga', alamat: 'Cirebon' }] },
  pesta: { jenis: 'ulangtahun', nama1: 'Naya, 7 tahun', ortu1: 'Bareng Ayah dan Bunda', acara: [{ nama: 'Pesta ulang tahun', tanggal: '2027-05-09', mulai: '15:00', selesai: '17:00', zona: 'WIB', tempat: 'Taman bermain', alamat: 'Depok' }] },
};

const mini = (t) => { const d = CONTOH[t]; return `<a class="mini" href="/contoh/${t}" data-tema="${t}"><span class="sampul">${MOTIF[t]()}<span class="isi-sampul"><span class="jenis">${JENIS[d.jenis].label}</span><span class="h1">${namaHtml(d)}</span></span></span><span class="capt">Lihat tema ${TEMA[t]}</span></a>`; };

export function beranda() {
  return kepala('Rawuh, undangan digital bernama untuk tiap tamu', '/undangan.css', '<link rel="stylesheet" href="/app.css"><meta name="description" content="Buat undangan digital, sebar link dengan nama tiap tamu, dan lihat siapa yang akan datang.">') + `<body class="situs">
<header class="atas"><a class="merek" href="/">Rawuh</a><nav><a href="/masuk">Masuk</a><a class="tbl" href="/daftar">Buat undangan</a></nav></header>
<main><section class="hero"><div class="teks"><h1>Tiap tamu dapat undangan dengan namanya sendiri</h1><p>Tulis acaranya, pilih tema, lalu kirim link lewat WhatsApp. Jawaban hadir atau tidaknya terkumpul di satu daftar.</p>
<label class="coba">Coba tulis nama tamu<input id="coba" maxlength="40" placeholder="Bu Ratna dan keluarga" autocomplete="off"></label><a class="tbl besar" href="/daftar">Buat undangan gratis</a></div>
<div class="kartu" data-tema="janur"><div class="sampul">${janur()}<div class="isi-sampul"><p class="jenis">Pernikahan</p><p class="h1">${namaHtml(CONTOH.janur)}</p></div><div class="kaki">${label('Bu Ratna dan keluarga')}</div></div></div></section>
<section class="tema"><h2>Empat tema untuk empat suasana</h2><div class="deret">${Object.keys(TEMA).map(mini).join('')}</div></section>
<section class="cara"><h2>Dari isi data sampai tahu siapa yang datang</h2><ol><li><strong>Isi acaranya</strong>Nama, waktu, tempat, peta, dan foto. Hasilnya langsung terlihat.</li><li><strong>Tempel daftar tamu</strong>Satu nama per baris. Tiap nama dapat link dan pesan WhatsApp sendiri.</li><li><strong>Pantau jawaban</strong>Lihat siapa yang hadir, berapa orang, dan ucapan mereka.</li></ol><a class="tbl besar" href="/daftar">Buat undangan gratis</a></section></main>
<footer class="bawah">Rawuh, dari bahasa Jawa halus untuk “datang”.</footer><script src="/beranda.js" defer></script></body></html>`;
}
export const aplikasi = () => kepala('Rawuh', '/app.css', '<meta name="robots" content="noindex">') + '<body class="situs"><div id="app"><p class="muat">Memuat…</p></div><script src="/app.js" defer></script></body></html>';
export const pesanHalaman = (judul, isi) => kepala(judul, '/app.css', '<meta name="robots" content="noindex">') + `<body class="situs"><header class="atas"><a class="merek" href="/">Rawuh</a></header><main class="sempit"><h1>${esc(judul)}</h1><p>${esc(isi)}</p><a class="tbl" href="/">Ke beranda</a></main></body></html>`;
