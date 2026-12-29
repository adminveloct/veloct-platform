# API peran dan hak akses

Peran, izin, dan cakupannya disimpan di tabel `role`, `permission`, dan `role_permission`, sesuai Matriks Peran (SKPL 2.2, F-I-05). Data awalnya diisi sekali oleh migrasi `20261228000000_seed_peran_izin`.

Semua endpoint di bawah butuh login. Cookie sesi dari `/api/auth/sign-in/email` ikut terkirim otomatis dari browser. Respons berupa JSON, dan pesan error ada di field `error`.

| Status | Arti                                                                       |
| ------ | -------------------------------------------------------------------------- |
| 400    | Body bukan JSON atau datanya tidak valid. Detail validasi ada di `issues`. |
| 401    | Belum login, sesi habis, atau karyawan sudah dinonaktifkan.                |
| 403    | Pengguna tidak punya izin yang dibutuhkan.                                 |
| 404    | Peran, pengguna, atau divisi tidak ditemukan.                              |
| 409    | Data sudah ada, atau perubahan ditolak karena aturan di bawah.             |

## Izin pengguna yang sedang login

### `GET /api/me/permissions`

Bisa dipanggil semua pengguna yang login. Frontend memakainya untuk menampilkan atau menyembunyikan menu. Pengecekan akses tetap dilakukan di server, jadi menyembunyikan menu saja tidak cukup.

```json
{
  "user": { "id": "…", "name": "Budi Contoh", "email": "budi@contoh.test" },
  "permissions": [
    { "code": "attendance.check_in", "scope": "own" },
    { "code": "leave.approve", "scope": "division" }
  ]
}
```

Kalau seseorang memegang beberapa peran dengan izin yang sama, yang berlaku adalah cakupan terluas, dengan urutan `own` < `project` < `division` < `all`.

## Mengelola peran

Semua endpoint di bagian ini butuh izin `role.manage`, yang di seed hanya dimiliki Super Admin. Setiap perubahan dicatat di `audit_log` dengan `entity_type = "role"`.

### `GET /api/permissions`

Daftar semua kode izin beserta modul, aksi, dan deskripsinya.

### `GET /api/roles`

Daftar peran beserta izin dan cakupannya.

### `POST /api/roles`

```json
{ "code": "FINANCE", "name": "Keuangan", "description": "Opsional" }
```

`code` terdiri dari huruf besar, angka, dan garis bawah, diawali huruf, dan panjangnya 2 sampai 40 karakter. Kode yang sudah dipakai menghasilkan 409. Peran baru dibuat tanpa izin.

### `PATCH /api/roles/{id}`

Mengubah `name`, `description`, atau `isActive`. Kirim hanya field yang berubah. Peran nonaktif tidak memberi izin apa pun dan tidak bisa diberikan ke pengguna.

### `PUT /api/roles/{id}/permissions`

Mengganti seluruh izin peran dengan daftar yang dikirim. Izin yang tidak ada di daftar dicabut.

```json
{
  "permissions": [
    { "code": "attendance.export", "scope": "all" },
    { "code": "leave.read", "scope": "division" }
  ]
}
```

Kode izin yang tidak dikenal atau ganda ditolak dengan 400.

## Peran milik pengguna

`{id}` adalah id dari tabel `user`.

### `GET /api/users/{id}/roles`

Daftar peran yang dipegang pengguna, termasuk `divisionId` bila perannya dibatasi ke satu divisi.

### `POST /api/users/{id}/roles`

```json
{ "roleId": "…", "divisionId": "… atau null" }
```

Dengan `divisionId`, cakupan `division` dari peran itu hanya berlaku untuk divisi tersebut beserta sub-divisinya. Tanpa `divisionId`, yang dipakai adalah divisi karyawan itu sendiri.

### `DELETE /api/users/{id}/roles?roleId=…&divisionId=…`

Mencabut peran. `divisionId` dikosongkan untuk peran yang tidak dibatasi divisi.

## Aturan yang ditegakkan server

- Peran sistem (`is_system`, yaitu Super Admin) tidak bisa dinonaktifkan dan izinnya tidak bisa diubah lewat API, supaya tidak ada yang terkunci dari pengelolaan peran.
- Super Admin terakhir tidak bisa dicabut perannya.
- Karyawan yang dinonaktifkan langsung kehilangan semua sesinya pada permintaan berikutnya, termasuk sesi yang masih aktif.

## Memakai hak akses di kode server

`src/proxy.ts` hanya mengecek ada tidaknya cookie sesi, dan seluruh `/api` dikecualikan dari pengecekan itu. Karena itu setiap route handler baru di `/api` wajib memanggil `requireApiUser()` atau `requirePermission()` sebelum membaca atau mengubah data. Tanpa itu, route tersebut terbuka untuk siapa saja. Halaman dan server action juga harus mengecek sendiri.

```ts
import { requirePermission, route } from "@/lib/api";

export const GET = route(async () => {
  const { user, access } = await requirePermission("employee.read");
  // ...
});
```

Untuk data milik orang lain, kirim target agar cakupannya ikut dicek:

```ts
import { can } from "@/lib/rbac";

if (!can(access, "leave.approve", { employeeId, divisionId })) {
  // tolak
}
```

Data milik pengguna sendiri lolos untuk izin dengan cakupan `own` dan untuk izin baca (`*.read`). Izin persetujuan (`*.approve`) selalu ditolak bila targetnya data pengguna itu sendiri, termasuk bagi pemegang cakupan `all` (F-I-16). Cakupan `division` mencakup sub-divisi, dan cakupan `project` memakai keanggotaan di `project_member`.

Agar aturan F-I-16 berlaku, kirim `employeeId` milik pengaju sebagai target saat mengecek izin persetujuan. Aturan lain yang tidak bergantung pada peran ditulis di service modul masing-masing.

Cakupan `project` dan `division` saat ini dibandingkan seolah berurutan. Kalau satu orang mendapat izin yang sama dengan cakupan `project` dari satu peran dan `division` dari peran lain, hanya `division` yang berlaku. Versi pertama belum memakai cakupan `project`, dan ini perlu diperbaiki sebelum modul CRM.

Untuk halaman (Server Component), pakai `getCurrentUser()` dari `@/lib/session`. Fungsi ini mengalihkan ke `/login` bila sesi tidak valid.
