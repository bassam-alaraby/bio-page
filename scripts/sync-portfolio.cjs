const fs = require("node:fs/promises");
const { parseDocument, DomUtils } = require("htmlparser2");
const site = require("../_data/site.json");

function readPortfolio(html) {
  const document = parseDocument(html);
  function byClass(parent, name) {
    const node = DomUtils.findOne(el => el.attribs.class?.split(/\s+/).includes(name), parent.children);
    if (!node) throw new Error(`Missing .${name} on the portfolio`);
    return node;
  }
  function text(parent, name) {
    const value = DomUtils.textContent(byClass(parent, name)).trim();
    if (!value) throw new Error(`Empty .${name}`);
    return value;
  }
  function portfolioUrl(path, prefix) {
    const base = new URL(site.links.portfolio);
    const url = new URL(path, base);
    if (url.origin !== base.origin || !url.pathname.startsWith(prefix)) {
      throw new Error(`Unexpected portfolio URL: ${url}`);
    }
    return url.href;
  }

  const project = byClass(document, "project-entry");
  const image = DomUtils.findOne(el => el.name === "img", project.children);
  const title = text(project, "project-title");
  const width = Number(image?.attribs.width);
  const height = Number(image?.attribs.height);
  if (!(width > 0 && height > 0)) throw new Error("Missing project image dimensions");
  return {
    availability: text(document, "sig-footer-tagline"),
    cv: portfolioUrl(byClass(document, "sig-cv-link").attribs.href, "/assets/"),
    imageUrl: portfolioUrl(image?.attribs.src, "/assets/"),
    featured: {
      title,
      summary: text(project, "project-desc"),
      url: portfolioUrl(byClass(project, "project-detail-link").attribs.href, "/projects/"),
      image: "assets/images/featured.jpg",
      alt: image.attribs.alt || title,
      width,
      height,
    },
  };
}

async function download(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(20000), redirect: "error" });
  if (!response.ok) throw new Error(`${response.status} from ${url}`);
  return response;
}

async function sync() {
  const home = await download(site.links.portfolio);
  const { availability, cv, imageUrl, featured } = readPortfolio(await home.text());
  const image = await download(imageUrl);
  const bytes = Buffer.from(await image.arrayBuffer());
  if (bytes.readUInt16BE(0) !== 0xffd8 || bytes.readUInt16BE(bytes.length - 2) !== 0xffd9) throw new Error("Expected a JPEG preview");

  // Validate the entire snapshot before replacing the offline copy.
  site.profile.availability = availability;
  site.media.cv = cv;
  site.featured = featured;
  await fs.writeFile(featured.image, bytes);
  await fs.writeFile("_data/site.json", JSON.stringify(site, null, 2) + "\n");
  console.log(`Synced ${featured.title} from ${featured.url}`);
}

if (require.main === module) {
  sync().catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
}
module.exports = { readPortfolio };
