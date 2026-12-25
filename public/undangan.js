const $ = (s) => document.querySelector(s);
const buka = () => { document.body.classList.add('terbuka'); $('#isi').inert = false; };
$('#isi').inert = true;
$('#buka').onclick = buka;
if (location.hash === '#isi') buka();
const h = $('#hitung');
if (h) {
  const [y, m, d] = h.dataset.tanggal.split('-').map(Number), n = new Date();
  const s = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5);
  h.textContent = s > 0 ? `${s} hari lagi` : s === 0 ? 'Hari ini!' : 'Acara sudah berlangsung. Terima kasih.';
}
const f = $('#rsvp'), pesan = f.querySelector('.pesan');
f.onchange = () => { $('#jumlah').hidden = f.hadir.value === 'tidak'; };
f.onsubmit = async (e) => {
  e.preventDefault();
  if (f.dataset.contoh) { pesan.textContent = 'Ini contoh undangan, jadi jawaban tidak dikirim.'; return; }
  const b = f.querySelector('button'); b.disabled = true; pesan.textContent = 'Mengirim…';
  try {
    const r = await fetch('/api/rsvp/' + document.body.dataset.slug, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nama: f.nama.value, hadir: f.hadir.value === 'ya', jumlah: f.jumlah.value, ucapan: f.ucapan.value }) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.pesan);
    pesan.textContent = j.hadir ? 'Terkirim. Sampai jumpa di acara!' : 'Terkirim. Terima kasih sudah memberi kabar.';
    if (j.ucapan) {
      const li = document.createElement('li'), k = document.createElement('strong'), s = document.createElement('span'), p = document.createElement('p');
      k.textContent = j.nama; s.className = 'stat'; s.textContent = j.hadir ? 'Hadir' : 'Tidak bisa hadir'; p.textContent = j.ucapan;
      li.append(k, s, p); $('#ucapan').prepend(li); $('#judul-ucapan').hidden = false; f.ucapan.value = '';
    }
  } catch (x) { pesan.textContent = x instanceof TypeError ? 'Gagal terkirim. Periksa koneksi lalu coba lagi.' : x.message; }
  b.disabled = false;
};
