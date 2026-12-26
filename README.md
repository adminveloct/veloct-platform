# Platform Internal VeloCT

Platform internal VeloCT untuk HRM, kerja harian, dan CRM, terintegrasi dengan Google Workspace. Bagian dari Internal Platform Project.

> **Status:** persiapan. Kerangka aplikasi akan ditambahkan setelah teknologi disetujui.

## Ruang lingkup MVP

- Fondasi: login akun Google VeloCT, peran dan hak akses, data karyawan
- HRM: absensi, cuti dan persetujuannya, administrasi kepegawaian
- Kerja harian: tugas, log jam kerja, halaman Hari Ini
- CRM: klien, proyek dan prospek, pipeline, riwayat interaksi
- Integrasi Google Workspace: Calendar, Drive, dan Gmail

## Teknologi (usulan)

Next.js (App Router) + TypeScript, Tailwind CSS + shadcn/ui, GitHub Actions, dan Vercel. Ditambah Neon Postgres + Prisma, Better Auth, serta Google Workspace API.

## Tim

| Peran     | Nama    |
| --------- | ------- |
| Team Lead | Daffari |
| Backend   | Fazri   |
| Frontend  | Aulia   |
| UI/UX     | Shannon |

## Menjalankan

Butuh Node.js 22 (lihat `.nvmrc`) lebih juga bisa.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Buka http://localhost:3000.

| Perintah            | Fungsi                         |
| ------------------- | ------------------------------ |
| `npm run dev`       | Server pengembangan            |
| `npm run lint`      | ESLint                         |
| `npm run typecheck` | Pemeriksaan tipe TypeScript    |
| `npm test`          | Menjalankan test (Vitest)      |
| `npm run format`    | Merapikan kode dengan Prettier |
| `npm run build`     | Build produksi                 |

### Basis data (Prisma)

Skema ada di `prisma/schema.prisma`, migrasi di `prisma/migrations/`. Isi `DATABASE_URL` di `.env.local` terlebih dulu.

| Perintah                               | Fungsi                                                |
| -------------------------------------- | ----------------------------------------------------- |
| `npx prisma migrate dev --name <nama>` | Membuat migrasi baru dari perubahan skema (lokal)     |
| `npx prisma migrate deploy`            | Menerapkan migrasi yang ada, tanpa membuat yang baru  |
| `npx prisma db seed`                   | Mengisi data awal peran dan izin akses (aman diulang) |
| `npx prisma generate`                  | Membuat ulang Prisma Client di `src/generated/`       |
| `npx prisma studio`                    | Melihat dan mengubah isi database lewat browser       |

Jangan mengubah file migrasi yang sudah di-merge. Untuk perubahan skema, buat migrasi baru.

### Login

Login memakai email dan password (Better Auth). Pendaftaran mandiri dimatikan, jadi akun dibuat lewat perintah berikut. Peran (kode dari tabel `role`) boleh dikosongkan.

```bash
npm run user:create -- nama@veloct.co.id "Nama Lengkap" SUPER_ADMIN
```

Isi `BETTER_AUTH_SECRET` di `.env.local` dengan nilai acak, misalnya hasil `openssl rand -base64 32`.

### Hak akses

Endpoint peran dan izin, serta cara mengecek hak akses di kode server, ada di [docs/api-hak-akses.md](docs/api-hak-akses.md).

## Cara berkontribusi

Baca [CONTRIBUTING.md](CONTRIBUTING.md) sebelum mulai mengerjakan tugas.

## Dokumen proyek

SKPL, DPPL, HIUPL, dan Laporan Akhir disimpan di Google Drive tim. Format ID kebutuhan: `F-PF-01` (fondasi), `F-PH-01` (HRM), `F-PK-01` (kerja harian), `F-PC-01` (CRM), `F-PI-01` (integrasi), `NF-P-01`, `UC-PH-01`, `H-P-01`, `TC-PH-01`.

---

© VeloCT. Seluruh hak dilindungi. Repositori ini bersifat privat dan hanya untuk tim proyek.
