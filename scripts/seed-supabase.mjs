import { createClient } from "@supabase/supabase-js";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const url = process.env.VITE_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error("Set VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env");
  process.exit(1);
}

const supabase = createClient(url, serviceKey);
const BUCKET = "site-images";

async function main() {
  // 1. Ensure public bucket exists
  await supabase.storage.createBucket(BUCKET, { public: true }).catch(() => {});

  // 2. Upload all images in src/assets/images
  const imgDir = join(process.cwd(), "src", "assets", "images");
  const files = readdirSync(imgDir).filter((f) => /\.(jpg|jpeg|png|webp)$/i.test(f));
  const uploadedUrls = {};

  for (const file of files) {
    const buf = readFileSync(join(imgDir, file));
    const safeName = file.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
    await supabase.storage.from(BUCKET).upload(safeName, buf, { upsert: true });
    const { data } = supabase.storage.from(BUCKET).getPublicUrl(safeName);
    uploadedUrls[file] = data.publicUrl;
    console.log(`Uploaded: ${safeName} -> ${data.publicUrl}`);
  }

  console.log("Done! Uploaded", Object.keys(uploadedUrls).length, "images.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
