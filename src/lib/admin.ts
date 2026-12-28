export type MountainStatus = "draft" | "published" | "archived";

export const MOUNTAIN_STATUS_LABELS: Record<MountainStatus, string> = {
  draft: "Draf",
  published: "Terpublikasi",
  archived: "Diarsipkan",
};

export const MOUNTAIN_STATUS_LIST: MountainStatus[] = ["draft", "published", "archived"];

export const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function getMountainStatusLabel(status: string): string {
  return MOUNTAIN_STATUS_LABELS[status as MountainStatus] ?? status;
}

export function slugifyMountainName(value: string): string {
  return value
    .toLocaleLowerCase("id")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function parseOptionalInt(value: string, min: number, max: number): number | null | "invalid" {
  if (!value) return null;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < min || parsed > max) return "invalid";
  return parsed;
}

export function parseOptionalFloat(value: string, min: number, max: number): number | null | "invalid" {
  if (!value) return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) return "invalid";
  return parsed;
}

export function isValidOptionalHttpUrl(value: string): boolean {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}
