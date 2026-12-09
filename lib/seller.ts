import { ExportProfile, connectToDatabase } from "./mongodb";
import mongoose from "mongoose";

export interface SellerProduct {
  id: string;
  title: string;
  description?: string;
  category?: string;
  price?: string;
  moq?: string;
  imageUrl?: string;
  imageKey?: string;
  images?: string[];
  imageConsent?: boolean;
  imageConsentAt?: string;
  createdAt?: string;
}

export interface SellerProfile {
  id: string;
  slug: string;
  fullName: string;
  phone: string;
  whatsapp?: string;
  email: string;
  companyName: string;
  country: string;
  productCategory: string;
  website?: string;
  postCode: string;
  companyProfile: string;
  targetMarkets: string[];
  yearEstablished?: string;
  exportCapacity?: string;
  certifications: string[];
  logoUrl?: string;
  logoKey?: string;
  logoConsent?: boolean;
  logoConsentAt?: string;
  products?: SellerProduct[];
  createdAt?: string;
  status?: string;
  selectedPackage?: string;
}

export function slugifyCompanyName(name: string): string {
  return (name || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/**
 * Fetch seller profile strictly from MongoDB `export_profiles` collection via Mongoose.
 * Matches by slug, custom id (EXP-...), MongoDB _id, or company name.
 * By default, only approved or verified profiles are returned for public viewing.
 */
export async function getSellerProfile(identifier: string, allowPending: boolean = false): Promise<SellerProfile | null> {
  if (!identifier) return null;
  const cleanId = decodeURIComponent(identifier).trim().toLowerCase();

  try {
    await connectToDatabase();
    let doc: any = null;

    const activeFilter = {
      isDeleted: { $ne: true },
      status: { $nin: ["deleted", "removed", "inactive", "archived", "disabled"] },
    };

    // 1. Match by slug
    doc = await ExportProfile.findOne({ slug: cleanId, ...activeFilter }).lean();

    // 2. Match by custom ID (e.g. EXP-xxxx)
    if (!doc) {
      doc = await ExportProfile.findOne({ id: new RegExp(`^${cleanId}$`, "i"), ...activeFilter }).lean();
    }

    // 3. Match by 24-hex ObjectId
    if (!doc && mongoose.isValidObjectId(cleanId)) {
      doc = await ExportProfile.findOne({ _id: new mongoose.Types.ObjectId(cleanId), ...activeFilter }).lean();
    }

    // 4. Match by case-insensitive company name
    if (!doc) {
      const nameWithSpaces = cleanId.replace(/-/g, " ");
      doc = await ExportProfile.findOne({
        $and: [
          activeFilter,
          {
            $or: [
              { companyName: new RegExp(`^${nameWithSpaces}$`, "i") },
              { companyName: new RegExp(`^${cleanId}$`, "i") },
            ],
          },
        ],
      }).lean();
    }

    if (!doc) {
      return null;
    }

    // Check deleted or inactive status
    const status = (doc.status || "pending").toLowerCase();
    const isDeleted = doc.isDeleted === true || ["deleted", "removed", "inactive", "archived", "disabled"].includes(status);
    if (isDeleted) {
      return null;
    }

    // Only approved/verified seller profiles are publicly live unless explicitly allowed for the authenticated owner (pending status only)
    if (!allowPending && status !== "approved" && status !== "verified") {
      return null;
    }

    if (allowPending && status !== "approved" && status !== "verified" && status !== "pending") {
      return null;
    }

    return {
      id: doc.id || doc._id.toString(),
      slug: doc.slug || slugifyCompanyName(doc.companyName || "exporter"),
      fullName: doc.fullName || "",
      phone: doc.phone || "",
      whatsapp: doc.whatsapp || "",
      email: doc.email || "",
      companyName: doc.companyName || "",
      country: doc.country || "",
      productCategory: doc.productCategory || "",
      website: doc.website || "",
      postCode: doc.postCode || "",
      companyProfile: doc.companyProfile || "",
      targetMarkets: Array.isArray(doc.targetMarkets) ? doc.targetMarkets : [],
      yearEstablished: doc.yearEstablished || "",
      exportCapacity: doc.exportCapacity || "",
      certifications: Array.isArray(doc.certifications) ? doc.certifications : [],
      logoUrl: doc.logoUrl || "",
      logoKey: doc.logoKey || "",
      logoConsent: Boolean(doc.logoConsent),
      logoConsentAt: doc.logoConsentAt || "",
      products: Array.isArray(doc.products) ? doc.products : [],
      createdAt: doc.createdAt || "",
      status: doc.status || "pending",
      selectedPackage: doc.selectedPackage || doc.package || "Verified Growth Pro",
    };
  } catch {
    return null;
  }
}

/**
 * Locate a specific product belonging to a seller profile.
 */
export async function getSellerAndProduct(
  sellerIdentifier: string,
  productIdentifier: string,
  allowPending: boolean = false
): Promise<{ seller: SellerProfile; product: SellerProduct; otherProducts: SellerProduct[] } | null> {
  if (!sellerIdentifier || !productIdentifier) return null;

  const seller = await getSellerProfile(sellerIdentifier, allowPending);
  if (!seller || !Array.isArray(seller.products) || seller.products.length === 0) {
    return null;
  }

  const cleanProdId = decodeURIComponent(productIdentifier).trim().toLowerCase();
  const product = seller.products.find(
    (p) =>
      p.id.toLowerCase() === cleanProdId ||
      slugifyCompanyName(p.title) === cleanProdId
  );

  if (!product) {
    return null;
  }

  const otherProducts = seller.products.filter((p) => p.id !== product.id);

  return { seller, product, otherProducts };
}

/**
 * Locate a product across all seller profiles by its unique ID.
 */
export async function getProductById(
  productId: string,
  allowPending: boolean = false
): Promise<{ seller: SellerProfile; product: SellerProduct; otherProducts: SellerProduct[] } | null> {
  if (!productId) return null;
  const cleanId = decodeURIComponent(productId).trim();

  try {
    await connectToDatabase();
    const activeFilter = {
      isDeleted: { $ne: true },
      status: { $nin: ["deleted", "removed", "inactive", "archived", "disabled"] },
      "products.id": cleanId,
    };

    const doc: any = await ExportProfile.findOne(activeFilter).lean();
    if (!doc) return null;

    const seller = await getSellerProfile(doc.slug || doc.id, allowPending);
    if (!seller || !seller.products) return null;

    const product = seller.products.find((p) => p.id === cleanId);
    if (!product) return null;

    const otherProducts = seller.products.filter((p) => p.id !== product.id);
    return { seller, product, otherProducts };
  } catch {
    return null;
  }
}

/**
 * Fetch all approved & verified exporter profiles for the public directory.
 */
export async function getAllApprovedExporters(): Promise<SellerProfile[]> {
  try {
    await connectToDatabase();
    const activeFilter = {
      isDeleted: { $ne: true },
      status: { $in: ["approved", "verified"] },
    };

    const docs = await ExportProfile.find(activeFilter).sort({ createdAt: -1 }).lean();

    return docs.map((doc: any) => ({
      id: doc.id || doc._id.toString(),
      slug: doc.slug || slugifyCompanyName(doc.companyName || "exporter"),
      fullName: doc.fullName || "",
      phone: doc.phone || "",
      whatsapp: doc.whatsapp || "",
      email: doc.email || "",
      companyName: doc.companyName || "Verified Exporter",
      country: doc.country || "India",
      productCategory: doc.productCategory || "General Trade",
      website: doc.website || "",
      postCode: doc.postCode || "",
      companyProfile: doc.companyProfile || "",
      targetMarkets: Array.isArray(doc.targetMarkets) ? doc.targetMarkets : [],
      yearEstablished: doc.yearEstablished || "",
      exportCapacity: doc.exportCapacity || "",
      certifications: Array.isArray(doc.certifications) ? doc.certifications : [],
      logoUrl: doc.logoUrl || "",
      logoKey: doc.logoKey || "",
      products: Array.isArray(doc.products)
        ? doc.products.map((p: any) => ({
            id: p.id || "",
            title: p.title || "",
            description: p.description || "",
            category: p.category || "",
            price: p.price || "",
            moq: p.moq || "",
            imageUrl: p.imageUrl || "",
            imageKey: p.imageKey || "",
            images: Array.isArray(p.images) ? p.images : [],
            createdAt: p.createdAt || "",
          }))
        : [],
      createdAt: doc.createdAt
        ? doc.createdAt instanceof Date
          ? doc.createdAt.toISOString()
          : String(doc.createdAt)
        : "",
      status: doc.status || "approved",
      selectedPackage: doc.selectedPackage || doc.package || "Verified Growth Pro",
    }));
  } catch (error) {
    console.error("Error fetching all approved exporters:", error);
    return [];
  }
}

