import type { SupabaseClient, User } from "@supabase/supabase-js";
import { describeSupabaseError, isNetworkFailure } from "@shared/data/supabase/supabaseConfig";
import type { AdminAuth, AdminUser } from "@admin/domain/AdminRepositories";

const NOT_AN_ADMIN =
  "This account isn't an admin yet. Add it to the admins table (see ailovecommandcenter/backend/README.md).";

/* The full name is stored in the account metadata when an owner creates the account. */
function toAdminUser(user: User, fallbackEmail = ""): AdminUser {
  const name: unknown = user.user_metadata.full_name;
  return {
    email: user.email ?? fallbackEmail,
    ...(typeof name === "string" && name.trim() ? { name: name.trim() } : {}),
  };
}

/*
  Email and password sign-in through Supabase Auth. Only accounts listed in public.admins are
  allowed.
*/
export class SupabaseAdminAuth implements AdminAuth {
  private readonly supabase: SupabaseClient;

  constructor(supabase: SupabaseClient) {
    this.supabase = supabase;
  }

  async getCurrentAdmin(): Promise<AdminUser | null> {
    const { data } = await this.supabase.auth.getSession();
    const user = data.session?.user;
    if (!user) return null;
    return (await this.isAdmin()) ? toAdminUser(user) : null;
  }

  async signIn(email: string, password: string): Promise<AdminUser> {
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      if (error.code === "invalid_credentials") throw new Error("Wrong email or password.");
      throw isNetworkFailure(error.message)
        ? new Error(
            "Couldn't reach Supabase. Check your internet connection and the VITE_SUPABASE_URL setting.",
          )
        : new Error(`Couldn't sign in: ${error.message}`);
    }
    if (!(await this.isAdmin())) {
      await this.supabase.auth.signOut();
      throw new Error(NOT_AN_ADMIN);
    }
    return toAdminUser(data.user, email);
  }

  async signOut(): Promise<void> {
    const { error } = await this.supabase.auth.signOut();
    if (error) throw new Error(`Couldn't sign out: ${error.message}`);
  }

  onSignedOut(listener: () => void): () => void {
    const { data } = this.supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") listener();
    });
    return () => data.subscription.unsubscribe();
  }

  private async isAdmin(): Promise<boolean> {
    const { data, error } = await this.supabase.rpc("is_admin");
    if (error) throw describeSupabaseError(error);
    return data === true;
  }
}
