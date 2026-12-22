export function isPrivilegedRole(role?: string | null): boolean {
  const normalized = (role ?? "").trim().toLowerCase();
  return (
    normalized === "admin" ||
    normalized === "developer"
  );
}