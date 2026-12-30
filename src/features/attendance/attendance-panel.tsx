"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import {
  AlertCircleIcon,
  BuildingIcon,
  CalendarIcon,
  CheckCircleIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ClockIcon,
  LaptopIcon,
  LogInIcon,
  LogOutIcon,
  MapPinIcon,
  RadioDotIcon,
} from "@/components/icons";
import {
  getActiveClientProjects,
  getProjectByCode,
  getSampleEmployeeByCode,
} from "@/lib/mock-data/veloct-sample";
import { AttendanceStatusBadge, isMissingCheckout } from "./attendance-badges";
import { useAttendanceStore } from "./attendance-store";
import { DEMO_WEEK_DAYS } from "./mock-data";
import {
  formatDurationClock,
  formatDurationShort,
  formatTimeDot,
  formatWorkDateLong,
  formatWorkDateShort,
  WORK_LOCATION_LABELS,
  WORK_LOCATION_OPTIONS,
  type AttendanceRecord,
  type WorkLocation,
} from "./types";

function LocationIcon({ location }: { location: WorkLocation }) {
  switch (location) {
    case "office":
      return <BuildingIcon className="h-6 w-6 shrink-0" />;
    case "remote":
      return <LaptopIcon className="h-6 w-6 shrink-0" />;
    case "client_site":
      return <MapPinIcon className="h-6 w-6 shrink-0" />;
  }
}

export function AttendancePanel() {
  const {
    records,
    activeEmployeeCode,
    todayDate,
    currentTime,
    todayRecord,
    checkIn,
    checkOut,
  } = useAttendanceStore();

  const activeEmployee = getSampleEmployeeByCode(activeEmployeeCode);
  const activeClientProjects = useMemo(() => getActiveClientProjects(), []);

  const orderedClientProjects = useMemo(() => {
    const mine = activeClientProjects.filter((project) =>
      project.memberCodes.includes(activeEmployeeCode),
    );
    const others = activeClientProjects.filter(
      (project) => !project.memberCodes.includes(activeEmployeeCode),
    );
    return { mine, others };
  }, [activeClientProjects, activeEmployeeCode]);

  const defaultProjectCode = orderedClientProjects.mine[0]?.code ?? "";

  const [selectedLocation, setSelectedLocation] =
    useState<WorkLocation>("office");
  const [selectedProjectCode, setSelectedProjectCode] =
    useState<string>(defaultProjectCode);
  const [projectError, setProjectError] = useState<string | null>(null);
  const [noteInput, setNoteInput] = useState("");

  const myRecords = useMemo(
    () =>
      records
        .filter((record) => record.employeeCode === activeEmployeeCode)
        .sort((a, b) => b.workDate.localeCompare(a.workDate)),
    [records, activeEmployeeCode],
  );

  const recentRecords = useMemo(
    () =>
      myRecords.filter((record) => record.workDate <= todayDate).slice(0, 4),
    [myRecords, todayDate],
  );

  function handleSelectLocation(location: WorkLocation) {
    setSelectedLocation(location);
    setProjectError(null);
    if (location === "client_site" && !selectedProjectCode) {
      setSelectedProjectCode(defaultProjectCode);
    }
  }

  function handleCheckIn() {
    if (selectedLocation === "client_site" && !selectedProjectCode) {
      setProjectError("Pilih proyek klien terlebih dahulu.");
      return;
    }

    setProjectError(null);
    checkIn({
      workLocation: selectedLocation,
      projectCode:
        selectedLocation === "client_site" ? selectedProjectCode : null,
      note: noteInput || null,
    });
    setNoteInput("");
  }

  const todayState: "not_started" | "working" | "completed" | "leave" =
    !todayRecord
      ? "not_started"
      : todayRecord.status === "leave"
        ? "leave"
        : todayRecord.checkOutAt
          ? "completed"
          : "working";

  const todayProject = todayRecord?.projectCode
    ? getProjectByCode(todayRecord.projectCode)
    : undefined;

  const formattedTodayLong = formatWorkDateLong(todayDate);

  function renderRecordSummary(record: AttendanceRecord) {
    if (record.status === "leave") {
      return (
        <p className="text-sm text-[var(--muted-foreground)]">
          {record.note ?? "Izin disetujui"}
        </p>
      );
    }

    if (isMissingCheckout(record, todayDate)) {
      const locationLabel = record.workLocation
        ? WORK_LOCATION_LABELS[record.workLocation]
        : "-";
      return (
        <div className="space-y-0.5">
          <p className="text-[13px] font-medium whitespace-nowrap text-[var(--foreground)] tabular-nums sm:text-sm">
            {formatTimeDot(record.checkInAt)} · Belum check-out
          </p>
          <p className="truncate text-xs text-[var(--muted-foreground)]">
            {locationLabel}
            {record.projectCode ? ` (${record.projectCode})` : ""}
          </p>
        </div>
      );
    }

    const duration = formatDurationShort(record.checkInAt, record.checkOutAt);
    const locationLabel = record.workLocation
      ? WORK_LOCATION_LABELS[record.workLocation]
      : "-";

    return (
      <div className="space-y-0.5">
        <p className="text-[13px] font-medium whitespace-nowrap text-[var(--foreground)] tabular-nums sm:text-sm">
          {formatTimeDot(record.checkInAt)} sampai{" "}
          {formatTimeDot(record.checkOutAt)}
        </p>
        <p className="truncate text-xs text-[var(--muted-foreground)]">
          {locationLabel}
          {record.projectCode ? ` (${record.projectCode})` : ""}
          {duration ? ` · ${duration}` : ""}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] space-y-6">
      <div className="space-y-1">
        <h1 className="text-[32px] leading-tight font-bold tracking-tight text-[var(--foreground)]">
          Presensi
        </h1>
        <p className="text-sm text-[var(--muted-foreground)]">
          {formattedTodayLong}. Satu catatan per hari kerja.
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(340px,1fr)]">
        <section
          aria-label="Presensi hari ini"
          className="text-primary-foreground relative overflow-hidden rounded-2xl bg-[var(--primary)] p-5 sm:p-8"
        >
          <Image
            src="/images/panel-merek.jpeg"
            alt=""
            aria-hidden="true"
            fill
            sizes="(min-width: 1024px) 760px, 100vw"
            className="pointer-events-none object-cover object-right-top"
          />

          <div className="relative z-10 space-y-6">
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 flex-col items-start gap-1.5">
                <span className="bg-primary-foreground/15 text-primary-foreground rounded-full px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap">
                  Data contoh
                </span>
                <p className="text-primary-foreground/80 text-[11px] font-semibold tracking-wider whitespace-nowrap uppercase sm:text-xs">
                  Presensi Hari Ini
                </p>
              </div>

              {todayState === "not_started" ? (
                <span className="border-primary-foreground/40 text-primary-foreground inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold whitespace-nowrap">
                  <ClockIcon className="h-3.5 w-3.5" />
                  <span>Belum check-in</span>
                </span>
              ) : null}

              {todayState === "working" ? (
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--success)] px-3 py-1 text-xs font-semibold whitespace-nowrap text-[var(--success-foreground)]">
                  <ClockIcon className="h-3.5 w-3.5" />
                  <span>Sedang bekerja</span>
                </span>
              ) : null}

              {todayState === "completed" ? (
                <span className="bg-primary-foreground inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap text-[var(--primary)]">
                  <CheckIcon className="h-3.5 w-3.5" />
                  <span>Selesai</span>
                </span>
              ) : null}

              {todayState === "leave" ? (
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--secondary-subtle)] px-3 py-1 text-xs font-semibold whitespace-nowrap text-[var(--secondary-subtle-foreground)]">
                  <CalendarIcon className="h-3.5 w-3.5" />
                  <span>Izin</span>
                </span>
              ) : null}
            </div>

            {todayState === "not_started" ? (
              <>
                <div className="space-y-1.5">
                  <div className="flex items-baseline gap-2.5">
                    <p className="text-5xl leading-none font-bold tracking-tight tabular-nums sm:text-[64px]">
                      08.12
                    </p>
                    <span className="text-primary-foreground/85 text-base font-medium sm:text-lg">
                      WIB
                    </span>
                  </div>
                  <p className="text-primary-foreground/80 text-xs sm:text-sm">
                    {formattedTodayLong}. Contoh tampilan. Presensi belum
                    tersimpan.
                  </p>
                </div>

                <div className="space-y-3">
                  <p
                    id="work-location-label"
                    className="text-primary-foreground text-sm font-semibold"
                  >
                    Anda bekerja dari mana hari ini?
                  </p>
                  <div
                    role="radiogroup"
                    aria-labelledby="work-location-label"
                    className="grid grid-cols-1 gap-3 sm:grid-cols-3"
                  >
                    {WORK_LOCATION_OPTIONS.map((option) => {
                      const isSelected = selectedLocation === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          onClick={() => handleSelectLocation(option.value)}
                          className={
                            isSelected
                              ? "bg-primary-foreground grid h-full grid-cols-[auto_1fr_auto] items-center gap-x-3.5 rounded-xl px-4 py-3.5 text-left text-[var(--foreground)] transition-colors sm:grid-cols-[1fr_auto] sm:items-start sm:gap-x-2 sm:p-4"
                              : "border-primary-foreground/25 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/15 grid h-full grid-cols-[auto_1fr_auto] items-center gap-x-3.5 rounded-xl border px-4 py-3.5 text-left transition-colors sm:grid-cols-[1fr_auto] sm:items-start sm:gap-x-2 sm:p-4"
                          }
                        >
                          <span
                            className={`row-span-2 self-center sm:col-start-1 sm:row-span-1 sm:row-start-1 sm:self-start ${
                              isSelected
                                ? "text-[var(--primary)]"
                                : "text-primary-foreground"
                            }`}
                          >
                            <LocationIcon location={option.value} />
                          </span>
                          <span className="col-start-2 row-start-1 text-sm font-bold sm:col-span-2 sm:col-start-1 sm:row-start-2 sm:mt-3">
                            {option.label}
                          </span>
                          <span
                            className={`col-start-2 row-start-2 text-xs sm:col-span-2 sm:col-start-1 sm:row-start-3 sm:mt-0.5 ${
                              isSelected
                                ? "text-[var(--muted-foreground)]"
                                : "text-primary-foreground/80"
                            }`}
                          >
                            {option.description}
                          </span>
                          <span className="col-start-3 row-span-2 row-start-1 self-center sm:col-start-2 sm:row-span-1 sm:row-start-1 sm:self-start sm:justify-self-end">
                            {isSelected ? (
                              <CheckCircleIcon className="h-5 w-5 shrink-0 text-[var(--primary)]" />
                            ) : (
                              <RadioDotIcon className="text-primary-foreground/50 h-[18px] w-[18px] shrink-0" />
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {selectedLocation === "client_site" ? (
                    <div className="bg-primary-foreground/12 space-y-1.5 rounded-xl p-4">
                      <label
                        htmlFor="client-project"
                        className="text-primary-foreground flex items-center gap-1.5 text-xs font-semibold"
                      >
                        <span>Proyek klien</span>
                        <span className="bg-primary-foreground/20 rounded px-1.5 py-0.5 text-[10px] uppercase">
                          wajib
                        </span>
                      </label>
                      <div className="relative">
                        <select
                          id="client-project"
                          value={selectedProjectCode}
                          onChange={(event) => {
                            setSelectedProjectCode(event.target.value);
                            setProjectError(null);
                          }}
                          aria-invalid={Boolean(projectError)}
                          className="bg-primary-foreground w-full appearance-none rounded-lg border border-transparent py-2.5 pr-9 pl-3.5 text-sm font-medium text-[var(--foreground)] focus:outline-none"
                        >
                          <option value="">Pilih proyek klien</option>
                          {orderedClientProjects.mine.length > 0 ? (
                            <optgroup label="Proyek yang Anda ikuti">
                              {orderedClientProjects.mine.map((project) => (
                                <option key={project.code} value={project.code}>
                                  {project.code} — {project.name} (
                                  {project.sector})
                                </option>
                              ))}
                            </optgroup>
                          ) : null}
                          {orderedClientProjects.others.length > 0 ? (
                            <optgroup label="Proyek klien aktif lainnya">
                              {orderedClientProjects.others.map((project) => (
                                <option key={project.code} value={project.code}>
                                  {project.code} — {project.name} (
                                  {project.sector})
                                </option>
                              ))}
                            </optgroup>
                          ) : null}
                        </select>
                        <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[var(--muted-foreground)]" />
                      </div>
                      {projectError ? (
                        <p
                          role="alert"
                          className="text-xs font-semibold text-[var(--warning-subtle)]"
                        >
                          {projectError}
                        </p>
                      ) : (
                        <p className="text-primary-foreground/80 text-xs">
                          Hanya proyek klien aktif (tanpa nama kota atau
                          instansi).
                        </p>
                      )}
                    </div>
                  ) : null}
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={handleCheckIn}
                    className="bg-primary-foreground inline-flex h-[52px] w-full items-center justify-center gap-2.5 rounded-lg px-4 text-[15px] font-semibold text-[var(--primary)] transition-colors hover:bg-[var(--accent)]"
                  >
                    <LogInIcon className="h-5 w-5 shrink-0" />
                    <span>Check-in</span>
                  </button>
                  <p className="text-primary-foreground/80 text-xs">
                    Contoh tampilan. Presensi belum tersimpan. Lokasi GPS dan
                    foto tidak direkam.
                  </p>
                </div>
              </>
            ) : null}

            {todayState === "working" && todayRecord ? (
              <>
                <div className="space-y-2">
                  <p className="text-primary-foreground/80 text-xs font-medium sm:text-sm">
                    Durasi kerja hari ini
                  </p>
                  <div className="flex items-baseline gap-2.5">
                    <p className="text-5xl leading-none font-bold tracking-tight tabular-nums sm:text-[64px]">
                      {formatDurationClock(
                        todayRecord.checkInAt ?? "08:12",
                        currentTime,
                      )}
                    </p>
                    <span className="text-primary-foreground/85 text-sm font-medium sm:text-base">
                      jam:menit
                    </span>
                  </div>
                </div>

                <div className="bg-primary-foreground/12 grid grid-cols-3 gap-2 rounded-xl px-3.5 py-3.5 sm:gap-3 sm:px-5 sm:py-4">
                  <div>
                    <p className="text-primary-foreground/75 text-xs">Masuk</p>
                    <p className="mt-1.5 text-[15px] leading-snug font-bold whitespace-nowrap tabular-nums sm:text-lg">
                      {formatTimeDot(todayRecord.checkInAt)}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-primary-foreground/75 text-xs">Lokasi</p>
                    <p className="mt-1.5 truncate text-[15px] leading-snug font-bold sm:text-lg">
                      {todayRecord.workLocation
                        ? WORK_LOCATION_LABELS[todayRecord.workLocation]
                        : "-"}
                    </p>
                    {todayProject ? (
                      <p className="text-primary-foreground/80 truncate text-[11px]">
                        {todayProject.code}
                      </p>
                    ) : null}
                  </div>
                  <div>
                    <p className="text-primary-foreground/75 text-xs">
                      Sekarang
                    </p>
                    <p className="mt-1.5 text-[15px] leading-snug font-bold whitespace-nowrap tabular-nums sm:text-lg">
                      {formatTimeDot(currentTime)} WIB
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={checkOut}
                    className="bg-primary-foreground inline-flex h-[52px] w-full items-center justify-center gap-2.5 rounded-lg px-4 text-[15px] font-semibold text-[var(--primary)] transition-colors hover:bg-[var(--accent)]"
                  >
                    <LogOutIcon className="h-5 w-5 shrink-0" />
                    <span>Check-out</span>
                  </button>
                  <p className="text-primary-foreground/80 text-xs">
                    Check-out sekali per hari. Setelah itu tombol tidak aktif.
                  </p>
                </div>
              </>
            ) : null}

            {todayState === "completed" && todayRecord ? (
              <>
                <div className="space-y-2">
                  <p className="text-primary-foreground/80 text-xs font-medium sm:text-sm">
                    Total jam kerja
                  </p>
                  <p className="text-5xl leading-none font-bold tracking-tight tabular-nums sm:text-[64px]">
                    {formatDurationShort(
                      todayRecord.checkInAt,
                      todayRecord.checkOutAt,
                    ) ?? "-"}
                  </p>
                </div>

                <div className="bg-primary-foreground/12 grid grid-cols-3 gap-2 rounded-xl px-3.5 py-3.5 sm:gap-3 sm:px-5 sm:py-4">
                  <div>
                    <p className="text-primary-foreground/75 text-xs">Masuk</p>
                    <p className="mt-1.5 text-[15px] leading-snug font-bold whitespace-nowrap tabular-nums sm:text-lg">
                      {formatTimeDot(todayRecord.checkInAt)}
                    </p>
                  </div>
                  <div>
                    <p className="text-primary-foreground/75 text-xs">Pulang</p>
                    <p className="mt-1.5 text-[15px] leading-snug font-bold whitespace-nowrap tabular-nums sm:text-lg">
                      {formatTimeDot(todayRecord.checkOutAt)}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-primary-foreground/75 text-xs">Lokasi</p>
                    <p className="mt-1.5 truncate text-[15px] leading-snug font-bold sm:text-lg">
                      {todayRecord.workLocation
                        ? WORK_LOCATION_LABELS[todayRecord.workLocation]
                        : "-"}
                    </p>
                    {todayProject ? (
                      <p className="text-primary-foreground/80 truncate text-[11px]">
                        {todayProject.code}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    disabled
                    className="inline-flex h-[52px] w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-[var(--muted)] px-3 text-[13px] leading-tight font-semibold text-[var(--muted-foreground)] sm:gap-2.5 sm:px-4 sm:text-[15px]"
                  >
                    <CheckIcon className="h-[18px] w-[18px] shrink-0" />
                    <span>Check-in dan Check-out sudah tercatat</span>
                  </button>
                  <p className="text-primary-foreground/80 text-xs">
                    Contoh tampilan. Presensi belum tersimpan. Hubungi Admin HR
                    bila ada kekeliruan.
                  </p>
                </div>
              </>
            ) : null}

            {todayState === "leave" && todayRecord ? (
              <div className="space-y-2 py-4">
                <p className="text-2xl font-bold">Izin disetujui hari ini</p>
                <p className="text-primary-foreground/85 text-sm">
                  {todayRecord.note ?? "Anda tidak perlu melakukan check-in."}
                </p>
              </div>
            ) : null}
          </div>
        </section>

        <div className="space-y-5">
          <section
            aria-label="Minggu ini"
            className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[var(--foreground)]">
                Minggu ini
              </h2>
              <p className="text-xs text-[var(--muted-foreground)]">
                4 sampai 8 Jan
              </p>
            </div>

            <div className="mt-4 grid grid-cols-5 gap-1.5 text-center">
              {DEMO_WEEK_DAYS.map((day) => {
                const isToday = day.date === todayDate;
                const isFuture = day.date > todayDate;
                const record = isFuture
                  ? undefined
                  : myRecords.find((item) => item.workDate === day.date);
                const isLeave = record?.status === "leave";
                const missingOut = record
                  ? isMissingCheckout(record, todayDate)
                  : false;
                const isPresent =
                  record && !isLeave && Boolean(record.checkInAt);

                return (
                  <div
                    key={day.date}
                    className={`flex flex-col items-center rounded-xl px-1 py-3 ${
                      isToday ? "bg-[var(--accent)]" : ""
                    }`}
                  >
                    <span
                      className={`text-xs font-semibold ${
                        isToday
                          ? "text-[var(--primary)]"
                          : "text-[var(--muted-foreground)]"
                      }`}
                    >
                      {day.dayLabel}
                    </span>

                    <div className="mt-3 flex h-12 items-center justify-center">
                      {isPresent ? (
                        <span
                          aria-hidden="true"
                          className="h-11 w-[18px] skew-x-[16deg] bg-[var(--primary)]"
                        />
                      ) : isLeave ? (
                        <span
                          aria-hidden="true"
                          className="h-11 w-[18px] skew-x-[16deg] border-[1.5px] border-[var(--secondary)] bg-[var(--secondary-subtle)]"
                        />
                      ) : isToday ? (
                        <span aria-hidden="true" className="h-11 w-[18px]" />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="h-11 w-[18px] skew-x-[16deg] bg-[var(--muted)]"
                        />
                      )}
                    </div>

                    <div className="mt-1.5 flex h-4 items-center justify-center">
                      {missingOut ? (
                        <AlertCircleIcon className="h-3.5 w-3.5 text-[var(--warning-subtle-foreground)]" />
                      ) : isPresent ? (
                        <CheckIcon className="h-3.5 w-3.5 text-[var(--primary)]" />
                      ) : isLeave ? (
                        <CalendarIcon className="h-3.5 w-3.5 text-[var(--secondary)]" />
                      ) : null}
                    </div>

                    <span className="mt-1 text-sm font-bold text-[var(--foreground)] tabular-nums">
                      {day.dayNumber}
                    </span>
                    <span
                      className={`mt-0.5 text-[11px] font-medium ${
                        isToday && !record
                          ? "text-[var(--primary)]"
                          : missingOut
                            ? "text-[var(--warning-subtle-foreground)]"
                            : "text-[var(--muted-foreground)]"
                      }`}
                    >
                      {missingOut
                        ? "Belum pulang"
                        : isPresent
                          ? "Hadir"
                          : isLeave
                            ? "Izin"
                            : isToday
                              ? "Hari ini"
                              : isFuture
                                ? ""
                                : "-"}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[var(--muted-foreground)]">
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full bg-[var(--primary)]"
                />
                <span>Hadir</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full border-[1.5px] border-[var(--secondary)]"
                />
                <span>Izin</span>
              </span>
            </div>
          </section>

          <section
            aria-label="Riwayat terakhir"
            className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[var(--foreground)]">
                Riwayat terakhir
              </h2>
              <button
                type="button"
                disabled
                title="Halaman Riwayat Kehadiran akan tersedia di menu terpisah"
                className="inline-flex cursor-not-allowed items-center gap-0.5 text-xs font-semibold text-[var(--primary)] opacity-75"
              >
                <span>Semua riwayat</span>
                <ChevronRightIcon className="h-4 w-4 shrink-0" />
              </button>
            </div>

            {recentRecords.length === 0 ? (
              <p className="mt-4 text-sm text-[var(--muted-foreground)]">
                Belum ada catatan presensi untuk{" "}
                {activeEmployee?.fullName ?? activeEmployeeCode}.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[var(--border)]">
                {recentRecords.map((record) => (
                  <li
                    key={record.id}
                    className="flex items-center justify-between gap-2.5 py-3 first:pt-2 last:pb-1 sm:gap-3"
                  >
                    <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                      <span className="w-[78px] shrink-0 text-xs font-semibold whitespace-nowrap text-[var(--foreground)] sm:w-[96px]">
                        {formatWorkDateShort(record.workDate)}
                      </span>
                      <div className="min-w-0">
                        {renderRecordSummary(record)}
                      </div>
                    </div>
                    <AttendanceStatusBadge
                      record={record}
                      todayDate={todayDate}
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
