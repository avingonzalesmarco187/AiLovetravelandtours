<?php
/* Simple limit per visitor so nobody can flood the inbox through the form. */

declare(strict_types=1);

/* True if this visitor already sent RATE_LIMIT_COUNT forms in the window. We only store hashed IPs. */
function isRateLimited(string $visitor): bool
{
    $dir = sys_get_temp_dir() . '/ailove-form-limits';
    if (!is_dir($dir) && !@mkdir($dir, 0700, true)) return false;
    $handle = @fopen($dir . '/' . hash('sha256', $visitor . '|ailove'), 'c+');
    if ($handle === false) return false;

    $now = time();
    flock($handle, LOCK_EX);
    $times = json_decode(stream_get_contents($handle) ?: '[]', true);
    $recent = array_values(array_filter(
        is_array($times) ? $times : [],
        static fn ($time) => is_int($time) && $time > $now - RATE_LIMIT_WINDOW_SECONDS,
    ));
    $isLimited = count($recent) >= RATE_LIMIT_COUNT;
    if (!$isLimited) $recent[] = $now;
    ftruncate($handle, 0);
    rewind($handle);
    fwrite($handle, json_encode($recent));
    flock($handle, LOCK_UN);
    fclose($handle);
    return $isLimited;
}
