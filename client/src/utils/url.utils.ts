export type ExpiryStatus =
  | "no-expiry"
  | "expires-soon"
  | "valid"
  | "expired";

export const getExpiryStatus = (
  expiresAt: string | null
): ExpiryStatus => {
  if (!expiresAt) {
    return "no-expiry";
  }

  const now = new Date();
  const expiryDate = new Date(expiresAt);

  if (expiryDate <= now) {
    return "expired";
  }

  const daysRemaining =
    (expiryDate.getTime() - now.getTime()) /
    (1000 * 60 * 60 * 24);

  return daysRemaining <= 3 ? "expires-soon" : "valid";
};