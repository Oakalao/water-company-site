export const LOGIN_PATH = "/admin/nevtrekh";
export const ADMIN_HOME = "/admin";

/**
 * Нэвтэрсний дараа буцах замыг шалгана (open redirect-ээс сэргийлнэ).
 * Зөвхөн /admin доорх дотоод зам зөвшөөрнө.
 */
export function safeNext(value: unknown): string {
  if (typeof value !== "string") return ADMIN_HOME;
  if (!value.startsWith("/admin")) return ADMIN_HOME;
  if (value.startsWith("//") || value.includes("\\")) return ADMIN_HOME;
  if (value.startsWith(LOGIN_PATH)) return ADMIN_HOME;
  return value;
}
