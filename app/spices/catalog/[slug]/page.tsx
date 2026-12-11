import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  FileText,
  Globe,
  HelpCircle,
  Info,
  Layers,
  Package,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  getAllSpiceCatalogItems,
  getAllSpiceCatalogSlugs,
  getSpiceCatalogBySlug,
} from "@/lib/spices-catalog";
import SpiceLeadGenForm from "@/components/SpiceLeadGenForm";

interface PageProps {
  params: Promise<{ slug: string }>;
}

const BASE_URL = (process.env.NEXT_PUBLIC_BASE_URL || "https://www.goexports.co.uk").replace(/\/$/, "");

export async function generateStaticParams() {
  return getAllSpiceCatalogSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = getSpiceCatalogBySlug(slug);

  if (!item) {
    return {
      title: "Spice Trade Reference | GoExports",
      description:
        "Connect with independent spice exporters on GoExports and review indicative trade specifications.",
    };
  }

  const url = `${BASE_URL}/spices/catalog/${item.slug}`;

  return {
    title: item.seo.meta_title,
    description: item.seo.meta_description,
    keywords: [
      item.title,
      item.specifications.botanical_name,
      item.specifications.common_trade_names,
      `${item.title} exporters`,
      `bulk ${item.title}`,
      item.specifications.hs_code_6digit ? `HS ${item.specifications.hs_code_6digit}` : "",
      "B2B spice sourcing",
      "GoExports",
    ].filter(Boolean),
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: item.seo.meta_title,
      description: item.seo.meta_description,
      url,
      siteName: "GoExports - B2B Global Trade Platform",
      type: "website",
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: item.seo.meta_title,
      description: item.seo.meta_description,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function SpiceCatalogDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const item = getSpiceCatalogBySlug(slug);

  if (!item) {
    notFound();
  }

  const allItems = getAllSpiceCatalogItems();
  const currentIndex = allItems.findIndex((x) => x.slug === item.slug);
  const relatedItems = [
    ...allItems.slice(Math.max(0, currentIndex - 3), currentIndex),
    ...allItems.slice(currentIndex + 1, currentIndex + 4),
  ].slice(0, 6);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: item.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  const specRows = [
    { label: "Botanical Name", value: item.specifications.botanical_name },
    { label: "Common Trade Names", value: item.specifications.common_trade_names },
    { label: "Product Form", value: item.specifications.form },
    { label: "Plant Part", value: item.specifications.plant_part },
    { label: "Common Origin Regions", value: item.specifications.origin_region },
    { label: "6-Digit HS Code (Reference)", value: item.specifications.hs_code_6digit },
    { label: "Typical Shelf Life", value: item.specifications.typical_shelf_life },
  ].filter((row) => row.value);

  return (
    <div className="min-h-screen bg-[var(--canvas)] font-sans text-[var(--ink)] antialiased">
      {item.faqs.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      {/* Top Platform Bar */}
      <div className="border-b border-[#EAE5D9] bg-[#FAF5E8] py-2.5 px-4 text-xs tracking-wide text-[#5A5A5A]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[#1A1A1A]">GoExports B2B Trade Reference</span>
            <span className="text-[#B0A898]">•</span>
            <span className="text-[#6A6A6A]">
              Indicative Commodity Profile — Connect Directly with Independent Exporters
            </span>
          </div>
          <Link
            href="/exporters"
            className="font-semibold text-[#8B6008] hover:underline no-underline"
          >
            Browse Exporter Directory &rarr;
          </Link>
        </div>
      </div>

      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="border-b border-[#EAE5D9] bg-white/70 py-3 backdrop-blur-sm"
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 text-xs text-[#767676] sm:px-6 lg:px-8">
          <Link href="/" className="transition hover:text-[#0A0A0A] no-underline">
            Home
          </Link>
          <span className="text-[#C5BFA9]">/</span>
          <Link href="/spices" className="transition hover:text-[#0A0A0A] no-underline">
            Spices
          </Link>
          <span className="text-[#C5BFA9]">/</span>
          <span className="font-semibold text-[#0A0A0A]">{item.title}</span>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-10">
        {/* Hero & Connect Card */}
        <section className="rounded-2xl border border-[#E5E0D0] bg-white p-6 sm:p-10 shadow-sm">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
                  <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                  B2B Spice Trade Reference
                </span>
                {item.specifications.hs_code_6digit && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#E5E0D0] bg-[#FAF5E8] px-3 py-1 text-xs font-mono font-medium text-[#1A1A1A]">
                    <span className="text-[#767676]">HS Code:</span>
                    {item.specifications.hs_code_6digit}
                  </span>
                )}
                {item.specifications.form && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#E5E0D0] bg-slate-50 px-3 py-1 text-xs font-medium text-[#3A3A3A]">
                    Form: {item.specifications.form}
                  </span>
                )}
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight text-[#0A0A0A] sm:text-4xl leading-tight">
                {item.seo.h1}
              </h1>

              {item.specifications.botanical_name && (
                <p className="text-sm font-semibold text-[#8B6008]">
                  Botanical Name: <span className="italic">{item.specifications.botanical_name}</span>
                  {item.specifications.origin_region
                    ? ` • Typical Origins: ${item.specifications.origin_region}`
                    : ""}
                </p>
              )}

              <p className="text-sm sm:text-base leading-relaxed text-[#3A3A3A]">
                {item.executive_summary}
              </p>

              {/* Non-misleading Platform & Material Variability Notice */}
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950">
                <div className="flex items-start gap-2.5">
                  <Info className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-amber-950 m-0">
                      Important Platform &amp; Sourcing Notice
                    </p>
                    <p className="mt-1 text-amber-900/90 m-0">
                      GoExports is a B2B platform that connects buyers with independent exporters. We
                      do not directly manufacture, hold inventory, or guarantee specific end-product
                      grades, origins, or import eligibility. Because exported materials vary by
                      exporter, harvest season, and processing facility, please confirm exact
                      specifications, Certificates of Analysis (COA), pricing, and destination
                      customs/import compliance directly with connected exporters.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Connect with Exporters Form */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#E5E0D0] bg-[#FAF5E8]/60 p-5 sm:p-6">
                <div className="mb-4">
                  <h2 className="text-lg font-bold text-[#0A0A0A]">
                    Connect with Exporters
                  </h2>
                  <p className="mt-1 text-xs text-[#5A5A5A]">
                    Submit your sourcing requirements to connect with independent exporters on
                    GoExports and request current availability, specs, and quotes.
                  </p>
                </div>
                <SpiceLeadGenForm
                  spiceCategory={item.title}
                  hsCode={item.specifications.hs_code_6digit}
                  availableForms={
                    item.specifications.form ? [{ form: item.specifications.form }] : []
                  }
                  buttonText={item.cta.button_text || "Connect with Exporters"}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Indicative Trade Specifications & B2B Use Cases */}
        <section className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-2xl border border-[#E5E0D0] bg-white p-6 sm:p-8 shadow-sm space-y-5">
            <div className="flex items-center justify-between gap-3 border-b border-[#EAE5D9] pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#8B6008]">
                  Indicative Reference Data
                </span>
                <h2 className="mt-0.5 text-xl font-bold text-[#0A0A0A]">
                  Trade Specifications (Vary by Exporter)
                </h2>
              </div>
              <Layers className="h-5 w-5 text-[#8B6008] shrink-0" />
            </div>

            <dl className="divide-y divide-[#EAE5D9]">
              {specRows.map((row) => (
                <div
                  key={row.label}
                  className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 text-sm"
                >
                  <dt className="font-semibold text-[#5A5A5A]">{row.label}</dt>
                  <dd className="sm:col-span-2 text-[#1A1A1A] m-0">{row.value}</dd>
                </div>
              ))}
            </dl>

            {item.specifications.packaging_options.length > 0 && (
              <div className="pt-2">
                <h3 className="text-sm font-bold text-[#1A1A1A] flex items-center gap-1.5">
                  <Package className="h-4 w-4 text-[#8B6008]" />
                  Common Packaging Options (Subject to Exporter)
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {item.specifications.packaging_options.map((pkg, idx) => (
                    <span
                      key={idx}
                      className="rounded-lg border border-[#E5E0D0] bg-[#FAF5E8] px-3 py-1.5 text-xs font-medium text-[#1A1A1A]"
                    >
                      {pkg}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {item.specifications.hs_code_disclaimer && (
              <div className="rounded-xl border border-[#EAE5D9] bg-slate-50 p-3.5 text-xs text-[#4A4A4A] flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="m-0 leading-relaxed">{item.specifications.hs_code_disclaimer}</p>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-6">
            {/* B2B Use Cases */}
            {item.b2b_use_cases.length > 0 && (
              <div className="rounded-2xl border border-[#E5E0D0] bg-white p-6 sm:p-7 shadow-sm space-y-4">
                <h2 className="text-lg font-bold text-[#0A0A0A] flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-[#8B6008]" />
                  Typical B2B Applications
                </h2>
                <ul className="space-y-2.5 m-0 p-0 list-none">
                  {item.b2b_use_cases.map((useCase, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-[#3A3A3A]"
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{useCase}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Export Documentation & Certifications */}
            <div className="rounded-2xl border border-[#E5E0D0] bg-white p-6 sm:p-7 shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-[#0A0A0A] flex items-center gap-2">
                <FileText className="h-5 w-5 text-[#8B6008]" />
                Common Export Documentation
              </h2>
              <p className="text-xs text-[#6A6A6A] m-0">
                Typical documents buyers request from exporters depending on destination country
                regulations:
              </p>
              {item.export_documentation.length > 0 && (
                <ul className="space-y-2 m-0 p-0 list-none">
                  {item.export_documentation.map((doc, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs sm:text-sm text-[#3A3A3A]"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#8B6008] shrink-0" />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
              )}
              {item.certifications_note && (
                <div className="rounded-xl border border-[#EAE5D9] bg-[#FAF5E8]/60 p-3.5 text-xs text-[#3A3A3A] flex items-start gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                  <p className="m-0 leading-relaxed">{item.certifications_note}</p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Quality Parameters */}
        {item.quality_parameters.length > 0 && (
          <section className="rounded-2xl border border-[#E5E0D0] bg-white p-6 sm:p-8 shadow-sm space-y-5">
            <div className="border-b border-[#EAE5D9] pb-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#8B6008]">
                Buyer Evaluation Checklist
              </span>
              <h2 className="mt-0.5 text-xl font-bold text-[#0A0A0A]">
                Key Quality Parameters to Confirm with Exporters
              </h2>
              <p className="mt-1 text-xs text-[#5A5A5A] m-0">
                Actual analytical values vary by harvest, grade, and supplier. Always request a
                lot-specific Certificate of Analysis (COA) from the exporter.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {item.quality_parameters.map((qp, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#EAE5D9] bg-[#FAF5E8]/40 p-4 space-y-1.5"
                >
                  <h3 className="text-sm font-bold text-[#0A0A0A]">{qp.parameter}</h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#4A4A4A] m-0">
                    {qp.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* FAQs */}
        {item.faqs.length > 0 && (
          <section className="rounded-2xl border border-[#E5E0D0] bg-white p-6 sm:p-8 shadow-sm space-y-5">
            <div className="border-b border-[#EAE5D9] pb-4 flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-[#8B6008]" />
              <h2 className="text-xl font-bold text-[#0A0A0A]">Frequently Asked Questions</h2>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {item.faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#EAE5D9] bg-[#FAF5E8]/30 p-4 space-y-2"
                >
                  <h3 className="text-sm font-bold text-[#0A0A0A]">{faq.question}</h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#4A4A4A] m-0">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Bottom Platform CTA */}
        <section className="rounded-2xl border border-[#1A2A2A] bg-[#0A1A1A] p-6 sm:p-10 text-white shadow-lg">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                <Globe className="h-3.5 w-3.5" />
                GoExports B2B Network
              </span>
              <h2 className="text-2xl font-bold text-white">{item.cta.headline}</h2>
              <p className="text-sm text-slate-300 leading-relaxed m-0">
                {item.cta.body} Availability, grades, origin, and final shipment terms are
                confirmed directly with independent exporters on the platform.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/exporters"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-300 no-underline"
              >
                <span>Explore Verified Exporters</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Related Spice Pages */}
        {relatedItems.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#0A0A0A]">Related Spice References</h2>
              <Link
                href="/spices"
                className="text-xs font-semibold text-[#8B6008] hover:underline no-underline"
              >
                View All Spice Categories &rarr;
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {relatedItems.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/spices/catalog/${rel.slug}`}
                  className="group rounded-xl border border-[#E5E0D0] bg-white p-4 transition hover:border-[#8B6008] hover:shadow-sm no-underline"
                >
                  <div className="flex items-center justify-between text-[11px] text-[#767676]">
                    <span className="font-mono text-[#8B6008]">
                      {rel.specifications.hs_code_6digit
                        ? `HS ${rel.specifications.hs_code_6digit}`
                        : "Spice Reference"}
                    </span>
                    <span>{rel.specifications.form}</span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-[#0A0A0A] group-hover:text-[#8B6008] transition">
                    {rel.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-[#5A5A5A] m-0">
                    {rel.seo.meta_description}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
