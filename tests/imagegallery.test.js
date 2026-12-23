const { test } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// Just enough of a document for the slide script
function load() {
  const make = (className) => ({ className, style: {} });
  const slides = [1, 2, 3, 4].map(() => make("mySlides"));
  const dots = [1, 2, 3, 4].map(() => make("dot"));
  const page = {
    document: { getElementsByClassName: (name) => (name === "dot" ? dots : slides) },
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "imagegallery.js"), "utf8"), page);
  const shown = () => slides.flatMap((s, i) => (s.style.display === "block" ? [i + 1] : []));
  const active = () => dots.flatMap((d, i) => (d.className === "dot active" ? [i + 1] : []));
  return { page, check: (n) => { assert.deepStrictEqual(shown(), [n]); assert.deepStrictEqual(active(), [n]); } };
}

test("starts on the first slide", () => {
  load().check(1);
});

test("next and previous wrap around", () => {
  const { page, check } = load();
  page.plusSlides(-1);
  check(4);
  page.plusSlides(1);
  check(1);
});

test("a dot opens its slide", () => {
  const { page, check } = load();
  page.currentSlide(3);
  check(3);
});

test("controls are labelled buttons and images have alt text", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const controls = html.match(/<[^>]*onclick=[^>]*>/g);
  assert.strictEqual(controls.length, 6);
  for (const control of controls) assert.match(control, /^<button type="button".*aria-label="[^"]+"/);
  for (const image of html.match(/<img[^>]*>/g)) assert.match(image, /alt="[^"]+"/);
});
