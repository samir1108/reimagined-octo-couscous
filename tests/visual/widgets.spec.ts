import { expect, test } from "@playwright/test";

test.describe("widgets studio", () => {
  test("renders the studio with honest counts", async ({ page }) => {
    await page.goto("/widgets");
    await expect(page.getByText(/Catalogued/i)).toBeVisible();
    await expect(page.getByText(/Built/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /Start a 5-step sitting/i })).toBeVisible();
  });

  test("search filters the list", async ({ page }) => {
    await page.goto("/widgets");
    const search = page.getByRole("textbox", { name: /Search widgets/i });
    await search.fill("breath");
    await expect(page.getByText(/breath_orb/i)).toBeVisible();
  });

  test("completes a widget and shows the carry line", async ({ page }) => {
    await page.goto("/widgets");
    await page.getByText(/free_write/i).click();
    const textarea = page.getByLabel(/Free write/i);
    await textarea.fill("a quiet line");
    await page.getByRole("button", { name: /Keep this/i }).click();
    await expect(page.getByText(/Practiced — a quiet line/i)).toBeVisible();
  });
});
