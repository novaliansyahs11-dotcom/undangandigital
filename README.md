# Rawuh, undangan digital

Buat undangan, sebar link bernama ke tiap tamu, pantau RSVP. Cloudflare Workers + Neon PostgreSQL.

- `src/worker.js`: API, login, dan rute halaman
- `src/tampilan.js`: HTML beranda dan undangan, termasuk motif tiap tema
- `public/`: CSS dan JavaScript di browser
- `schema.sql`: struktur database

Setiap push ke `main` dipasang otomatis oleh Cloudflare.

## Secret di Worker

- `DATABASE_URL`: alamat koneksi Neon (wajib)
- `RESEND_API_KEY`: mengaktifkan email saat ada RSVP (opsional)
- `EMAIL_PENGIRIM`: pengirim dari domain yang sudah diverifikasi di Resend (opsional)

Jangan simpan secret di repo. Untuk lokal, taruh di `.dev.vars` lalu `npm run dev`.
