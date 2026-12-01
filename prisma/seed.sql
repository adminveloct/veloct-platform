-- Peran dan izin Fase 1 (Matriks Peran); aman diulang, tidak menimpa perubahan admin.

INSERT INTO role (code, name, description, is_system) VALUES
  ('SUPER_ADMIN', 'Super Admin', 'Pengelola sistem: akun, peran, hak akses, dan audit log', true),
  ('HR_ADMIN', 'Admin HR', 'Pengelola data karyawan, divisi, presensi, izin, dan rekap penggajian', false),
  ('MANAGEMENT', 'Manajemen', 'CTO dan direksi: memantau seluruh data dan memberi persetujuan akhir', false),
  ('LEAD', 'Atasan / Lead', 'Kepala divisi atau atasan langsung', false),
  ('EMPLOYEE', 'Karyawan', 'Seluruh karyawan VeloCT yang memiliki akun', false),
  ('ACCOUNT_MANAGER', 'Account Manager', 'PIC klien: mengelola klien, proyek, dan laporan mingguan', false)
ON CONFLICT (code) DO NOTHING;

INSERT INTO permission (code, module, action, description) VALUES
  ('role.manage', 'role', 'manage', 'Mengelola peran, hak akses, dan pemberian peran'),
  ('audit_log.read', 'audit_log', 'read', 'Membaca audit log'),
  ('division.manage', 'division', 'manage', 'Mengelola divisi dan jabatan'),
  ('employee.manage', 'employee', 'manage', 'Menambah, mengubah, dan menonaktifkan karyawan'),
  ('employee.read', 'employee', 'read', 'Melihat data karyawan'),
  ('attendance.check_in', 'attendance', 'check_in', 'Melakukan check-in dan check-out'),
  ('attendance.read', 'attendance', 'read', 'Melihat data presensi'),
  ('attendance.correction.approve', 'attendance', 'correction.approve', 'Menyetujui atau menolak koreksi presensi'),
  ('attendance.export', 'attendance', 'export', 'Mengekspor rekap kehadiran'),
  ('leave.request', 'leave', 'request', 'Mengajukan izin'),
  ('leave.read', 'leave', 'read', 'Melihat pengajuan izin'),
  ('leave.approve', 'leave', 'approve', 'Menyetujui atau menolak izin'),
  ('daily_report.write', 'daily_report', 'write', 'Mengisi laporan harian'),
  ('daily_report.review', 'daily_report', 'review', 'Meninjau laporan harian'),
  ('client.read', 'client', 'read', 'Melihat data klien'),
  ('client.manage', 'client', 'manage', 'Mengelola data klien'),
  ('weekly_report.manage', 'weekly_report', 'manage', 'Mengelola laporan mingguan')
ON CONFLICT (code) DO NOTHING;

INSERT INTO role_permission (role_id, permission_id, scope)
SELECT r.id, p.id, m.scope::permission_scope
FROM (VALUES
  ('SUPER_ADMIN', 'role.manage', 'all'),
  ('SUPER_ADMIN', 'audit_log.read', 'all'),
  ('SUPER_ADMIN', 'division.manage', 'all'),
  ('SUPER_ADMIN', 'employee.manage', 'all'),
  ('SUPER_ADMIN', 'employee.read', 'all'),
  ('SUPER_ADMIN', 'attendance.check_in', 'own'),
  ('SUPER_ADMIN', 'attendance.read', 'all'),
  ('SUPER_ADMIN', 'attendance.correction.approve', 'all'),
  ('SUPER_ADMIN', 'attendance.export', 'all'),
  ('SUPER_ADMIN', 'leave.request', 'own'),
  ('SUPER_ADMIN', 'leave.read', 'all'),
  ('SUPER_ADMIN', 'leave.approve', 'all'),
  ('SUPER_ADMIN', 'daily_report.write', 'own'),
  ('SUPER_ADMIN', 'daily_report.review', 'all'),
  ('SUPER_ADMIN', 'client.read', 'all'),
  ('SUPER_ADMIN', 'client.manage', 'all'),
  ('SUPER_ADMIN', 'weekly_report.manage', 'all'),

  ('HR_ADMIN', 'division.manage', 'all'),
  ('HR_ADMIN', 'employee.manage', 'all'),
  ('HR_ADMIN', 'employee.read', 'all'),
  ('HR_ADMIN', 'attendance.check_in', 'own'),
  ('HR_ADMIN', 'attendance.read', 'all'),
  ('HR_ADMIN', 'attendance.correction.approve', 'all'),
  ('HR_ADMIN', 'attendance.export', 'all'),
  ('HR_ADMIN', 'leave.request', 'own'),
  ('HR_ADMIN', 'leave.read', 'all'),
  ('HR_ADMIN', 'leave.approve', 'all'),
  ('HR_ADMIN', 'daily_report.write', 'own'),

  ('MANAGEMENT', 'audit_log.read', 'all'),
  ('MANAGEMENT', 'employee.read', 'all'),
  ('MANAGEMENT', 'attendance.check_in', 'own'),
  ('MANAGEMENT', 'attendance.read', 'all'),
  ('MANAGEMENT', 'attendance.export', 'all'),
  ('MANAGEMENT', 'leave.request', 'own'),
  ('MANAGEMENT', 'leave.read', 'all'),
  ('MANAGEMENT', 'leave.approve', 'all'),
  ('MANAGEMENT', 'daily_report.write', 'own'),
  ('MANAGEMENT', 'daily_report.review', 'all'),
  ('MANAGEMENT', 'client.read', 'all'),
  ('MANAGEMENT', 'client.manage', 'all'),
  ('MANAGEMENT', 'weekly_report.manage', 'all'),

  ('LEAD', 'employee.read', 'division'),
  ('LEAD', 'attendance.check_in', 'own'),
  ('LEAD', 'attendance.read', 'division'),
  ('LEAD', 'attendance.correction.approve', 'division'),
  ('LEAD', 'leave.request', 'own'),
  ('LEAD', 'leave.read', 'division'),
  ('LEAD', 'leave.approve', 'division'),
  ('LEAD', 'daily_report.write', 'own'),
  ('LEAD', 'daily_report.review', 'division'),
  ('LEAD', 'client.read', 'project'),
  ('LEAD', 'weekly_report.manage', 'project'),

  ('EMPLOYEE', 'employee.read', 'own'),
  ('EMPLOYEE', 'attendance.check_in', 'own'),
  ('EMPLOYEE', 'attendance.read', 'own'),
  ('EMPLOYEE', 'leave.request', 'own'),
  ('EMPLOYEE', 'leave.read', 'own'),
  ('EMPLOYEE', 'daily_report.write', 'own'),
  ('EMPLOYEE', 'client.read', 'project'),

  ('ACCOUNT_MANAGER', 'employee.read', 'own'),
  ('ACCOUNT_MANAGER', 'attendance.check_in', 'own'),
  ('ACCOUNT_MANAGER', 'attendance.read', 'own'),
  ('ACCOUNT_MANAGER', 'leave.request', 'own'),
  ('ACCOUNT_MANAGER', 'leave.read', 'own'),
  ('ACCOUNT_MANAGER', 'daily_report.write', 'own'),
  ('ACCOUNT_MANAGER', 'daily_report.review', 'project'),
  ('ACCOUNT_MANAGER', 'client.read', 'project'),
  ('ACCOUNT_MANAGER', 'client.manage', 'project'),
  ('ACCOUNT_MANAGER', 'weekly_report.manage', 'project')
) AS m (role_code, permission_code, scope)
JOIN role r ON r.code = m.role_code
JOIN permission p ON p.code = m.permission_code
ON CONFLICT (role_id, permission_id) DO NOTHING;
