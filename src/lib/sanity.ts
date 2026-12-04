import { createClient } from "@sanity/client";
import type { PortableTextBlock, PortableTextValue, SanityImage } from "./content-types";

const defaultProjectId = "nuwdwps7";
const defaultDataset = "production";

const projectId = import.meta.env.SANITY_PROJECT_ID || defaultProjectId;
const dataset = import.meta.env.SANITY_DATASET || defaultDataset;

export const hasSanityConfig = Boolean(projectId && dataset);

export const sanityClient = hasSanityConfig
  ? createClient({
      projectId,
      dataset,
      apiVersion: "2026-06-23",
      useCdn: false,
    })
  : null;

export async function fetchSanity<T>(query: string, params: Record<string, unknown> = {}, fallbackValue: T): Promise<T>;
export async function fetchSanity<T>(query: string, params?: Record<string, unknown>): Promise<T | null>;
export async function fetchSanity<T>(
  query: string,
  params: Record<string, unknown> = {},
  fallbackValue?: T
): Promise<T | null> {
  if (!sanityClient) {
    if (import.meta.env.PROD) {
      throw new Error("Sanity is not configured; refusing to build CMS pages without content.");
    }
    return fallbackValue ?? null;
  }

  try {
    return await sanityClient.fetch<T>(query, params);
  } catch (error) {
    if (import.meta.env.PROD) {
      throw new Error("Sanity fetch failed; refusing to publish incomplete CMS pages.", { cause: error });
    }
    console.warn("Sanity fetch failed.", error);
    return fallbackValue ?? null;
  }
}

/** Fail the build when content that must appear on the published site is unavailable. */
export async function fetchRequiredSanity<T>(query: string, label: string): Promise<T[]> {
  if (!sanityClient) {
    throw new Error(`Sanity is not configured; cannot load ${label}.`);
  }

  let records: T[];
  try {
    records = await sanityClient.fetch<T[]>(query);
  } catch (error) {
    throw new Error(`Could not load ${label} from Sanity.`, { cause: error });
  }

  if (!Array.isArray(records) || records.length === 0) {
    throw new Error(`Sanity returned no ${label}; refusing to publish an empty page.`);
  }

  return records;
}

type ImageUrlOptions = {
  width?: number;
  height?: number;
  fit?: "crop" | "max";
};

export function imageUrl(source?: SanityImage, options: ImageUrlOptions = {}): string {
  if (!source) {
    return "";
  }

  const rawUrl = typeof source === "string" ? source : source.asset?.url ?? "";

  if (!rawUrl || !rawUrl.includes("cdn.sanity.io")) {
    return rawUrl;
  }

  const url = new URL(rawUrl);
  if (url.pathname.toLowerCase().endsWith(".svg")) {
    return rawUrl;
  }
  url.searchParams.set("auto", "format");
  url.searchParams.set("fit", options.fit ?? "max");

  if (options.width) {
    url.searchParams.set("w", String(options.width));
  }

  if (options.height) {
    url.searchParams.set("h", String(options.height));
  }

  return url.toString();
}

export function imageUrlOrFallback(
  source?: SanityImage,
  fallback = "/assets/images/placeholder.png",
  options: ImageUrlOptions = {}
): string {
  return imageUrl(source, options) || fallback;
}

export function formatDate(dateValue: string): string {
  return new Intl.DateTimeFormat("hr-HR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(dateValue));
}

export function portableTextToPlainText(value?: PortableTextValue): string {
  if (typeof value === "string") {
    return value;
  }

  if (!Array.isArray(value)) {
    return "";
  }

  return value
    .map((block) => block.children?.map((child) => child.text ?? "").join("") ?? "")
    .filter(Boolean)
    .join(" ");
}

export function truncateText(value = "", maxLength = 155): string {
  const normalized = value.replace(/\s+/g, " ").trim();

  if (normalized.length <= maxLength) {
    return normalized;
  }

  return `${normalized.slice(0, maxLength - 1).trimEnd()}…`;
}

const escapeHtml = (value = "") =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

export function portableTextToHtml(value?: PortableTextValue): string {
  if (typeof value === "string") {
    return value
      .split(/\r?\n+/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean)
      .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
      .join("");
  }

  if (!Array.isArray(value)) {
    return "";
  }

  return value
    .map((block) => block.children?.map((child) => child.text ?? "").join("") ?? "")
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
    .join("");
}
