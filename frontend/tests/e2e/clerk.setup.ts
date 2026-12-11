import { clerkSetup } from "@clerk/testing/playwright";
import { test as setup } from "@playwright/test";

// Fetches the testing token that lets the sign-in of the admin tests pass
// Clerk's bot protection.
setup("prepare Clerk for testing", async () => {
  await clerkSetup();
});
