<?php
// Receives the contact form and emails it. Needs contact-config.php beside it (see README).
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function answer(int $status, array $body): void {
  http_response_code($status);
  echo json_encode($body);
  exit;
}
function field(string $name, int $max, bool $lines = false): string {
  $v = $_POST[$name] ?? '';
  if (!is_string($v) || !preg_match('//u', $v)) return '';
  $v = str_replace("\r\n", "\n", $v);
  $v = preg_replace($lines ? '/[^\P{C}\n\x{200C}\x{200D}]/u' : '/[^\P{C}\x{200C}\x{200D}]+/u', ' ', $v);
  $v = trim($v);
  return preg_match('/^.{0,' . $max . '}/us', $v, $m) ? $m[0] : '';
}
$h = fn (string $s): string => htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$word = fn (string $s): string => '=?UTF-8?B?' . base64_encode($s) . '?=';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') answer(405, ['ok' => false, 'error' => 'method']);
$origin = parse_url($_SERVER['HTTP_ORIGIN'] ?? '', PHP_URL_HOST);
$host = preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? '');
if ($origin && strcasecmp($origin, $host) !== 0) answer(403, ['ok' => false, 'error' => 'origin']);
if (field('website', 200) !== '') answer(200, ['ok' => true]); // a hidden box that only robots fill

$config = is_file(__DIR__ . '/contact-config.php') ? require __DIR__ . '/contact-config.php' : [];
$to = $config['to'] ?? '';
if (!filter_var($to, FILTER_VALIDATE_EMAIL)) answer(500, ['ok' => false, 'error' => 'setup']);

$name = field('name', 80);
$mobile = field('mobile', 20);
$email = field('email', 120);
$dairy = field('dairy', 120);
$message = field('message', 2000, true);
$farmers = ['small' => 'Up to 50', 'middle' => '50 to 200', 'large' => 'More than 200'][field('farmers', 10)] ?? '';
$digits = preg_replace('/\D/', '', $mobile);
$wrong = [];
if ($name === '') $wrong[] = 'name';
if (strlen($digits) < 10 || strlen($digits) > 13) $wrong[] = 'mobile';
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) $wrong[] = 'email';
if ($wrong) answer(422, ['ok' => false, 'error' => 'fields', 'fields' => $wrong]);

// At most five messages an hour from one connection. Only times are kept, under a scrambled name.
$log = sys_get_temp_dir() . '/ds-' . hash('sha256', __DIR__ . ($_SERVER['REMOTE_ADDR'] ?? '')) . '.json';
$times = array_values(array_filter((array) json_decode((string) @file_get_contents($log), true), fn ($t) => is_int($t) && $t > time() - 3600));
if (count($times) >= 5) answer(429, ['ok' => false, 'error' => 'busy']);

$full = strlen($digits) === 10 ? '91' . $digits : (strlen($digits) === 11 && $digits[0] === '0' ? '91' . substr($digits, 1) : $digits);
$when = (new DateTime('now', new DateTimeZone('Asia/Kolkata')))->format('d M Y, h:i A') . ' IST';
$rows = array_filter([
  'Name' => $name, 'Mobile' => '+' . $full, 'Email' => $email, 'Dairy or village' => $dairy,
  'Farmers' => $farmers, 'Page language' => field('lang', 2) === 'mr' ? 'Marathi' : 'English', 'Received' => $when,
], fn ($v) => $v !== '');

$plain = "New enquiry from the DoodhSathi website\n\n";
$table = '';
foreach ($rows as $label => $value) {
  $plain .= str_pad($label . ':', 19) . $value . "\n";
  $table .= '<tr><td style="padding:11px 16px 11px 0;border-bottom:1px solid #e3eaf0;color:#5a6b7a;white-space:nowrap;vertical-align:top">' . $h($label)
    . '</td><td style="padding:11px 0;border-bottom:1px solid #e3eaf0;color:#06192c;font-weight:600">' . $h($value) . '</td></tr>';
}
$note = '';
if ($message !== '') {
  $plain .= "\nMessage:\n" . $message . "\n";
  $note = '<p style="margin:24px 0 8px;color:#5a6b7a">Message</p><div style="background:#f1f6fa;border-radius:10px;padding:16px;color:#06192c;line-height:1.55">' . nl2br($h($message)) . '</div>';
}
$button = 'display:inline-block;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:700;margin:0 8px 8px 0;';
$html = '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body style="margin:0;background:#e9f1f7;padding:24px 12px;font-family:Arial,\'Noto Sans Devanagari\',sans-serif;font-size:16px">'
  . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px;overflow:hidden;text-align:left">'
  . '<tr><td style="background:#1673d1;color:#ffffff;padding:22px 28px"><div style="font-size:22px;font-weight:700">DoodhSathi</div><div style="margin-top:4px">New enquiry from the website</div></td></tr>'
  . '<tr><td style="padding:16px 28px 28px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:16px">' . $table . '</table>' . $note
  . '<div style="margin-top:26px"><a href="tel:+' . $full . '" style="' . $button . 'background:#06192c;color:#ffffff">Call</a>'
  . '<a href="https://wa.me/' . $full . '" style="' . $button . 'background:#1f8f4e;color:#ffffff">WhatsApp</a></div></td></tr></table></td></tr></table></body></html>';

$site = preg_replace('/^www\./', '', preg_replace('/[^a-z0-9.-]/i', '', $_SERVER['SERVER_NAME'] ?? 'localhost'));
$from = filter_var($config['from'] ?? '', FILTER_VALIDATE_EMAIL) ?: 'no-reply@' . $site;
$edge = 'ds' . bin2hex(random_bytes(12));
$part = fn (string $type, string $body): string => "--$edge\r\nContent-Type: $type; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($body)) . "\r\n";
$headers = ['From' => $word('DoodhSathi website') . " <$from>", 'MIME-Version' => '1.0', 'Content-Type' => "multipart/alternative; boundary=\"$edge\""];
if ($email !== '') $headers['Reply-To'] = $email;
preg_match('/^.{0,40}/us', $name . ($dairy !== '' ? ', ' . $dairy : ''), $short);

if (!@mail($to, $word('Enquiry: ' . $short[0]), $part('text/plain', $plain) . $part('text/html', $html) . "--$edge--\r\n", $headers)) answer(502, ['ok' => false, 'error' => 'mail']);
$times[] = time();
@file_put_contents($log, json_encode($times), LOCK_EX);
answer(200, ['ok' => true]);
