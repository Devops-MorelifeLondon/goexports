import fs from "fs";
import path from "path";

export interface SpiceCatalogSEO {
  meta_title: string;
  meta_description: string;
  h1: string;
}

export interface SpiceCatalogSpecifications {
  botanical_name: string;
  common_trade_names: string;
  form: string;
  plant_part: string;
  origin_region: string;
  hs_code_6digit: string;
  hs_code_disclaimer: string;
  packaging_options: string[];
  typical_shelf_life: string;
}

export interface SpiceCatalogQualityParam {
  parameter: string;
  description: string;
}

export interface SpiceCatalogFAQ {
  question: string;
  answer: string;
}

export interface SpiceCatalogCTA {
  headline: string;
  body: string;
  button_text: string;
}

export interface SpiceCatalogItem {
  slug: string;
  title: string;
  seo: SpiceCatalogSEO;
  executive_summary: string;
  b2b_use_cases: string[];
  specifications: SpiceCatalogSpecifications;
  quality_parameters: SpiceCatalogQualityParam[];
  export_documentation: string[];
  certifications_note: string;
  faqs: SpiceCatalogFAQ[];
  cta: SpiceCatalogCTA;
}

interface RawSpiceOutputRow {
  output?: {
    seo?: Partial<SpiceCatalogSEO>;
    executive_summary?: string;
    b2b_use_cases?: string[];
    specifications?: Partial<SpiceCatalogSpecifications>;
    quality_parameters?: SpiceCatalogQualityParam[];
    export_documentation?: string[];
    certifications_note?: string;
    faqs?: SpiceCatalogFAQ[];
    cta?: Partial<SpiceCatalogCTA>;
  };
}

function slugifyTitle(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/**
 * Neutralize first-person supplier/inventory claims so content accurately reflects
 * GoExports as a B2B platform connecting buyers with independent exporters whose
 * actual materials, grades, and origins may vary.
 */
function sanitizePlatformText(text: string): string {
  if (!text) return "";
  return text
    .replace(/\bOur team coordinates\b/gi, "Connected exporters typically coordinate")
    .replace(/\bOur team\b/gi, "Exporters on the platform")
    .replace(/\bWe supply\b/gi, "Exporters may supply")
    .replace(/\bwe supply\b/gi, "exporters may supply")
    .replace(/\bWe offer\b/gi, "Exporters may offer")
    .replace(/\bwe offer\b/gi, "exporters may offer");
}

let cachedCatalog: SpiceCatalogItem[] | null = null;
let cachedSlugMap: Map<string, SpiceCatalogItem> | null = null;

export function getAllSpiceCatalogItems(): SpiceCatalogItem[] {
  if (cachedCatalog) return cachedCatalog;

  try {
    const filePath = path.join(process.cwd(), "lib", "Spices - Output.json");
    const rawContent = fs.readFileSync(filePath, "utf8");
    const parsed = JSON.parse(rawContent) as RawSpiceOutputRow[];

    const items: SpiceCatalogItem[] = [];
    const seenSlugs = new Set<string>();

    for (const row of parsed) {
      const out = row?.output;
      if (!out || !out.seo || (!out.seo.h1 && !out.seo.meta_title)) continue;

      const h1 = (out.seo.h1 || out.seo.meta_title || "").trim();
      const rawTitle = h1.split("–")[0].split("-")[0].trim() || h1;
      let slug = slugifyTitle(h1.split("–")[0] || out.seo.meta_title || h1);

      if (!slug) continue;
      if (seenSlugs.has(slug)) {
        let counter = 2;
        while (seenSlugs.has(`${slug}-${counter}`)) {
          counter += 1;
        }
        slug = `${slug}-${counter}`;
      }
      seenSlugs.add(slug);

      const specs = out.specifications || {};

      items.push({
        slug,
        title: rawTitle,
        seo: {
          meta_title: (out.seo.meta_title || h1).trim(),
          meta_description: sanitizePlatformText((out.seo.meta_description || "").trim()),
          h1,
        },
        executive_summary: sanitizePlatformText((out.executive_summary || "").trim()),
        b2b_use_cases: Array.isArray(out.b2b_use_cases) ? out.b2b_use_cases : [],
        specifications: {
          botanical_name: specs.botanical_name || "",
          common_trade_names: specs.common_trade_names || "",
          form: specs.form || "Various",
          plant_part: specs.plant_part || "",
          origin_region: specs.origin_region || "Various origins",
          hs_code_6digit: specs.hs_code_6digit || "",
          hs_code_disclaimer: specs.hs_code_disclaimer || "",
          packaging_options: Array.isArray(specs.packaging_options) ? specs.packaging_options : [],
          typical_shelf_life: specs.typical_shelf_life || "",
        },
        quality_parameters: Array.isArray(out.quality_parameters)
          ? out.quality_parameters.map((qp) => ({
              parameter: qp.parameter,
              description: sanitizePlatformText(qp.description),
            }))
          : [],
        export_documentation: Array.isArray(out.export_documentation)
          ? out.export_documentation
          : [],
        certifications_note: sanitizePlatformText((out.certifications_note || "").trim()),
        faqs: Array.isArray(out.faqs)
          ? out.faqs.map((faq) => ({
              question: faq.question,
              answer: sanitizePlatformText(faq.answer),
            }))
          : [],
        cta: {
          headline: out.cta?.headline || `Connect with Exporters for ${rawTitle}`,
          body: sanitizePlatformText(
            out.cta?.body ||
              `Use GoExports to connect directly with independent exporters and request current specifications, pricing indications, and documentation.`
          ),
          button_text: out.cta?.button_text || "Connect with Exporters",
        },
      });
    }

    cachedCatalog = items;
    cachedSlugMap = new Map(items.map((item) => [item.slug, item]));
    return cachedCatalog;
  } catch (error) {
    console.error("Failed to load Spices - Output.json:", error);
    return [];
  }
}

export function getSpiceCatalogBySlug(slug: string): SpiceCatalogItem | null {
  if (!slug) return null;
  if (!cachedSlugMap) {
    getAllSpiceCatalogItems();
  }
  return cachedSlugMap?.get(slug.toLowerCase()) || null;
}

export function getAllSpiceCatalogSlugs(): string[] {
  return getAllSpiceCatalogItems().map((item) => item.slug);
}
