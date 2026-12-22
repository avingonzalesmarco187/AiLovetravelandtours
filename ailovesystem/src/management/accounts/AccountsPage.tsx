import { useCallback, useEffect, useState } from "react";
import { PageHeader } from "@forecast/components/PageHeader";
import {
  NOTICE_ERROR,
  NOTICE_SUCCESS,
  PANEL,
  PANEL_TITLE,
  PRIMARY_BUTTON,
  SMALL_BUTTON,
  TABLE,
} from "@forecast/components/styles";
import { formatDateTime, formatShortDate, manilaDate } from "@forecast/lib/dates";
import { toError } from "@shared/types/asyncState";
import { cx } from "@shared/lib/classnames";
import { ACCOUNT_LABELS, ACCOUNT_TYPES, type AccountAccess, type StaffAccount } from "./accounts";
import { CreateAccountDialog } from "./CreateAccountDialog";
import { ChangePinPanel } from "@forecast/management/pin/ChangePinPanel";
import { useAccounts } from "./useAccounts";

const PILL = "rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap";
const ACCESS_PILL: Record<AccountAccess, string> = {
  both: `${PILL} bg-gold text-ink`,
  booking: `${PILL} bg-[#26231a] text-cream`,
  admin: `${PILL} bg-[#173d27] text-emerald-300`,
};
const ACCESS_SHORT: Record<AccountAccess, string> = {
  both: "Command Center + System",
  booking: "AiLove System only",
  admin: "AiLove Command Center only",
};

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; accounts: StaffAccount[] };

/*
  Management only, Accounts page. Managers (AiLove Command Center + AiLove System) create staff
  accounts here and change or remove access. Other staff can open the page, but the database rejects
  their changes.
*/
export function AccountsPage() {
  const { store } = useAccounts();
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [creating, setCreating] = useState<AccountAccess | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setState({ status: "ready", accounts: await store.list() });
    } catch (error) {
      setState({ status: "error", message: toError(error).message });
    }
  }, [store]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const changeAccess = async (account: StaffAccount, access: AccountAccess | "none") => {
    if (
      access === "none" &&
      !window.confirm(
        `Remove all access for ${account.email}? They will no longer be able to sign in to the AiLove Command Center or the AiLove System.`,
      )
    ) {
      return;
    }
    setBusyId(account.userId);
    setActionError(null);
    setNotice(null);
    try {
      await store.setAccess(account.userId, access);
      setNotice(
        access === "none"
          ? `Access removed for ${account.email}.`
          : `${account.email} now has access to: ${ACCOUNT_LABELS[access]}.`,
      );
      await load();
    } catch (error) {
      setActionError(toError(error).message);
    } finally {
      setBusyId(null);
    }
  };

  const accounts = state.status === "ready" ? state.accounts : [];
  /* Only owner accounts can add accounts or change access. The database enforces this too. */
  const isOwner = accounts.some((account) => account.isMe && account.isOwner);
  const sorted = [...accounts].sort(
    (a, b) => Number(b.isOwner) - Number(a.isOwner) || a.createdAt.localeCompare(b.createdAt),
  );

  return (
    <>
      <PageHeader
        title="Staff accounts"
        description="Who can sign in to AiLove System and AiLove Command Center."
      />

      {state.status === "ready" && !isOwner && (
        <p className="mb-4 text-sm text-muted">
          Only owner accounts can add staff accounts or change access. You can view the list.
        </p>
      )}

      <ChangePinPanel />

      {notice && (
        <p role="status" className={`mb-4 ${NOTICE_SUCCESS}`}>
          {notice}
        </p>
      )}
      {actionError && (
        <p role="alert" className={`mb-4 ${NOTICE_ERROR}`}>
          {actionError}
        </p>
      )}

      {state.status === "loading" && (
        <div role="status" className="grid min-h-40 place-items-center">
          <span className="size-8 animate-spin rounded-full border-2 border-gold/30 border-t-gold" />
          <span className="sr-only">Loading accounts…</span>
        </div>
      )}
      {state.status === "error" && (
        <div className={PANEL}>
          <p role="alert" className={NOTICE_ERROR}>
            {state.message}
          </p>
          <button type="button" className={`${SMALL_BUTTON} mt-3`} onClick={() => void load()}>
            Try again
          </button>
        </div>
      )}

      {state.status === "ready" && (
        <section className={`${PANEL} overflow-x-auto`}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className={PANEL_TITLE}>
              All accounts <span className="text-muted">· {accounts.length}</span>
            </h2>
            {isOwner && (
              <button type="button" className={PRIMARY_BUTTON} onClick={() => setCreating("both")}>
                + Create account
              </button>
            )}
          </div>
          {accounts.length === 0 ? (
            <p className="text-sm text-muted">No accounts yet.</p>
          ) : (
            <table className={TABLE}>
              <thead>
                <tr>
                  <th>Name and email</th>
                  <th>Access</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Last sign-in</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((account) => {
                  const editable = isOwner && !account.isMe && !account.isOwner;
                  return (
                    <tr key={account.userId}>
                      <td className="min-w-52">
                        <span className="block text-cream">
                          {account.fullName || account.email}
                          {account.isMe && <span className="text-xs text-gold"> (you)</span>}
                        </span>
                        {account.fullName && (
                          <span className="block text-xs text-muted">{account.email}</span>
                        )}
                      </td>
                      <td className="min-w-48">
                        <span className="flex flex-wrap items-center gap-1.5">
                          {editable ? (
                            <select
                              aria-label={`Access for ${account.email}`}
                              value={account.access}
                              disabled={busyId === account.userId}
                              onChange={(event) =>
                                void changeAccess(account, event.target.value as AccountAccess)
                              }
                              className={cx(ACCESS_PILL[account.access], "cursor-pointer pr-2")}
                            >
                              {ACCOUNT_TYPES.map((type) => (
                                <option key={type.value} value={type.value}>
                                  {ACCESS_SHORT[type.value]}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span className={ACCESS_PILL[account.access]}>
                              {ACCESS_SHORT[account.access]}
                            </span>
                          )}
                          {account.isOwner && (
                            <span className="rounded-full bg-cream px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                              Owner
                            </span>
                          )}
                        </span>
                      </td>
                      <td>
                        <span
                          className={cx(
                            "inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap",
                            account.emailConfirmed
                              ? "bg-[#173d27] text-emerald-300"
                              : "bg-[#3a3112] text-yellow-300",
                          )}
                        >
                          {account.emailConfirmed ? "Active" : "Invited"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap">
                        {formatShortDate(manilaDate(account.createdAt))}
                      </td>
                      <td className="whitespace-nowrap">
                        {account.lastSignInAt ? formatDateTime(account.lastSignInAt) : "Never"}
                      </td>
                      <td className="text-right whitespace-nowrap">
                        {editable ? (
                          <button
                            type="button"
                            className="text-sm font-semibold text-red-400 hover:text-red-300 disabled:opacity-50"
                            disabled={busyId === account.userId}
                            onClick={() => void changeAccess(account, "none")}
                          >
                            Remove access
                          </button>
                        ) : (
                          <span className="text-sm text-muted">Not removable</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>
      )}

      {creating && (
        <CreateAccountDialog
          initialAccess={creating}
          onClose={() => setCreating(null)}
          onCreated={(email, result) => {
            setCreating(null);
            setActionError(null);
            setNotice(
              !result.created
                ? `${email} already had a sign-in account. It now has access with its existing password.`
                : result.needsEmailConfirmation
                  ? `Account created for ${email}. Supabase sent them a confirmation email; they can sign in after opening the link.`
                  : `Account created for ${email}. They can sign in now with the password you set.`,
            );
            void load();
          }}
        />
      )}
    </>
  );
}
