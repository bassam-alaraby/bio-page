import assert from "node:assert/strict";
import test from "node:test";
import { readPortfolio } from "../scripts/sync-portfolio.cjs";

const header = '<a class="sig-cv-link" href="/assets/cv.pdf">CV</a>';
const footer = '<p class="sig-footer-tagline">Freelance &amp; internships</p>';
const entry = slug => `
  <details class="project-entry">
    <span class="project-title">${slug}</span>
    <span class="project-desc">Summary of ${slug}</span>
    <img src="/assets/${slug}.jpg" width="800" height="400" alt="Preview">
    <a class="project-detail-link" href="/projects/${slug}/">View details</a>
  </details>`;

test("sync follows the first published project when ordering changes", () => {
  for (const [first, second] of [["one", "two"], ["two", "one"]]) {
    const data = readPortfolio(header + entry(first) + entry(second) + footer);
    assert.equal(data.featured.title, first);
    assert.equal(data.featured.summary, "Summary of " + first);
    assert.equal(new URL(data.featured.url).pathname, "/projects/" + first + "/");
    assert.equal(new URL(data.imageUrl).pathname, "/assets/" + first + ".jpg");
    assert.equal(data.featured.height, 400);
    assert.equal(data.availability, "Freelance & internships");
    assert.equal(new URL(data.cv).pathname, "/assets/cv.pdf");
  }
});

test("sync rejects incomplete pages and off-site asset sources before writing", () => {
  assert.throws(() => readPortfolio(header + footer), /project-entry/);
  const external = entry("one").replace('src="/assets/', 'src="https://example.org/assets/');
  assert.throws(() => readPortfolio(header + external + footer), /Unexpected portfolio URL/);
});
