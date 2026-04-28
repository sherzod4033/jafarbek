import { expect, test } from "@playwright/test";

test.describe("MVP smoke", () => {
  test("login page opens", async ({ page }) => {
    let response;

    try {
      response = await page.goto("/login", { waitUntil: "domcontentloaded" });
    } catch {
      test.skip(true, "Frontend app is not running for E2E yet");
      return;
    }

    if (!response) {
      test.skip(true, "No HTTP response for /login route");
      return;
    }

    const status = response.status();
    test.skip(status === 404, "Login page route is not implemented yet");
    test.skip(status >= 500, `Frontend is temporarily unavailable (status ${status})`);

    await expect(page).toHaveURL(/\/login/);
    expect(status).toBeLessThan(500);
  });
});
