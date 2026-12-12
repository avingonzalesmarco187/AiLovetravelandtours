<?php
/* Reads and validates the incoming form. */

declare(strict_types=1);

final class InvalidForm extends RuntimeException
{
}

/* A single line without control characters, safe to use in email headers and table labels. */
function cleanLine(string $text, int $maxLength): string
{
    $text = preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $text) ?? '';
    return mb_substr(trim($text), 0, $maxLength);
}

/* Keeps line breaks and tabs and removes all other control characters. */
function cleanText(string $text, int $maxLength): string
{
    $text = str_replace(["\r\n", "\r"], "\n", $text);
    $text = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]+/u', '', $text) ?? '';
    return mb_substr(trim($text), 0, $maxLength);
}

function requestHost(): string
{
    return strtolower(preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? '') ?? '');
}

/* Only pages on this site may post here. Browsers always send the Origin header with a POST request. */
function isSameSite(): bool
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin === '') return true;
    $originHost = strtolower((string) parse_url($origin, PHP_URL_HOST));
    $bare = static fn (string $host) => preg_replace('/^www\./', '', $host);
    return $originHost !== '' && $bare($originHost) === $bare(requestHost());
}

/*
  Converts the JSON body into a subject, sanitized fields and the guest's email address for Reply-To.

  @return array{subject: string, fields: list<array{0: string, 1: string}>, replyTo: ?string, isBot: bool}
*/
function parseForm(string $raw): array
{
    if (strlen($raw) > MAX_BODY_BYTES) throw new InvalidForm('The form is too long.');
    $request = json_decode($raw, true);
    if (!is_array($request)) throw new InvalidForm('Invalid form data.');

    /* Hidden field that only bots fill in. */
    $isBot = trim((string) ($request['botcheck'] ?? '')) !== '';

    $subject = cleanLine(is_string($request['subject'] ?? null) ? $request['subject'] : '', MAX_SUBJECT_LENGTH);
    $fieldsIn = $request['fields'] ?? null;
    if ($subject === '' || !is_array($fieldsIn) || count($fieldsIn) === 0 || count($fieldsIn) > MAX_FIELDS) {
        throw new InvalidForm('Invalid form data.');
    }

    $fields = [];
    $replyTo = null;
    foreach ($fieldsIn as $field) {
        if (!is_array($field) || !is_string($field[0] ?? null) || !is_string($field[1] ?? null)) {
            throw new InvalidForm('Invalid form data.');
        }
        $label = cleanLine($field[0], MAX_LABEL_LENGTH);
        if ($label === '') continue;
        $value = cleanText($field[1], MAX_VALUE_LENGTH);
        $fields[] = [$label, $value];
        /* Lets the business answer the guest directly with Reply. */
        if ($replyTo === null && stripos($label, 'email') !== false && filter_var($value, FILTER_VALIDATE_EMAIL)) {
            $replyTo = $value;
        }
    }
    if (count($fields) === 0) throw new InvalidForm('Invalid form data.');

    return ['subject' => $subject, 'fields' => $fields, 'replyTo' => $replyTo, 'isBot' => $isBot];
}
