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

| Peran | Nama |
|---|---|
| Team Lead | Daffari |
| Backend | Fazri |
| Frontend | Aulia |
| UI/UX | Shannon |

## Cara berkontribusi

Baca [CONTRIBUTING.md](CONTRIBUTING.md) sebelum mulai mengerjakan tugas.

## Dokumen proyek

SKPL, DPPL, HIUPL, dan Laporan Akhir disimpan di Google Drive tim. Format ID kebutuhan: `F-PF-01` (fondasi), `F-PH-01` (HRM), `F-PK-01` (kerja harian), `F-PC-01` (CRM), `F-PI-01` (integrasi), `NF-P-01`, `UC-PH-01`, `H-P-01`, `TC-PH-01`.

---

© VeloCT. Seluruh hak dilindungi. Repositori ini bersifat privat dan hanya untuk tim proyek.
