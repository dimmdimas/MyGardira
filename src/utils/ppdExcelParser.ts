import * as XLSX from "xlsx";

export interface ParsedPpdRow {
  nik: string;
  tgl_ppd: string;
  mcy: number;
  car: number;
}

export interface ParsePpdResult {
  rows: ParsedPpdRow[];
  format: "raw_region_report" | "template";
  rawRowCount: number;
  skippedCount: number;
  detectedYearMonth: string | null;
  mismatchMonths: string[];
}

export type PpdBufferInput = ArrayBuffer | ArrayBufferView | string;

function normalizeHeader(value: unknown): string {
  return String(value ?? "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function extractNik(value: unknown): string | null {
  const match = /^\s*(\d{5,16})/.exec(String(value ?? ""));
  return match ? match[1] : null;
}

function formatDateToIso(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const y = value.getFullYear();
    const m = String(value.getMonth() + 1).padStart(2, "0");
    const d = String(value.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    const parsed = XLSX.SSF.parse_date_code(value);
    if (parsed && parsed.y && parsed.m && parsed.d) {
      return `${parsed.y}-${String(parsed.m).padStart(2, "0")}-${String(parsed.d).padStart(2, "0")}`;
    }
  }

  const raw = String(value).trim();

  const isoMatch = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/.exec(raw);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2].padStart(2, "0")}-${isoMatch[3].padStart(2, "0")}`;
  }

  const dmyMatch = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/.exec(raw);
  if (dmyMatch) {
    return `${dmyMatch[3]}-${dmyMatch[2].padStart(2, "0")}-${dmyMatch[1].padStart(2, "0")}`;
  }

  const dateObj = new Date(raw);
  if (!Number.isNaN(dateObj.getTime())) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, "0");
    const d = String(dateObj.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  return null;
}

function classifyObject(value: unknown): { mcy: number; car: number } {
  const text = String(value ?? "").toUpperCase().trim();
  if (!text) return { mcy: 0, car: 0 };

  if (text.includes("MOTOR") || text.includes("MCY") || text.includes("R2")) {
    return { mcy: 1, car: 0 };
  }
  if (text.includes("MOBIL") || text.includes("CAR") || text.includes("R4")) {
    return { mcy: 0, car: 1 };
  }
  return { mcy: 0, car: 0 };
}

function findHeaderRowIndex(matrix: unknown[][]): number {
  const limit = Math.min(matrix.length, 25);
  for (let r = 0; r < limit; r++) {
    const row = matrix[r] ?? [];
    const cells = row.map(normalizeHeader);
    const hasTglPpd = cells.some((c) => c === "tgl ppd" || c === "tanggal ppd");
    const hasObjectOrInisiator =
      cells.some((c) => c === "object" || c === "jenis produk") &&
      cells.some((c) => c === "inisiator" || c === "nik");

    if (hasTglPpd && hasObjectOrInisiator) return r;
  }
  return -1;
}

function aggregateRows(items: ParsedPpdRow[]): ParsedPpdRow[] {
  const map = new Map<string, ParsedPpdRow>();
  for (const item of items) {
    const key = `${item.nik}__${item.tgl_ppd}`;
    const existing = map.get(key);
    if (existing) {
      existing.mcy += item.mcy;
      existing.car += item.car;
    } else {
      map.set(key, { ...item });
    }
  }
  return Array.from(map.values());
}

function analyzeMonths(rows: ParsedPpdRow[]): {
  detectedYearMonth: string | null;
  mismatchMonths: string[];
} {
  if (!rows.length) {
    return { detectedYearMonth: null, mismatchMonths: [] };
  }

  const counts = new Map<string, number>();
  for (const row of rows) {
    const ym = row.tgl_ppd.slice(0, 7);
    if (/^\d{4}-\d{2}$/.test(ym)) {
      counts.set(ym, (counts.get(ym) ?? 0) + 1);
    }
  }

  if (!counts.size) {
    return { detectedYearMonth: null, mismatchMonths: [] };
  }

  let detectedYearMonth: string | null = null;
  let maxCount = -1;
  for (const [ym, count] of counts.entries()) {
    if (count > maxCount || (count === maxCount && detectedYearMonth && ym > detectedYearMonth)) {
      maxCount = count;
      detectedYearMonth = ym;
    }
  }

  const mismatchMonths = Array.from(counts.keys())
    .filter((ym) => ym !== detectedYearMonth)
    .sort();

  return { detectedYearMonth, mismatchMonths };
}

function readWorkbook(input: PpdBufferInput): XLSX.WorkBook {
  if (typeof input === "string") {
    const cleaned = input.includes(",") ? input.split(",")[1] : input;
    return XLSX.read(cleaned, { type: "base64" });
  }

  const bytes =
    input instanceof ArrayBuffer
      ? new Uint8Array(input)
      : new Uint8Array(input.buffer, input.byteOffset, input.byteLength);

  if (bytes.byteLength === 0) {
    throw new Error("File kosong atau gagal dibaca.");
  }

  return XLSX.read(bytes, { type: "array" });
}

export function parsePpdWorkbookBuffer(buffer: PpdBufferInput): ParsePpdResult {
  let workbook: XLSX.WorkBook;
  try {
    workbook = readWorkbook(buffer);
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    throw new Error(`Gagal membaca workbook (${detail}).`);
  }

  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error("File tidak memiliki sheet yang dapat dibaca.");
  }

  const sheet = workbook.Sheets[firstSheetName];
  if (!sheet) {
    throw new Error("Sheet pertama tidak dapat diakses.");
  }

  const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    defval: "",
    blankrows: false,
  });

  if (!matrix.length) {
    throw new Error("Sheet kosong.");
  }

  const headerRowIdx = findHeaderRowIndex(matrix);

  if (headerRowIdx >= 0) {
    const headers = (matrix[headerRowIdx] ?? []).map(normalizeHeader);

    const tglIdx = headers.findIndex((h) => h === "tgl ppd" || h === "tanggal ppd");
    const objIdx = headers.findIndex((h) => h === "object" || h === "jenis produk");
    const nikIdx = headers.findIndex((h) => h === "inisiator" || h === "nik");

    const colTgl = tglIdx >= 0 ? tglIdx : 7;
    const colObj = objIdx >= 0 ? objIdx : 44;
    const colNik = nikIdx >= 0 ? nikIdx : 45;

    const extracted: ParsedPpdRow[] = [];
    let skippedCount = 0;
    let rawRowCount = 0;

    for (let r = headerRowIdx + 1; r < matrix.length; r++) {
      const row = matrix[r] ?? [];
      const nik = extractNik(row[colNik]);
      const tglPpd = formatDateToIso(row[colTgl]);
      const { mcy, car } = classifyObject(row[colObj]);

      if (!nik && !tglPpd && mcy === 0 && car === 0) continue;
      rawRowCount++;

      if (!nik || !tglPpd || (mcy === 0 && car === 0)) {
        skippedCount++;
        continue;
      }

      extracted.push({ nik, tgl_ppd: tglPpd, mcy, car });
    }

    const rows = aggregateRows(extracted);
    if (!rows.length) {
      throw new Error("Tidak ada baris NIK, tanggal PPD, MCY, dan CAR yang valid.");
    }

    const { detectedYearMonth, mismatchMonths } = analyzeMonths(rows);

    return {
      rows,
      format: "raw_region_report",
      rawRowCount,
      skippedCount,
      detectedYearMonth,
      mismatchMonths,
    };
  }

  const headers = (matrix[0] ?? []).map(normalizeHeader);
  const nikIdx = headers.findIndex((h) => h === "nik");
  const tglIdx = headers.findIndex(
    (h) => h === "tgl_ppd" || h === "tanggal ppd" || h === "tgl ppd"
  );
  const mcyIdx = headers.findIndex((h) => h === "mcy");
  const carIdx = headers.findIndex((h) => h === "car");

  if (nikIdx < 0 || tglIdx < 0 || mcyIdx < 0 || carIdx < 0) {
    throw new Error(
      "Pastikan file memiliki kolom NIK, tanggal PPD, MCY, dan CAR yang valid."
    );
  }

  const extracted: ParsedPpdRow[] = [];
  let skippedCount = 0;
  let rawRowCount = 0;

  for (let r = 1; r < matrix.length; r++) {
    const row = matrix[r] ?? [];
    const nik = extractNik(row[nikIdx]);
    const tglPpd = formatDateToIso(row[tglIdx]);
    const mcy = Number(String(row[mcyIdx] ?? 0).replace(/[^0-9.-]/g, "")) || 0;
    const car = Number(String(row[carIdx] ?? 0).replace(/[^0-9.-]/g, "")) || 0;

    if (!nik && !tglPpd) continue;
    rawRowCount++;

    if (!nik || !tglPpd) {
      skippedCount++;
      continue;
    }

    extracted.push({ nik, tgl_ppd: tglPpd, mcy, car });
  }

  const rows = aggregateRows(extracted);
  if (!rows.length) {
    throw new Error("Tidak ada baris data yang valid pada template.");
  }

  const { detectedYearMonth, mismatchMonths } = analyzeMonths(rows);

  return {
    rows,
    format: "template",
    rawRowCount,
    skippedCount,
    detectedYearMonth,
    mismatchMonths,
  };
}

export const parsePpdExcelBuffer = parsePpdWorkbookBuffer;