import { expect, test } from "@playwright/test";
import { bookableDate, chooseDate, timeSlots } from "./helpers";

/** Returns the next Saturday after today, as YYYY-MM-DD. */
function nextSaturday(): string {
  const date = new Date();
  date.setDate(date.getDate() + ((6 - date.getDay() + 7) % 7 || 7));

  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${date.getFullYear()}-${month}-${day}`;
}

test("warns that the site is a demo", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByText("This is a portfolio demo.")).toBeVisible();
});

test("explains why a date has no available times", async ({ page }) => {
  await page.goto("/");

  const dateInput = page.getByLabel("Date");

  // The date picker offers nothing beyond the booking horizon.
  await expect(dateInput).toHaveAttribute("max", /^\d{4}-\d{2}-\d{2}$/);

  // A typed or pasted date can still break the limits of the picker.
  await dateInput.fill(nextSaturday());
  await expect(page.getByText("We are closed on weekends.")).toBeVisible();

  await dateInput.fill(bookableDate(70));
  await expect(
    page.getByText("Bookings open up to 60 days ahead."),
  ).toBeVisible();
});

test("tells the customer when the server is slow to wake up", async ({
  page,
}) => {
  // Holds the availability request longer than the delay of the message.
  await page.route("**/api/appointments/availability*", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 7_000));
    await route.continue();
  });

  await page.goto("/");

  const wakingUp = page.getByText("The demo server is waking up.");

  await page.getByLabel("Date").fill(bookableDate(21));
  await expect(wakingUp).toBeHidden();
  await expect(wakingUp).toBeVisible({ timeout: 10_000 });

  await expect(timeSlots(page)).toBeVisible({ timeout: 10_000 });
  await expect(wakingUp).toBeHidden();

  // A quick answer never shows the message.
  await page.unroute("**/api/appointments/availability*");
  await chooseDate(page, bookableDate(22));
  await expect(wakingUp).toBeHidden();
});
