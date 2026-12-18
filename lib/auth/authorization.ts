import type { AuthenticatedPrincipal, AdminRole } from "@/lib/types";

export class AuthorizationError extends Error {
  constructor(message = "Not authorized") {
    super(message);
    this.name = "AuthorizationError";
  }
}

export function requireRole(
  principal: AuthenticatedPrincipal | null,
  roles: readonly AdminRole[],
) {
  if (!principal) {
    throw new AuthorizationError("Authentication required");
  }

  if (!roles.includes(principal.role)) {
    throw new AuthorizationError();
  }

  return principal;
}
