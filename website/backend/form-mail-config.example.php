<?php
/*
  Mailbox settings for website/backend/api/send-form.php. Never commit the completed copy.

  On Hostinger, place the completed copy outside public_html:
    /domains/ailovetravelandtours.com/form-mail-config.php
  In hPanel, open Files, then File Manager, go one folder above public_html and upload or create it.

  Without this file the sender falls back to PHP's mail(), which works but may be classified as spam.
*/
return [
    'host' => 'smtp.hostinger.com',
    'port' => 465,
    'secure' => 'ssl',
    /* A mailbox created in hPanel under Emails, for example website@ailovetravelandtours.com */
    'username' => 'website@ailovetravelandtours.com',
    'password' => 'the mailbox password',
    /* Must be the same mailbox (or one of its aliases), otherwise Gmail rejects the message or marks it as spam. */
    'from' => 'website@ailovetravelandtours.com',
];
