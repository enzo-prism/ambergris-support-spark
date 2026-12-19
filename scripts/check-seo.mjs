import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const origin = "https://www.belizekids.org";
const read = (path) => readFileSync(new URL(`../dist/${path}`, import.meta.url), "utf8");
const sitemap = new JSDOM(read("sitemap.xml"), { contentType: "text/xml" }).window.document;
const urls = Array.from(sitemap.querySelectorAll("loc"), (loc) => loc.textContent);
const titles = new Set();
const descriptions = new Set();
const pages = new Map();
const schemas = new Map();

assert.equal(new Set(urls).size, urls.length);
assert.ok(read("robots.txt").includes(`Sitemap: ${origin}/sitemap.xml`));
for (const url of urls) {
  const { pathname } = new URL(url);
  assert.equal(url, origin + pathname);
  const html = read(pathname === "/" ? "index.html" : pathname.slice(1) + "/index.html");
  const doc = new JSDOM(html, { url }).window.document;
  pages.set(pathname, doc);
  for (const selector of ["title", "h1", 'meta[name="description"]', 'link[rel="canonical"]']) {
    assert.equal(doc.querySelectorAll(selector).length, 1, `${url} needs one ${selector}`);
  }
  assert.equal(doc.querySelector('link[rel="canonical"]').href, url);
  assert.doesNotMatch(doc.querySelector('meta[name="robots"]')?.content ?? "", /noindex/i);
  const description = doc.querySelector('meta[name="description"]').content;
  assert.ok(doc.title && !titles.has(doc.title), `Missing or duplicate title at ${url}`);
  assert.ok(description && !descriptions.has(description), `Missing or duplicate description at ${url}`);
  titles.add(doc.title);
  descriptions.add(description);
  const data = Array.from(doc.querySelectorAll('script[type="application/ld+json"]'),
    (script) => JSON.parse(script.textContent));
  schemas.set(pathname, data);
  if (pathname.startsWith("/projects/")) {
    const article = data.find((item) => item["@type"] === "Article");
    assert.equal(article.mainEntityOfPage, url);
    assert.equal(article.headline, doc.querySelector("h1").textContent.trim());
    assert.equal(article.description, description);
    assert.equal(article.datePublished, doc.querySelector("time").dateTime);
    assert.ok(doc.body.textContent.includes("By " + article.author.name));
    assert.equal(article.author["@type"], "Person");
    assert.equal(article.publisher["@id"], origin + "/#organization");
    if (article.articleSection === "healthcare") {
      assert.ok(doc.querySelector('main a[href="/doctors"]'));
    }
  }
}

for (const [path, doc] of pages) {
  for (const a of doc.querySelectorAll('a[href^="/"]')) {
    assert.ok(pages.has(a.pathname), `Broken path on ${path}: ${a.href}`);
    if (a.hash) {
      assert.ok(pages.get(a.pathname).getElementById(a.hash.slice(1)), `Broken anchor on ${path}: ${a.href}`);
    }
  }
}
const projects = urls.filter((url) => url.startsWith(origin + "/projects/"));
const list = schemas.get("/projects")[0].mainEntity;
assert.ok(projects.length > 0);
assert.deepEqual(list.itemListElement.map((item) => item.url), projects);
for (const url of projects) {
  assert.ok(pages.get("/projects").querySelector(`main a[href="${new URL(url).pathname}"]`), url);
}
assert.ok(schemas.get("/")[0]["@graph"].some((item) => item["@id"] === origin + "/#organization"));
assert.equal(schemas.get("/doctors")[0].mainEntity["@type"], "MedicalClinic");
assert.ok(pages.get("/doctors").querySelector('main a[href="/#contact"]'));
assert.match(read("404.html"), /name="robots" content="noindex/);
console.log(`Checked ${pages.size} static pages and ${projects.length} project articles.`);
