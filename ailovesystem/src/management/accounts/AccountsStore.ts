import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { storeError } from "@forecast/data/BookingStore";
import type { SupabaseConfig } from "@shared/data/supabase/supabaseConfig";
import { isNetworkFailure } from "@shared/data/supabase/supabaseConfig";
import { type AccountAccess, parseStaffAccounts, type StaffAccount } from "./accounts";

export interface NewAccount {
  fullName: string;
  email: string;
  password: string;
  access: AccountAccess;
}

export interface CreateResult {
  /* False when the email already had a sign-in. In that case it was given access instead. */
  created: boolean;
  /* True when Supabase sent a confirmation email that must be opened before the first sign-in. */
  needsEmailConfirmation: boolean;
}

/* Converts Supabase sign-up errors into steps the manager can follow. */
function _signUpError(error: { code?: string; message?: string }): Error {
  if (isNetworkFailure(error.message)) {
    return new Error("Couldn't reach Supabase. Check your internet connection.");
  }
  switch (error.code) {
    case "weak_password":
      return new Error(
        "Choose a stronger password: at least 8 characters, with letters and numbers.",
      );
    case "signup_disabled":
    case "email_provider_disabled":
      return new Error(
        'Supabase is not accepting new sign-ups yet. One time only, turn on Authentication → Sign In / Providers → "Allow new users to sign up" and click Save changes. It is safe: only people invited from this page can sign up.',
      );
    case "email_address_not_authorized":
    case "over_email_send_rate_limit":
      return new Error(
        'Supabase couldn\'t send the confirmation email. Either turn off Authentication → Sign In / Providers → "Confirm email", or set up your own email sender (SMTP) in Supabase.',
      );
    case "email_address_invalid":
      return new Error("Enter a valid email address.");
    default:
      return new Error(`Couldn't create the account: ${error.message ?? "unknown error"}`);
  }
}

/*
  Staff accounts for the AiLove Command Center and the AiLove System. Access is changed through the
  functions in backend/schema.sql, which only managers (AiLove Command Center + AiLove System) are
  allowed to call.
*/
export class AccountsStore {
  private readonly supabase: SupabaseClient;
  private readonly config: SupabaseConfig;

  constructor(supabase: SupabaseClient, config: SupabaseConfig) {
    this.supabase = supabase;
    this.config = config;
  }

  async list(): Promise<StaffAccount[]> {
    const { data, error } = await this.supabase.rpc("list_staff_accounts");
    if (error) throw storeError(error);
    return parseStaffAccounts(data);
  }

  async setAccess(userId: string, access: AccountAccess | "none"): Promise<void> {
    const { error } = await this.supabase.rpc("set_staff_access", {
      p_user_id: userId,
      p_access: access,
    });
    if (error) throw storeError(error);
  }

  /*
    Registers an invitation for the email, then creates the sign-in. The database only accepts
    invited sign-ups and grants access as soon as the account is created. If the email already has a
    sign-in, it simply gets access. The sign-up runs on a separate client without a session, so the
    manager stays signed in as themselves.
  */
  async create(account: NewAccount): Promise<CreateResult> {
    const email = account.email.trim();
    const { data: invite, error: inviteError } = await this.supabase.rpc("invite_staff_account", {
      p_email: email,
      p_access: account.access,
    });
    if (inviteError) throw storeError(inviteError);
    if ((invite as { existing?: boolean } | null)?.existing) {
      return { created: false, needsEmailConfirmation: false };
    }

    const signUpClient = createClient(this.config.url, this.config.anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
        storageKey: "ailove-account-signup",
      },
    });
    const { data, error } = await signUpClient.auth.signUp({
      email,
      password: account.password,
      options: {
        data: { full_name: account.fullName.trim() },
        emailRedirectTo: this.signInUrl(account.access),
      },
    });
    if (error) throw _signUpError(error);
    return {
      created: true,
      needsEmailConfirmation: !data.session && !data.user?.email_confirmed_at,
    };
  }

  /* Sign-in address for the new staff member, used as the link in the confirmation email. */
  private signInUrl(access: AccountAccess): string {
    const base = `${window.location.origin}${import.meta.env.BASE_URL.replace(/\/+$/, "")}`;
    return access === "admin" ? `${base}/ailovecommandcenter/` : `${base}/ailovesystem/`;
  }
}
