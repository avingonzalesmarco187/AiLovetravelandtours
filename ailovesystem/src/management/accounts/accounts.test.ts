import { describe, expect, it } from "vitest";
import { parseStaffAccounts, validateNewAccount } from "./accounts";

describe("staff accounts", () => {
  it("checks the new account form", () => {
    const ok = { email: "a@b.co", password: "abc12345", confirmPassword: "abc12345" };
    expect(validateNewAccount(ok)).toBeNull();
    expect(validateNewAccount({ ...ok, email: "nope" })).toMatch(/email/);
    expect(validateNewAccount({ ...ok, password: "a1", confirmPassword: "a1" })).toMatch(/8/);
    expect(
      validateNewAccount({ ...ok, password: "abcdefgh", confirmPassword: "abcdefgh" }),
    ).toMatch(/letters and numbers/);
    expect(validateNewAccount({ ...ok, confirmPassword: "abc12346" })).toMatch(/match/);
  });

  it("reads the account list safely", () => {
    const [account] = parseStaffAccounts([
      {
        user_id: "u1",
        email: "x@y.z",
        access: "admin",
        email_confirmed: true,
        is_me: true,
        is_owner: true,
      },
    ]);
    expect(account).toMatchObject({
      userId: "u1",
      access: "admin",
      emailConfirmed: true,
      isMe: true,
      isOwner: true,
    });
    expect(parseStaffAccounts([{ access: "both" }])[0]?.access).toBe("both");
    expect(parseStaffAccounts([{ access: "weird" }])[0]?.access).toBe("booking");
    expect(parseStaffAccounts([{ access: "both" }])[0]?.isOwner).toBe(false);
    expect(parseStaffAccounts(null)).toEqual([]);
  });
});
