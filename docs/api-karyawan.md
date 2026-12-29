# API data karyawan

Kedua endpoint butuh login dan izin `employee.read`. Status error dan aturan aksesnya sama dengan [API peran dan hak akses](api-hak-akses.md).

Data yang dikembalikan mengikuti cakupan izin pengguna:

| Cakupan    | Karyawan yang terlihat                                |
| ---------- | ----------------------------------------------------- |
| `own`      | Diri sendiri                                          |
| `division` | Divisi yang dipegang, sub-divisinya, dan diri sendiri |
| `all`      | Semua karyawan                                        |

## `GET /api/employees`

Daftar karyawan, termasuk yang nonaktif, diurutkan menurut `employeeCode`. Responsnya `{ "employees": [...] }` dengan isi seperti di bawah.

## `GET /api/employees/{id}`

`{id}` adalah id dari tabel `employee`. Karyawan yang tidak ada atau di luar cakupan dijawab 404, dan id yang bukan UUID dijawab 400.

```json
{
  "employee": {
    "id": "…",
    "employeeCode": "VCT-005",
    "fullName": "Yoga Pratama",
    "email": "yoga@contoh.test",
    "phone": null,
    "employmentType": "permanent",
    "joinDate": "2024-01-02",
    "endDate": null,
    "status": "active",
    "updatedAt": "2026-12-28T03:00:00.000Z",
    "division": { "id": "…", "code": "TEK-CLD", "name": "Cloud AWS" },
    "position": { "id": "…", "name": "Lead Cloud" },
    "manager": { "id": "…", "fullName": "Arif Ramadhan" },
    "roles": [{ "code": "LEAD", "name": "Atasan / Lead", "divisionId": "…" }]
  }
}
```

`division`, `position`, dan `manager` bisa `null`.
