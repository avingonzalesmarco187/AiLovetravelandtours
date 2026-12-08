<?php
/**
 * Mailbox settings for backend/api/send-form.php. NEVER commit the filled-in copy.
 *
 * On Hostinger, put the filled-in copy OUTSIDE public_html, at:
 *   /domains/ailovetravelandtours.com/form-mail-config.php
 * (hPanel → Files → File Manager → go one folder up from public_html → upload/create it).
 *
 * Without this file the sender uses PHP's mail(), which works but may land in spam.
 */
return [
    'host' => 'smtp.hostinger.com',
    'port' => 465,
    'secure' => 'ssl',
    // A mailbox you create in hPanel → Emails, e.g. website@ailovetravelandtours.com
    'username' => 'website@ailovetravelandtours.com',
    'password' => 'the mailbox password',
    // Must be the same mailbox (or an alias of it), or Gmail will reject or spam-file the mail.
    'from' => 'website@ailovetravelandtours.com',
];
