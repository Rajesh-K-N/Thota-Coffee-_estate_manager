import { expect, test, type Page } from "@playwright/test";

function credentials(role: "owner" | "supervisor") {
  const email = process.env[role === "owner" ? "OWNER_TEST_EMAIL" : "SUPERVISOR_TEST_EMAIL"];
  const password = process.env[role === "owner" ? "OWNER_TEST_PASSWORD" : "SUPERVISOR_TEST_PASSWORD"];
  if (!email || !password) {
    throw new Error(`${role} test credentials are not configured.`);
  }
  return { email, password };
}

async function signIn(page: Page, role: "owner" | "supervisor") {
  const { email, password } = credentials(role);
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign In" }).click();
}

test("owner can sign in and reach the dashboard", async ({ page }) => {
  await signIn(page, "owner");
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("heading", { name: "Estate Overview" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Generate invite code" })).toBeVisible();
});

test("supervisor joins the app at daily entry and cannot open the dashboard", async ({ page }) => {
  await signIn(page, "supervisor");
  await expect(page).toHaveURL(/\/daily-entry$/);
  await expect(page.getByRole("heading", { name: "Daily Entry" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Daily entry" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Dashboard" })).toHaveCount(0);

  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/daily-entry$/);
});

test("daily entry shows the correct fields for the selected work", async ({ page }) => {
  await signIn(page, "supervisor");
  await expect(page.getByLabel("Date")).toBeVisible();
  await expect(page.getByLabel("Casual full")).toBeVisible();
  await expect(page.getByLabel("Casual half")).toBeVisible();
  await expect(page.getByLabel("Workers from afar")).toBeVisible();

  await page.getByLabel("Coffee picking").check();
  await expect(page.getByLabel("Kg picked")).toBeVisible();
  await expect(page.locator('select[name="work_type_id"]')).toHaveCount(0);
  await expect(page.locator('input[name="note"]')).toHaveCount(0);

  await page.getByLabel("Other").check();
  await expect(page.getByLabel("Kg picked")).toHaveCount(0);
  await expect(page.locator('input[name="note"]')).toBeVisible();
});

test("blocked access redirects an unauthenticated user to login", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login$/);
});
