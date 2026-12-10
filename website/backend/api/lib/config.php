<?php
/* Settings for the form sender. The mailbox password isn't in here, see mailConfig. */

declare(strict_types=1);

/* Every form goes to this address. It never comes from the request, so nobody can use us to spam. */
const RECIPIENT = 'ailovetravelandtours26@gmail.com';
const SITE_NAME = 'AiLove Travel & Tours website';

const MAX_BODY_BYTES = 32768;
const MAX_FIELDS = 60;
const MAX_LABEL_LENGTH = 100;
const MAX_VALUE_LENGTH = 5000;
const MAX_SUBJECT_LENGTH = 200;

/* Max sends per visitor in the time window. */
const RATE_LIMIT_COUNT = 5;
const RATE_LIMIT_WINDOW_SECONDS = 600;

/*
  Private mailbox settings. They live outside public_html so nobody can download them:
  /domains/<domain>/form-mail-config.php (three folders up from public_html/api/lib).
  Copy website/backend/form-mail-config.example.php there and fill it in.

  @return array{host: string, port?: int, secure?: string, username: string, password: string, from: string}|null
*/
function mailConfig(): ?array
{
    $path = getenv('AILOVE_FORM_MAIL_CONFIG') ?: dirname(__DIR__, 3) . '/form-mail-config.php';
    if (!is_file($path)) return null;
    $config = require $path;
    return is_array($config) && !empty($config['host']) ? $config : null;
}
