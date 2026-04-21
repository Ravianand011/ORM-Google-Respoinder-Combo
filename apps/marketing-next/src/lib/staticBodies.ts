import fs from "node:fs";
import path from "node:path";

function extractBody(html: string) {
  const match = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  return match ? match[1] : html;
}

function removeStaticScriptTags(bodyHtml: string) {
  // The static HTML pages include `<script src="js/main.js"></script>`.
  // Interactivity will be initialized by React (MarketingInteractivity), so remove it to avoid duplicates.
  return bodyHtml.replace(/<script[^>]*src=["']js\/main\.js["'][^>]*>\s*<\/script>/gi, "");
}

function findStaticFile(relativeToWebpageFolder: string) {
  // Next build can change the working directory, so we search a few likely locations.
  const candidates = [
    path.resolve(process.cwd(), "site-source", relativeToWebpageFolder),
    path.resolve(process.cwd(), "./site-source", relativeToWebpageFolder),
    path.resolve(process.cwd(), "../site-source", relativeToWebpageFolder),
    path.resolve(process.cwd(), "../../site-source", relativeToWebpageFolder),
  ];

  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) return filePath;
  }

  throw new Error(
    `Could not locate static HTML file: ${relativeToWebpageFolder}. Tried: ${candidates.join(", ")}`
  );
}

function loadStaticFile(relativeToWebpageFolder: string) {
  const filePath = findStaticFile(relativeToWebpageFolder);
  const html = fs.readFileSync(filePath, "utf8");
  return removeStaticScriptTags(extractBody(html));
}

// Uses your existing static HTML marketing pages as the source of truth.
export const staticIndexBody = loadStaticFile("index.html");
export const staticBlogBody = loadStaticFile("blog.html");

