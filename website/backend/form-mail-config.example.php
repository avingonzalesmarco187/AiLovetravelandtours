<?php
/*
  Mailbox settings for website/backend/api/send-form.php. Don't commit the filled in copy.

  On Hostinger the filled in copy goes outside public_html, here:
    /domains/ailovetravelandtours.com/form-mail-config.php
  In hPanel open Files, File Manager, go one folder up from public_html and upload or create it.

  Without this file we fall back to PHP's mail(). That works, but the mail might end up in spam.
*/
return [
    'host' => 'smtp.hostinger.com',
    'port' => 465,
    'secure' => 'ssl',
    /* A mailbox you make in hPanel under Emails, like website@ailovetravelandtours.com */
    'username' => 'website@ailovetravelandtours.com',
    'password' => 'the mailbox password',
    /* Use the same mailbox (or an alias), otherwise Gmail rejects it or sends it to spam. */
    'from' => 'website@ailovetravelandtours.com',
];
