export function isAdmin(user: { role?: string; email?: string }) {
  return user.role === "admin" || Boolean(user.email?.endsWith("@corp.io"));
}
