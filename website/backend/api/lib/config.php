<?php
/* Settings for the form sender. The mailbox password is stored separately, see mailConfig. */

declare(strict_types=1);

/* Every form is sent to this address. It is never read from the request, which prevents misuse as a spam relay. */
const RECIPIENT = 'ailovetravelandtours26@gmail.com';
const SITE_NAME = 'AiLove Travel & Tours website';

const MAX_BODY_BYTES = 32768;
const MAX_FIELDS = 60;
const MAX_LABEL_LENGTH = 100;
const MAX_VALUE_LENGTH = 5000;
const MAX_SUBJECT_LENGTH = 200;

/* Maximum number of submissions per visitor within the time window. */
const RATE_LIMIT_COUNT = 5;
const RATE_LIMIT_WINDOW_SECONDS = 600;

/*
  Private mailbox settings, stored outside public_html so they can never be downloaded:
  /domains/<domain>/form-mail-config.php (three folders above public_html/api/lib).
  Copy website/backend/form-mail-config.example.php to that location and fill it in.

  @return array{host: string, port?: int, secure?: string, username: string, password: string, from: string}|null
*/
function mailConfig(): ?array
{
    $path = getenv('AILOVE_FORM_MAIL_CONFIG') ?: dirname(__DIR__, 3) . '/form-mail-config.php';
    if (!is_file($path)) return null;
    $config = require $path;
    return is_array($config) && !empty($config['host']) ? $config : null;
}
