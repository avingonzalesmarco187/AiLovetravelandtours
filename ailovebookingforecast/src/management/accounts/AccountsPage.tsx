import { useCallback, useEffect, useState } from "react";
import { PageHeader } from "@forecast/components/PageHeader";
import {
  NOTICE_ERROR,
  NOTICE_SUCCESS,
  PANEL,
  PANEL_TITLE,
  SELECT,
  SMALL_BUTTON,
  TABLE,
} from "@forecast/components/styles";
import { formatDateTime } from "@forecast/lib/dates";
import { toError } from "@shared/types/asyncState";
import { cx } from "@shared/lib/classnames";
import { ACCOUNT_LABELS, ACCOUNT_TYPES, type AccountAccess, type StaffAccount } from "./accounts";
import { CreateAccountDialog } from "./CreateAccountDialog";
import { ChangePinPanel } from "@forecast/management/pin/ChangePinPanel";
import { useAccounts } from "./useAccounts";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; accounts: StaffAccount[] };

/*
  Management only, Accounts page. Managers (Web Admin dashboard + AiLove System) create staff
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
        `Remove all access for ${account.email}? They will no longer be able to sign in to the Web Admin dashboard or the AiLove System.`,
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
  const groups = ACCOUNT_TYPES.map((type) => ({
    ...type,
    accounts: accounts.filter((account) => account.access === type.value),
  }));

  return (
    <>
      <PageHeader
        title="Staff accounts"
        description="Create staff accounts and choose what each person can open: the Web Admin dashboard, the AiLove System, or both."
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
        <div className="space-y-5">
          {groups.map((group) => (
            <section key={group.value} className={`${PANEL} overflow-x-auto`}>
              <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className={PANEL_TITLE}>
                    {group.label} ({group.accounts.length})
                  </h2>
                  <p className="text-xs text-muted">{group.description}</p>
                </div>
                {group.value === "both" && isOwner && (
                  <button
                    type="button"
                    className={SMALL_BUTTON}
                    onClick={() => setCreating(group.value)}
                  >
                    + New account
                  </button>
                )}
              </div>
              {group.accounts.length === 0 ? (
                <p className="text-sm text-muted">No accounts yet.</p>
              ) : (
                <table className={TABLE}>
                  <thead>
                    <tr>
                      <th>Name and email</th>
                      <th>Status</th>
                      <th>Last sign-in</th>
                      <th>Created</th>
                      <th>Access</th>
                    </tr>
                  </thead>
                  <tbody>
                    {group.accounts.map((account) => (
                      <tr key={account.userId}>
                        <td className="min-w-52">
                          <span className="block text-cream">
                            {account.fullName || account.email}
                            {account.isMe && <span className="text-xs text-gold"> (you)</span>}
                            {account.isOwner && (
                              <span className="ml-2 inline-flex rounded-full border border-gold/50 bg-gold/10 px-2 py-0.5 align-middle text-[10px] font-semibold tracking-wider text-gold-light uppercase">
                                Owner
                              </span>
                            )}
                          </span>
                          {account.fullName && (
                            <span className="block text-xs text-muted">{account.email}</span>
                          )}
                        </td>
                        <td>
                          <span
                            className={cx(
                              "inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold whitespace-nowrap",
                              account.emailConfirmed
                                ? "border-emerald-400/40 text-emerald-300"
                                : "border-yellow-400/40 text-yellow-200",
                            )}
                          >
                            {account.emailConfirmed ? "Active" : "Email not confirmed"}
                          </span>
                        </td>
                        <td className="text-xs whitespace-nowrap">
                          {account.lastSignInAt ? formatDateTime(account.lastSignInAt) : "Never"}
                        </td>
                        <td className="text-xs whitespace-nowrap">
                          {formatDateTime(account.createdAt)}
                        </td>
                        <td className="min-w-48">
                          {!isOwner ? (
                            <span className="text-xs text-muted">
                              {ACCOUNT_LABELS[account.access]}
                            </span>
                          ) : account.isMe ? (
                            <span className="text-xs text-muted">
                              Your own access can only be changed by another owner.
                            </span>
                          ) : (
                            <select
                              aria-label={`Access for ${account.email}`}
                              value={account.access}
                              disabled={busyId === account.userId}
                              onChange={(event) =>
                                void changeAccess(
                                  account,
                                  event.target.value as AccountAccess | "none",
                                )
                              }
                              className={`${SELECT} !h-9 text-xs`}
                            >
                              {ACCOUNT_TYPES.map((type) => (
                                <option key={type.value} value={type.value}>
                                  {type.label}
                                </option>
                              ))}
                              <option value="none">Remove access</option>
                            </select>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          ))}
        </div>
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
