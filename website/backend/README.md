# Backend (PHP on Hostinger)

This folder is the website's server side. It is separate from the React site in `website/src/`.

```
website/backend/
  api/
    send-form.php        POST /api/send-form.php: emails the booking form
    lib/                 helpers (blocked from the web by lib/.htaccess)
      config.php         recipient, limits, where the private mailbox settings live
      request.php        reads and cleans the form, same-site check
      rateLimit.php      5 forms per visitor per 10 minutes
      mailer.php         builds the email; sends it over SMTP or with mail()
  form-mail-config.example.php   template for the private mailbox settings
```

The deploy workflow copies `website/backend/api` to `/api/` in the build, so on Hostinger it is
`public_html/api/`. `npm run dev` starts it too (PHP must be installed) and forwards
`/api/` to it. The GitHub Pages preview can't run PHP, so there the booking form uses the backup.

## How the website sends a form

1. **This backend.** Your own hosting, with no outside service involved.
2. **FormSubmit**, only as a backup (e.g. the GitHub Pages preview).
3. If both fail, the guest sees "send your booking by email instead" (pre-filled).

## Safety built in

- The recipient (`ailovetravelandtours26@gmail.com`) is fixed in `lib/config.php`. It's
  never taken from the request, so nobody can use the script to email anyone else.
- Only this website's own pages may post (Origin check). Each visitor can send 5 forms per
  10 minutes. Size and field limits apply. A hidden "botcheck" trap field catches bots.
- Subjects and labels are stripped to one line, so extra email headers can't be injected.
  Everything in the email is HTML-escaped.
- The mailbox password lives outside `public_html` and never in Git.

## Setup on Hostinger (once, for reliable delivery)

Without this step the script still works with PHP's `mail()`, but Gmail may put those
emails in spam.

1. In **hPanel → Emails**, create a mailbox, e.g. `website@ailovetravelandtours.com`.
2. Copy `form-mail-config.example.php` and fill in that mailbox's address and password.
3. In **hPanel → Files → File Manager**, go **one folder above `public_html`**
   (`/domains/ailovetravelandtours.com/`). Upload the file there as `form-mail-config.php`.
   Never put it inside `public_html`, and never commit it.
4. Send a test booking from the live website and check the inbox, including spam the first time.

To change the recipient address, edit `RECIPIENT` in `api/lib/config.php` and deploy.

## Testing on your computer

`npm run dev` runs this backend automatically. To really send mail from your computer,
copy `form-mail-config.example.php` to `website/backend/form-mail-config.php` (git-ignored) and
fill in the same mailbox as on Hostinger. Without it, Windows has no mail server, so the
backend answers "couldn't send" and the form falls back to FormSubmit.

To run it on its own: `php -S 127.0.0.1:8099 -t backend`, then POST JSON to
`http://127.0.0.1:8099/api/send-form.php`. `AILOVE_FORM_MAIL_CONFIG` can point at any
config file, e.g. one for a local test SMTP server (`'secure' => 'none'`).
