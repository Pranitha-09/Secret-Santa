export type AdminRole = "ADMIN" | "SUPER_ADMIN";

export type EventStatus =
  | "DRAFT"
  | "OPEN"
  | "CLOSED"
  | "ASSIGNMENTS_GENERATED"
  | "CANCELLED";

export type RegistrationStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface AuthenticatedPrincipal {
  id: string;
  role: AdminRole;
}
