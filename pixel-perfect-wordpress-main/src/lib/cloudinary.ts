/**
 * Cloudinary Utility
 * This utility handles image URL generation for Cloudinary,
 * providing optimization features like automatic format and quality selection.
 */

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || "dxvcefhgg"; // User's cloud name

const BASE_URL = `https://res.cloudinary.com/${CLOUD_NAME}/image/upload`;

export type ImageTransformations = {
  width?: number;
  height?: number;
  crop?: "fill" | "scale" | "fit" | "thumb";
  quality?: "auto" | number;
  format?: "auto" | "webp" | "avif" | "jpg" | "png";
};

/**
 * Generates a Cloudinary URL for a given public ID and optional transformations
 */
export const getCloudinaryUrl = (
  publicId: string,
  transformations: ImageTransformations = {}
): string => {
  if (publicId.startsWith("http")) return publicId;

  const {
    width,
    height,
    crop = "fill",
    quality = "auto",
    format = "auto",
  } = transformations;

  const parts = [];

  // Add optimization defaults
  parts.push(`f_${format}`);
  parts.push(`q_${quality}`);

  if (width) parts.push(`w_${width}`);
  if (height) parts.push(`h_${height}`);
  if (width || height) parts.push(`c_${crop}`);

  const transformationString = parts.length > 0 ? parts.join(",") + "/" : "";
  
  // Clean up the publicId - remove folder if it's already there or handle as needed
  // We assume publicId is something like "mmbs/logo"
  return `${BASE_URL}/${transformationString}${publicId}`;
};

/**
 * Predefined image mappings to Cloudinary public IDs
 * This makes it easy to manage image assets centrally
 */
export const IMAGES = {
  LOGO: "mmbs/logo",
  HERO_BG: "mmbs/hero-bg",
  CTA_BG: "mmbs/cta-bg",
  ABOUT_MAIN: "mmbs/about-image",
  ABOUT_MMBS: "mmbs/aboutmmbs-image",
  STYLISH_OFFICE: "mmbs/stylish-businessman-office",
  EVENTS: {
    EVENT_1: "mmbs/event-1",
    EVENT_2: "mmbs/event-2",
  },
  TEAM: {
    ADEMOLA: "mmbs/Ademola_adeniyi",
    ADEDOYIN: "mmbs/Dr_A_Adedoyin_Talabi",
    KEHINDE_SOGUNLE: "mmbs/Hon_Dr_Kehinde_Sogunle_FCA",
    KEHINDE_ADEBAYO: "mmbs/Kehinde_adebayo",
    CHRIS: "mmbs/Mr_Chris_Adeniyi",
    ADEFISAYO: "mmbs/Rev_Adefisayo_Awogbade",
  }
};
