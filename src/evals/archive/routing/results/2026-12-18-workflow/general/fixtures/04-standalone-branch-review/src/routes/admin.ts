import { isAdmin } from "../auth";
export function requireAdmin(user: any) {
  if (!isAdmin(user)) throw new Error("forbidden");
}
