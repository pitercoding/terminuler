import { clerk } from "@clerk/testing/playwright";
import { expect, test, type Page } from "@playwright/test";
import { bookableDate, chooseDate, slotButton, type Slot } from "./helpers";

interface Booking {
  name: string;
  date: string;
  slot: Slot;
}

/**
 * Books the first free slot of date through the public API, so each test
 * brings its own appointment. The name is unique per run, which lets the
 * tests find their row among the appointments of other tests.
 */
async function bookAppointment(
  page: Page,
  daysAhead: number,
  label: string,
): Promise<Booking> {
  const date = bookableDate(daysAhead);
  const name = `${label} ${Date.now()}`;

  const availability = await page.request.get(
    `/api/appointments/availability?date=${date}`,
  );
  const { available_slots: slots } = await availability.json();
  const slot = { start: slots[0].start_time, end: slots[0].end_time };

  const response = await page.request.post("/api/appointments", {
    data: {
      appointment_date: date,
      start_time: slot.start,
      end_time: slot.end,
      customer_name: name,
      customer_phone: "+49 151 33333333",
      customer_email: "customer@example.com",
    },
  });

  expect(response.status()).toBe(201);

  return { name, date, slot };
}

async function openDashboard(page: Page): Promise<void> {
  // Clerk must be loaded on the page before signing in.
  await page.goto("/");
  await clerk.signIn({
    page,
    emailAddress: process.env.E2E_CLERK_ADMIN_EMAIL!,
  });
  await page.goto("/admin");

  await expect(
    page.getByRole("heading", { name: "Admin Dashboard" }),
  ).toBeVisible();
}

test("is kept out of search results", async ({ page }) => {
  await openDashboard(page);

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
});

test("lists, searches and filters the appointments", async ({ page }) => {
  const booking = await bookAppointment(page, 28, "Racha Cuca");

  await openDashboard(page);

  const row = page.getByRole("row", { name: booking.name });

  // Other tests add appointments, so the row may be on a later page.
  await page.getByLabel("Search").fill(booking.name);
  await expect(row).toBeVisible();
  await expect(row.getByText("Confirmed")).toBeVisible();

  await page.getByLabel("Search").fill(booking.name.toUpperCase());
  await expect(page.getByText(/^Showing 1 of \d+ appointments?$/)).toBeVisible();

  await page.getByLabel("Status").selectOption("cancelled");
  await expect(
    page.getByText("No appointments match your filters."),
  ).toBeVisible();

  await page.getByRole("button", { name: "Clear filters" }).first().click();
  await expect(page.getByLabel("Search")).toHaveValue("");
  await expect(row).toBeVisible();
});

test("cancels an appointment and frees its slot", async ({ page }) => {
  const booking = await bookAppointment(page, 35, "Quase Nada");

  await openDashboard(page);

  const row = page.getByRole("row", { name: booking.name });
  const cancelButton = row.getByRole("button", {
    name: `Cancel appointment of ${booking.name}`,
  });
  const dialog = page.getByRole("dialog", { name: "Cancel appointment?" });

  await page.getByLabel("Search").fill(booking.name);

  // Backing out of the dialog changes nothing.
  await cancelButton.click();
  await dialog.getByRole("button", { name: "Keep appointment" }).click();
  await expect(dialog).toBeHidden();
  await expect(row.getByText("Confirmed")).toBeVisible();

  await cancelButton.click();
  await dialog
    .getByRole("button", { name: "Cancel appointment", exact: true })
    .click();

  await expect(dialog).toBeHidden();
  await expect(row.getByText("Cancelled")).toBeVisible();
  await expect(cancelButton).toHaveCount(0);

  // The status was stored, not only changed on screen.
  await page.reload();
  await page.getByLabel("Search").fill(booking.name);
  await expect(row.getByText("Cancelled")).toBeVisible();

  await page.goto("/");
  await chooseDate(page, booking.date);
  await expect(slotButton(page, booking.slot)).toBeVisible();
});

test("summarizes the appointments that are still ahead", async ({ page }) => {
  await bookAppointment(page, 42, "Poucas Trancas");

  await openDashboard(page);

  const upcoming = page
    .locator("div", { has: page.getByText("Upcoming", { exact: true }) })
    .last();

  await expect(page.getByText("Next appointment")).toBeVisible();
  await expect(page.getByText("Today", { exact: true })).toBeVisible();

  // The number matches the confirmed appointments, which are the only ones
  // counted: cancelled appointments are not ahead of the admin.
  await page.getByLabel("Status").selectOption("confirmed");

  const showing = await page.getByText(/^Showing \d+ of \d+/).innerText();
  const confirmed = showing.match(/^Showing (\d+)/)![1];

  await expect(upcoming.locator("dd")).toHaveText(confirmed);
});

test("shows ten appointments per page", async ({ page }) => {
  // A fixed list from a stubbed API: the number of pages does not depend on
  // what the other tests booked.
  const appointments = Array.from({ length: 23 }, (_, index) => ({
    id: index + 1,
    appointment_date: bookableDate(14),
    start_time: "09:00",
    end_time: "10:00",
    customer_name: `Customer ${String(index + 1).padStart(2, "0")}`,
    customer_phone: "+49 151 33333333",
    customer_email: "customer@example.com",
    status: "confirmed",
  }));

  await page.route("**/api/admin/appointments", (route) =>
    route.fulfill({ json: appointments }),
  );
  await openDashboard(page);

  const rows = page.getByRole("row", { name: /Customer \d+/ });
  const pages = page.getByRole("navigation", { name: "Appointment pages" });
  const previous = pages.getByRole("button", { name: "Previous" });
  const next = pages.getByRole("button", { name: "Next" });

  await expect(rows).toHaveCount(10);
  await expect(pages.getByText("Page 1 of 3")).toBeVisible();
  await expect(previous).toHaveAttribute("aria-disabled", "true");

  await next.click();
  await next.click();
  await expect(pages.getByText("Page 3 of 3")).toBeVisible();
  await expect(rows).toHaveCount(3);
  await expect(next).toHaveAttribute("aria-disabled", "true");

  // A new search starts from the first page, and one page needs no buttons.
  await page.getByLabel("Search").fill("Customer 0");
  await expect(rows).toHaveCount(9);
  await expect(pages).toHaveCount(0);

  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(pages.getByText("Page 1 of 3")).toBeVisible();
});
