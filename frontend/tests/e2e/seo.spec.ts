import { expect, test } from "@playwright/test";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "../../src/lib/site";

test("describes the booking page for search engines and link previews", async ({
  page,
  request,
}) => {
  await page.goto("/");

  await expect(page).toHaveTitle(SITE_TITLE);

  const content = (selector: string) =>
    page.locator(selector).getAttribute("content");

  expect(await content('meta[name="description"]')).toBe(SITE_DESCRIPTION);
  expect(await content('meta[property="og:title"]')).toBe(SITE_TITLE);
  expect(await content('meta[property="og:description"]')).toBe(
    SITE_DESCRIPTION,
  );
  expect(await content('meta[property="og:type"]')).toBe("website");
  expect(await content('meta[name="twitter:card"]')).toBe(
    "summary_large_image",
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    SITE_URL,
  );

  // The share image is absolute, as link previews need, and it exists.
  const image = new URL((await content('meta[property="og:image"]'))!);

  expect(image.origin).toBe(SITE_URL);

  const response = await request.get(image.pathname + image.search);

  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/png");

  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
});

test("tells crawlers what to index", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();

  expect(robots).toContain("Allow: /");
  expect(robots).toContain("Disallow: /admin");
  expect(robots).toContain("Disallow: /api/");
  expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);

  const sitemap = await (await request.get("/sitemap.xml")).text();

  expect(sitemap).toContain(`<loc>${SITE_URL}</loc>`);
});
