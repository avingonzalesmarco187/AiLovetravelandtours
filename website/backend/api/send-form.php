<?php
/*
  Emails the website's booking form to AiLove Travel & Tours.
  Served on Hostinger at /api/send-form.php; the deploy workflow copies it there.

  Request (JSON):   { "subject": "...", "fields": [["Label", "Value"], ...], "botcheck": "" }
  Response (JSON):  { "success": true }  or  { "success": false, "message": "..." }

  Setup and testing instructions: website/backend/README.md.
*/

declare(strict_types=1);

require __DIR__ . '/lib/config.php';
require __DIR__ . '/lib/request.php';
require __DIR__ . '/lib/rateLimit.php';
require __DIR__ . '/lib/mailer.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function respond(int $status, bool $success, string $message = ''): never
{
    http_response_code($status);
    echo json_encode($success ? ['success' => true] : ['success' => false, 'message' => $message]);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') respond(405, false, 'Use POST.');
if (!isSameSite()) respond(403, false, 'Not allowed.');

try {
    $form = parseForm((string) file_get_contents('php://input', false, null, 0, MAX_BODY_BYTES + 1));
} catch (InvalidForm $error) {
    respond(400, false, $error->getMessage());
}

/* Report success to bots so they do not retry. */
if ($form['isBot']) respond(200, true);

if (isRateLimited($_SERVER['REMOTE_ADDR'] ?? 'unknown')) {
    respond(429, false, 'Too many messages. Please wait a few minutes and try again.');
}

$config = mailConfig();
$from = $config['from'] ?? 'noreply@' . (preg_replace('/^www\./', '', requestHost()) ?: 'localhost');

try {
    $message = buildMessage($form['subject'], $form['fields'], $from, $form['replyTo']);
    if ($config !== null) sendWithSmtp($config, $message);
    else sendWithMailFunction($from, $message);
    respond(200, true);
} catch (Throwable $error) {
    error_log('send-form.php: ' . $error->getMessage());
    respond(502, false, "We couldn't send your message right now.");
}
