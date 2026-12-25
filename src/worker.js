import { neon } from '@neondatabase/serverless';
import { TEMA, JENIS, CONTOH, halamanUndangan, beranda, aplikasi, pesanHalaman, namaUtama, esc } from './tampilan.js';

const CSP = "default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data: blob:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'";
const AMAN = { 'Content-Security-Policy': CSP, 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin' };
const html = (s, status = 200) => new Response(s, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', ...AMAN } });
const json = (o, status = 200, h = {}) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...h } });
class Galat extends Error { constructor(status, pesan) { super(pesan); this.status = status; } }
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const UMUR = 30 * 86400;

const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const sha = async (s) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const teks = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

function bersih(d) {
  d = d && typeof d === 'object' ? d : {};
  const cocok = (v, r) => (typeof v === 'string' && r.test(v) ? v : '');
  return {
    jenis: Object.hasOwn(JENIS, d.jenis) ? d.jenis : 'nikah',
    nama1: teks(d.nama1, 60), nama2: teks(d.nama2, 60), ortu1: teks(d.ortu1, 160), ortu2: teks(d.ortu2, 160),
    pembuka: teks(d.pembuka, 600), penutup: teks(d.penutup, 400),
    acara: (Array.isArray(d.acara) ? d.acara : []).slice(0, 5).map((a) => ({
      nama: teks(a?.nama, 60), tanggal: cocok(a?.tanggal, /^\d{4}-\d{2}-\d{2}$/), mulai: cocok(a?.mulai, /^\d{2}:\d{2}$/), selesai: cocok(a?.selesai, /^\d{2}:\d{2}$/),
      zona: ['WIB', 'WITA', 'WIT'].includes(a?.zona) ? a.zona : 'WIB', tempat: teks(a?.tempat, 100), alamat: teks(a?.alamat, 300), maps: cocok(a?.maps, /^https:\/\/\S{3,490}$/),
    })),
    tamu: (Array.isArray(d.tamu) ? d.tamu : []).slice(0, 1000).map((x) => teks(x, 80)).filter(Boolean),
  };
}
const slugkan = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50).replace(/-+$/, '');

async function batasi(sql, kunci, maks, menit) {
  const [r] = await sql`SELECT count(*)::int n FROM percobaan WHERE kunci = ${kunci} AND waktu > now() - ${menit} * interval '1 minute'`;
  if (r.n >= maks) throw new Galat(429, `Terlalu banyak percobaan. Coba lagi dalam ${menit} menit.`);
  await sql`INSERT INTO percobaan (kunci) VALUES (${kunci})`;
}
const token = (req) => /(?:^|;\s*)sesi=([0-9a-f]{64})/.exec(req.headers.get('Cookie') || '')?.[1];
async function pengguna(req, sql) {
  const t = token(req);
  if (!t) return null;
  return (await sql`SELECT p.id, p.nama, p.email FROM sesi s JOIN pengguna p ON p.id = s.pengguna_id WHERE s.token_hash = ${await sha(t)} AND s.kedaluwarsa > now()`)[0] || null;
}
async function masukkan(sql, p) {
  const t = hex(crypto.getRandomValues(new Uint8Array(32)));
  await sql`INSERT INTO sesi VALUES (${await sha(t)}, ${p.id}, now() + ${UMUR} * interval '1 second')`;
  return json({ nama: p.nama, email: p.email }, 200, { 'Set-Cookie': `sesi=${t}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${UMUR}` });
}
const idFoto = async (sql, id) => (await sql`SELECT id FROM foto WHERE undangan_id = ${id} ORDER BY dibuat`).map((x) => x.id);

async function api(req, env, ctx, url, sql) {
  const m = req.method, p = url.pathname.slice(5).split('/');
  if (m !== 'GET') {
    if (req.headers.get('Origin') !== url.origin) throw new Galat(403, 'Permintaan ditolak.');
    if (Number(req.headers.get('Content-Length') || 0) > 1_000_000) throw new Galat(413, 'Datanya terlalu besar.');
  }
  const ip = await sha((req.headers.get('CF-Connecting-IP') || '') + env.DATABASE_URL);
  const isi = async () => { try { return (await req.json()) || {}; } catch { throw new Galat(400, 'Datanya tidak terbaca.'); } };
  const kunci = `${m} ${p[0]}`;

  if (kunci === 'POST daftar') {
    const b = await isi(), nama = teks(b.nama, 80), email = teks(b.email, 200).toLowerCase(), sandi = String(b.sandi || '');
    if (!nama) throw new Galat(400, 'Isi namamu.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Galat(400, 'Alamat email belum benar.');
    if (sandi.length < 8 || new TextEncoder().encode(sandi).length > 72) throw new Galat(400, 'Kata sandi harus 8 sampai 72 karakter.');
    await batasi(sql, 'daftar:' + ip, 10, 60);
    const [u] = await sql`INSERT INTO pengguna (nama, email, sandi) VALUES (${nama}, ${email}, crypt(${sandi}, gen_salt('bf', 10))) ON CONFLICT DO NOTHING RETURNING id, nama, email`;
    if (!u) throw new Galat(409, 'Email ini sudah terdaftar. Silakan masuk.');
    return masukkan(sql, u);
  }
  if (kunci === 'POST masuk') {
    const b = await isi(), email = teks(b.email, 200).toLowerCase();
    await batasi(sql, 'masuk:' + ip, 20, 15);
    await batasi(sql, 'masuk:' + (await sha(email)), 10, 15);
    const [u] = await sql`SELECT id, nama, email FROM pengguna WHERE email = ${email} AND sandi = crypt(${String(b.sandi || '').slice(0, 200)}, sandi)`;
    if (!u) throw new Galat(401, 'Email atau kata sandi salah.');
    ctx.waitUntil(Promise.all([sql`DELETE FROM sesi WHERE kedaluwarsa < now()`, sql`DELETE FROM percobaan WHERE waktu < now() - interval '1 day'`]).catch(() => {}));
    return masukkan(sql, u);
  }
  if (kunci === 'POST keluar') {
    const t = token(req);
    if (t) await sql`DELETE FROM sesi WHERE token_hash = ${await sha(t)}`;
    return json({ ok: true }, 200, { 'Set-Cookie': 'sesi=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0' });
  }
  if (kunci === 'POST rsvp') {
    const b = await isi(), nama = teks(b.nama, 80), hadir = b.hadir === true, ucapan = teks(b.ucapan, 500), jumlah = hadir ? Math.min(5, Math.max(1, parseInt(b.jumlah) || 1)) : 0;
    if (!nama) throw new Galat(400, 'Isi nama dulu.');
    const [u] = await sql`SELECT u.id, u.data, p.email FROM undangan u JOIN pengguna p ON p.id = u.pengguna_id WHERE u.slug = ${p[1] || ''} AND u.terbit`;
    if (!u) throw new Galat(404, 'Undangan ini belum dibuka untuk umum.');
    await batasi(sql, `rsvp:${u.id}:${ip}`, 15, 60);
    // Jawaban ulang dari perangkat dan nama yang sama menggantikan yang lama.
    await sql.transaction([
      sql`DELETE FROM rsvp WHERE undangan_id = ${u.id} AND ip_hash = ${ip} AND lower(nama) = lower(${nama})`,
      sql`INSERT INTO rsvp (undangan_id, nama, hadir, jumlah, ucapan, ip_hash) VALUES (${u.id}, ${nama}, ${hadir}, ${jumlah}, ${ucapan}, ${ip})`,
    ]);
    if (env.RESEND_API_KEY) ctx.waitUntil(kabari(env, u, { nama, hadir, jumlah, ucapan }, url.origin));
    return json({ nama, hadir, ucapan });
  }

  const saya = await pengguna(req, sql);
  if (!saya) throw new Galat(401, 'Silakan masuk dulu.');
  if (kunci === 'GET saya') return json({ nama: saya.nama, email: saya.email });
  if (kunci === 'DELETE saya') { await sql`DELETE FROM pengguna WHERE id = ${saya.id}`; return json({ ok: true }, 200, { 'Set-Cookie': 'sesi=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0' }); }
  if (p[0] !== 'undangan') throw new Galat(404, 'Tidak ditemukan.');

  if (!p[1]) {
    if (m === 'GET') return json(await sql`SELECT u.id, u.slug, u.tema, u.terbit, u.data - 'tamu' AS data, coalesce(sum(r.jumlah), 0)::int AS orang, count(r.id)::int AS jawaban FROM undangan u LEFT JOIN rsvp r ON r.undangan_id = u.id WHERE u.pengguna_id = ${saya.id} GROUP BY u.id ORDER BY u.dibuat DESC`);
    if (m !== 'POST') throw new Galat(405, 'Tidak didukung.');
    const b = await isi(), d = bersih(b.data), tema = Object.hasOwn(TEMA, b.tema) ? b.tema : 'janur';
    if (!d.nama1) throw new Galat(400, 'Isi nama dulu.');
    const [{ n }] = await sql`SELECT count(*)::int n FROM undangan WHERE pengguna_id = ${saya.id}`;
    if (n >= 10) throw new Galat(400, 'Maksimal 10 undangan per akun. Hapus yang lama dulu.');
    const dasar = slugkan(namaUtama(d).replace('&', 'dan')) || 'undangan';
    for (const s of [dasar, `${dasar}-${hex(crypto.getRandomValues(new Uint8Array(3)))}`]) {
      if (s.length < 3) continue;
      const [u] = await sql`INSERT INTO undangan (pengguna_id, slug, tema, data) VALUES (${saya.id}, ${s}, ${tema}, ${JSON.stringify(d)}::jsonb) ON CONFLICT (slug) DO NOTHING RETURNING id`;
      if (u) return json(u, 201);
    }
    throw new Galat(500, 'Gagal membuat undangan. Coba lagi.');
  }

  if (!UUID.test(p[1])) throw new Galat(404, 'Undangan tidak ditemukan.');
  const [u] = await sql`SELECT id, slug, tema, data, terbit FROM undangan WHERE id = ${p[1]} AND pengguna_id = ${saya.id}`;
  if (!u) throw new Galat(404, 'Undangan tidak ditemukan.');
  const aksi = `${m} ${p[2] || ''}`;
  if (aksi === 'GET ') return json({ ...u, foto: await idFoto(sql, u.id), rsvp: await sql`SELECT id, nama, hadir, jumlah, ucapan, dibuat FROM rsvp WHERE undangan_id = ${u.id} ORDER BY dibuat DESC LIMIT 2000` });
  if (aksi === 'PUT ') {
    const b = await isi(), d = bersih(b.data), tema = Object.hasOwn(TEMA, b.tema) ? b.tema : u.tema, slug = slugkan(b.slug), terbit = b.terbit === true;
    if (slug.length < 3) throw new Galat(400, 'Alamat undangan minimal 3 huruf atau angka.');
    if (terbit && !d.nama1) throw new Galat(400, 'Isi nama dulu sebelum menerbitkan.');
    const [ada] = await sql`SELECT 1 FROM undangan WHERE slug = ${slug} AND id <> ${u.id}`;
    if (ada) throw new Galat(409, 'Alamat undangan itu sudah dipakai. Pilih yang lain.');
    await sql`UPDATE undangan SET data = ${JSON.stringify(d)}::jsonb, tema = ${tema}, slug = ${slug}, terbit = ${terbit}, diubah = now() WHERE id = ${u.id}`;
    return json({ slug, terbit });
  }
  if (aksi === 'DELETE ') { await sql`DELETE FROM undangan WHERE id = ${u.id}`; return json({ ok: true }); }
  if (aksi === 'POST foto') {
    const buf = new Uint8Array(await req.arrayBuffer());
    const jenis = buf[0] === 0xff && buf[1] === 0xd8 ? 'image/jpeg' : '';
    if (!jenis) throw new Galat(400, 'Foto harus berupa gambar.');
    if (buf.length > 700_000) throw new Galat(413, 'Fotonya terlalu besar.');
    const [{ n }] = await sql`SELECT count(*)::int n FROM foto WHERE undangan_id = ${u.id}`;
    if (n >= 7) throw new Galat(400, 'Maksimal 7 foto per undangan.');
    let s = ''; for (let i = 0; i < buf.length; i += 8192) s += String.fromCharCode(...buf.subarray(i, i + 8192));
    return json((await sql`INSERT INTO foto (undangan_id, jenis, isi) VALUES (${u.id}, ${jenis}, decode(${btoa(s)}, 'base64')) RETURNING id`)[0], 201);
  }
  if ((aksi === 'DELETE foto' || aksi === 'DELETE rsvp') && UUID.test(p[3] || '')) {
    if (p[2] === 'foto') await sql`DELETE FROM foto WHERE id = ${p[3]} AND undangan_id = ${u.id}`;
    else await sql`DELETE FROM rsvp WHERE id = ${p[3]} AND undangan_id = ${u.id}`;
    return json({ ok: true });
  }
  throw new Galat(404, 'Tidak ditemukan.');
}

async function kabari(env, u, r, asal) {
  const res = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({
    from: env.EMAIL_PENGIRIM || 'Rawuh <onboarding@resend.dev>', to: [u.email], subject: `${r.nama.replace(/[\r\n]/g, ' ')} ${r.hadir ? `akan hadir (${r.jumlah} orang)` : 'tidak bisa hadir'}`,
    html: `<p><strong>${esc(r.nama)}</strong> menjawab undangan ${esc(namaUtama(u.data))}: ${r.hadir ? `hadir, ${r.jumlah} orang` : 'tidak bisa hadir'}.</p>${r.ucapan ? `<p>${esc(r.ucapan)}</p>` : ''}<p><a href="${asal}/undangan/${u.id}">Lihat semua jawaban</a></p>` }) });
  if (!res.ok) console.error('resend', res.status);
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), p = url.pathname;
    const adaApi = p.startsWith('/api/');
    try {
      if (!adaApi && req.method !== 'GET' && req.method !== 'HEAD') return new Response('Tidak didukung', { status: 405 });
      if (p === '/') return html(beranda());
      if (['/masuk', '/daftar', '/dasbor'].includes(p) || p.startsWith('/undangan/')) return html(aplikasi());
      const tamu = teks(url.searchParams.get('kepada') || '', 80);
      const c = p.match(/^\/contoh\/(\w+)$/);
      if (c && Object.hasOwn(CONTOH, c[1])) return html(halamanUndangan({ u: { slug: '', tema: c[1], data: CONTOH[c[1]], terbit: true }, tamu, asal: url.origin, contoh: true }));
      const sql = neon(env.DATABASE_URL);
      if (adaApi) return await api(req, env, ctx, url, sql);
      const s = p.match(/^\/u\/([a-z0-9-]{3,60})$/);
      if (s) {
        const [u] = await sql`SELECT id, pengguna_id, slug, tema, data, terbit FROM undangan WHERE slug = ${s[1]}`;
        if (u && (u.terbit || (await pengguna(req, sql))?.id === u.pengguna_id)) {
          const [foto, rsvp] = await Promise.all([idFoto(sql, u.id), sql`SELECT nama, hadir, ucapan FROM rsvp WHERE undangan_id = ${u.id} AND ucapan <> '' ORDER BY dibuat DESC LIMIT 100`]);
          return html(halamanUndangan({ u, foto, rsvp, tamu, asal: url.origin }));
        }
        return html(pesanHalaman('Undangan tidak ditemukan', 'Periksa lagi link-nya, atau tanyakan ke pengirim apakah undangannya sudah diterbitkan.'), 404);
      }
      const g = p.match(/^\/foto\/([0-9a-f-]{36})$/);
      if (g && UUID.test(g[1])) {
        const [x] = await sql`SELECT encode(isi, 'base64') b, jenis FROM foto WHERE id = ${g[1]}`;
        if (x) return new Response(Uint8Array.from(atob(x.b.replace(/\s/g, '')), (k) => k.charCodeAt(0)), { headers: { 'Content-Type': x.jenis, 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff' } });
      }
      return html(pesanHalaman('Halaman tidak ditemukan', 'Alamat ini tidak ada di Rawuh.'), 404);
    } catch (e) {
      if (!(e instanceof Galat)) console.error(e?.message);
      const pesan = e instanceof Galat ? e.message : 'Ada gangguan di server. Coba lagi sebentar.';
      return adaApi ? json({ pesan }, e.status || 500) : html(pesanHalaman('Halaman gagal dimuat', pesan), 500);
    }
  },
};
