import type { SupabaseClient } from "@supabase/supabase-js";
import type { AdminAuth, AdminUser } from "@admin/domain/AdminRepositories";
import { describeSupabaseError, isNetworkFailure } from "@shared/data/supabase/supabaseConfig";

const NO_ACCESS =
  "This account doesn't have access to the AiLove System. Ask an admin to add it under Management only → Accounts.";

/*
  Sign-in for the AiLove System. Accounts with AiLove System access can sign in, while AiLove Command Center
  dashboard only accounts can't. Until the staff accounts update is installed in Supabase, only
  admins can sign in.
*/
export class ForecastAuth implements AdminAuth {
  private readonly supabase: SupabaseClient;

  constructor(supabase: SupabaseClient) {
    this.supabase = supabase;
  }

  async getCurrentAdmin(): Promise<AdminUser | null> {
    const { data } = await this.supabase.auth.getSession();
    const user = data.session?.user;
    if (!user) return null;
    return (await this.hasAccess()) ? { email: user.email ?? "" } : null;
  }

  async signIn(email: string, password: string): Promise<AdminUser> {
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      if (error.code === "invalid_credentials") throw new Error("Wrong email or password.");
      if (error.code === "email_not_confirmed") {
        throw new Error("Confirm your email first: open the link Supabase sent to your inbox.");
      }
      throw isNetworkFailure(error.message)
        ? new Error("Couldn't reach Supabase. Check your internet connection.")
        : new Error(`Couldn't sign in: ${error.message}`);
    }
    if (!(await this.hasAccess())) {
      await this.supabase.auth.signOut();
      throw new Error(NO_ACCESS);
    }
    return { email: data.user.email ?? email };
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

  /*
    True for managers, meaning accounts with access to both the AiLove Command Center and the AiLove
    System.
  */
  async isAccountManager(): Promise<boolean> {
    try {
      return await this.rpcFlag("is_account_manager");
    } catch (error) {
      /* The access update isn't installed yet, so AiLove Command Center accounts act as managers. */
      if (error instanceof MissingFunctionError) return this.rpcFlag("is_admin");
      throw error;
    }
  }

  private async hasAccess(): Promise<boolean> {
    try {
      return await this.rpcFlag("is_booking_user");
    } catch (error) {
      /* The staff accounts update isn't installed yet, so only admins are allowed. */
      if (error instanceof MissingFunctionError) return this.rpcFlag("is_admin");
      throw error;
    }
  }

  private async rpcFlag(name: string): Promise<boolean> {
    const { data, error } = await this.supabase.rpc(name);
    if (error) {
      if (error.code === "PGRST202" || error.code === "42883") throw new MissingFunctionError();
      throw describeSupabaseError(error);
    }
    return data === true;
  }
}

class MissingFunctionError extends Error {}
