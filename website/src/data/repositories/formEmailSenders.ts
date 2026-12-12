/*
  Services that deliver a website form to the business by email. Each sender resolves once the email
  has been accepted and throws otherwise.
*/
export type FormFields = readonly (readonly [label: string, value: string])[];

export type FormEmailSender = (subject: string, fields: FormFields) => Promise<void>;

/*
  Every service responds with { success, message }, where success may be the string "true". Only an
  explicit success counts. An HTML response, for example from a host without PHP, is treated as a
  failure.
*/
function _rejection(body: unknown): string | undefined {
  if (typeof body !== "object" || body === null || !("success" in body)) return "Unexpected answer";
  if (String(body.success) === "true") return undefined;
  return "message" in body && typeof body.message === "string" ? body.message : "Rejected";
}

async function _post(url: string, payload: Record<string, string>): Promise<void> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error(`${new URL(url).hostname} answered ${response.status}`);
  const rejection = _rejection(await response.json().catch(() => null));
  if (rejection) throw new Error(rejection);
}

/*
  Our own PHP backend on Hostinger (website/backend/api/send-form.php). The recipient is configured
  on the server. botcheck is a hidden field that real visitors never fill in.
*/
export function createOwnBackendSender(endpointUrl: string): FormEmailSender {
  return async (subject, fields) => {
    const response = await fetch(endpointUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ subject, fields, botcheck: "" }),
    });
    const rejection = _rejection(await response.json().catch(() => null));
    if (!response.ok || rejection) throw new Error(rejection ?? `answered ${response.status}`);
  };
}

/* FormSubmit (https://formsubmit.co). Requires no account and sends to the address in the URL. */
export function createFormSubmitSender(recipientEmail: string): FormEmailSender {
  return (subject, fields) =>
    _post(`https://formsubmit.co/ajax/${recipientEmail}`, {
      _subject: subject,
      _template: "table",
      _captcha: "false",
      ...Object.fromEntries(fields),
    });
}

/* Tries each service in turn, so an outage of one service never loses a guest's form. */
export function firstWorkingSender(senders: readonly FormEmailSender[]): FormEmailSender {
  return async (subject, fields) => {
    let lastError: unknown = new Error("No email service is set up.");
    for (const send of senders) {
      try {
        await send(subject, fields);
        return;
      } catch (error) {
        lastError = error;
      }
    }
    throw lastError;
  };
}
