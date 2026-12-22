/*
  Access levels. both opens the AiLove Command Center and the AiLove System and makes the person a
  manager, with Accounts and Activity. admin is the AiLove Command Center only, and booking is the
  AiLove System only.
*/
export type AccountAccess = "both" | "admin" | "booking";

export const ACCOUNT_TYPES: readonly {
  value: AccountAccess;
  label: string;
  description: string;
}[] = [
  {
    value: "booking",
    label: "AiLove System only",
    description: "Bookings, calendar, forecast, reports and payments.",
  },
  {
    value: "admin",
    label: "AiLove Command Center only",
    description: "Edits the website: tour packages, prices, offers, destinations and reviews.",
  },
  {
    value: "both",
    label: "AiLove Command Center + AiLove System",
    description:
      "Both apps, plus the Management only area. Only owners can add accounts or change access.",
  },
];

export const ACCOUNT_LABELS: Record<AccountAccess, string> = {
  both: "AiLove Command Center + AiLove System",
  admin: "AiLove Command Center only",
  booking: "AiLove System only",
};

export interface StaffAccount {
  userId: string;
  email: string;
  fullName: string;
  access: AccountAccess;
  createdAt: string;
  lastSignInAt: string | null;
  emailConfirmed: boolean;
  isMe: boolean;
  /* Owner accounts can add staff accounts, change access and change the manager PIN. */
  isOwner: boolean;
}

/* Parses the list returned by list_staff_accounts. Unexpected values fall back to defaults. */
export function parseStaffAccounts(value: unknown): StaffAccount[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((row): row is Record<string, unknown> => !!row && typeof row === "object")
    .map((row) => ({
      userId: typeof row.user_id === "string" ? row.user_id : "",
      email: typeof row.email === "string" ? row.email : "",
      fullName: typeof row.full_name === "string" ? row.full_name : "",
      access: row.access === "both" || row.access === "admin" ? row.access : "booking",
      createdAt: typeof row.created_at === "string" ? row.created_at : "",
      lastSignInAt: typeof row.last_sign_in_at === "string" ? row.last_sign_in_at : null,
      emailConfirmed: row.email_confirmed === true,
      isMe: row.is_me === true,
      isOwner: row.is_owner === true,
    }));
}

/* Validates the new account form. The database and Supabase repeat these checks. */
export function validateNewAccount(input: {
  email: string;
  password: string;
  confirmPassword: string;
}): string | null {
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(input.email.trim())) return "Enter a valid email address.";
  if (input.password.length < 8) return "The password must be at least 8 characters.";
  if (!/[A-Za-z]/.test(input.password) || !/\d/.test(input.password)) {
    return "The password must contain both letters and numbers.";
  }
  if (input.password !== input.confirmPassword) return "The two passwords do not match.";
  return null;
}
