// Login admin sederhana: satu password dari ADMIN_PASSWORD di file .env.
// Cookie berisi hash password, sehingga password tidak pernah disimpan di browser.

export const COOKIE_ADMIN = "mm_admin";

export async function tokenAdmin(): Promise<string> {
  const password = process.env.ADMIN_PASSWORD || "admin123";
  const data = new TextEncoder().encode(`mealmate:${password}`);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}
