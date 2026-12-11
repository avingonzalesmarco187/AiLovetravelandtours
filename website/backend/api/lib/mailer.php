<?php
/* Builds the email and sends it through the Hostinger mailbox (SMTP), or through PHP's mail() when no mailbox is configured. */

declare(strict_types=1);

function encodeHeader(string $text): string
{
    return '=?UTF-8?B?' . base64_encode($text) . '?=';
}

/*
  The complete email: headers, a plain text part and an HTML table, similar to FormSubmit's table emails.

  @param list<array{0: string, 1: string}> $fields
*/
function buildMessage(string $subject, array $fields, string $from, ?string $replyTo): string
{
    $escape = static fn (string $text) => htmlspecialchars($text, ENT_QUOTES, 'UTF-8');
    $boundary = 'ailove-' . bin2hex(random_bytes(12));
    $text = '';
    $rows = '';
    foreach ($fields as [$label, $value]) {
        $text .= "$label: $value\n";
        $rows .= '<tr><th style="text-align:left;vertical-align:top;padding:8px 12px;background:#f7f1e3;border:1px solid #e4d8b8;white-space:nowrap">'
            . $escape($label) . '</th><td style="padding:8px 12px;border:1px solid #e4d8b8">'
            . nl2br($escape($value)) . '</td></tr>';
    }
    $html = '<div style="font-family:Arial,sans-serif;font-size:14px;color:#222">'
        . '<h2 style="color:#a8862a;margin:0 0 12px">' . $escape($subject) . '</h2>'
        . '<table style="border-collapse:collapse">' . $rows . '</table>'
        . '<p style="color:#888;font-size:12px">Sent from the ' . $escape(SITE_NAME) . '.</p></div>';

    $domain = preg_replace('/^.*@/', '', $from) ?: 'localhost';
    $headers = [
        'Date: ' . date(DATE_RFC2822),
        'From: ' . encodeHeader(SITE_NAME) . " <$from>",
        'To: <' . RECIPIENT . '>',
        'Subject: ' . encodeHeader($subject),
        'Message-ID: <' . bin2hex(random_bytes(16)) . "@$domain>",
        'MIME-Version: 1.0',
        "Content-Type: multipart/alternative; boundary=\"$boundary\"",
    ];
    if ($replyTo !== null) $headers[] = "Reply-To: <$replyTo>";

    return implode("\r\n", $headers) . "\r\n\r\n"
        . "--$boundary\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode($text)) . "\r\n"
        . "--$boundary\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode($html)) . "\r\n"
        . "--$boundary--\r\n";
}

/* @param resource $socket */
function smtpExpect($socket, int $code): void
{
    $reply = '';
    while (($line = fgets($socket, 1024)) !== false) {
        $reply .= $line;
        /* In multi-line replies every line starts with "250-" except the last, which starts with "250 ". */
        if (strlen($line) < 4 || $line[3] !== '-') break;
    }
    if ((int) substr($reply, 0, 3) !== $code) {
        throw new RuntimeException("SMTP: expected $code, got " . trim(substr($reply, 0, 120)));
    }
}

/* @param resource $socket */
function smtpCommand($socket, string $command, int $code): void
{
    fwrite($socket, $command . "\r\n");
    smtpExpect($socket, $code);
}

/* Sends through a mailbox. On Hostinger this is smtp.hostinger.com, port 465, with SSL. */
function sendWithSmtp(array $config, string $message): void
{
    $isSsl = ($config['secure'] ?? 'ssl') === 'ssl';
    $address = ($isSsl ? 'ssl://' : 'tcp://') . $config['host'] . ':' . (int) ($config['port'] ?? 465);
    $socket = @stream_socket_client($address, $errorCode, $errorText, 15);
    if ($socket === false) throw new RuntimeException("SMTP connect failed: $errorText");
    stream_set_timeout($socket, 15);
    try {
        smtpExpect($socket, 220);
        smtpCommand($socket, 'EHLO ' . (gethostname() ?: 'localhost'), 250);
        smtpCommand($socket, 'AUTH LOGIN', 334);
        smtpCommand($socket, base64_encode((string) $config['username']), 334);
        smtpCommand($socket, base64_encode((string) $config['password']), 235);
        smtpCommand($socket, 'MAIL FROM:<' . $config['from'] . '>', 250);
        smtpCommand($socket, 'RCPT TO:<' . RECIPIENT . '>', 250);
        smtpCommand($socket, 'DATA', 354);
        /* A leading "." is doubled, otherwise the server would treat the line as the end of the message. */
        $body = preg_replace('/^\./m', '..', $message) ?? $message;
        smtpCommand($socket, rtrim($body, "\r\n") . "\r\n.", 250);
        fwrite($socket, "QUIT\r\n");
    } finally {
        fclose($socket);
    }
}

/* Fallback when no mailbox is configured. PHP's mail() works on Hostinger, but Gmail may classify the message as spam. */
function sendWithMailFunction(string $from, string $message): void
{
    [$headerBlock, $body] = explode("\r\n\r\n", $message, 2);
    preg_match('/^Subject: (.*)$/m', $headerBlock, $subject);
    $headers = array_filter(
        explode("\r\n", $headerBlock),
        static fn ($line) => !str_starts_with($line, 'To:') && !str_starts_with($line, 'Subject:'),
    );
    if (!mail(RECIPIENT, $subject[1] ?? '', $body, implode("\r\n", $headers), '-f' . $from)) {
        throw new RuntimeException('mail() failed');
    }
}
