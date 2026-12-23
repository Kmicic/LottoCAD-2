<?php
declare(strict_types=1);

// ===================== KONFIGURACJA =====================
// Adresy i nazwa nadawcy są w kontakt-config.php (wzór: kontakt-config.example.php).
const USTAW_KOPERTE  = true;                     // false, jeśli hosting blokuje parametr -f
const MIN_ZNAKOW     = 20;                       // najkrótsza wiadomość
const MAX_ZNAKOW     = 5000;                     // najdłuższa wiadomość
const MIN_SEKUND     = 3;                        // szybsze wysłanie uznajemy za automat
const KATEGORIE = [
    'rozwoj'  => 'Propozycja rozwoju',
    'skrypt'  => 'Pomysł na skrypt',
    'pytanie' => 'Pytanie lub premiera',
];
// ========================================================

ini_set('display_errors', '0');

const SUKCES = 'Dziękujemy, wiadomość została wysłana. Odpiszemy na podany adres.';

/** Kończy skrypt: JSON dla main.js, przekierowanie dla zwykłego formularza. */
function odpowiedz(bool $ok, string $komunikat, int $kod = 200, string $pole = ''): void
{
    if (str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json')) {
        http_response_code($kod);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        echo json_encode(['ok' => $ok, 'komunikat' => $komunikat, 'pole' => $pole], JSON_UNESCAPED_UNICODE);
    } else {
        header('Location: kontakt.html?status=' . ($ok ? 'ok#wyslano' : 'error#blad'), true, 303);
    }
    exit;
}

/** Pole formularza jako tekst; tablice i błędne UTF-8 traktujemy jak brak wartości. */
function pole(string $nazwa): string
{
    $wartosc = $_POST[$nazwa] ?? '';
    return is_string($wartosc) && preg_match('//u', $wartosc) ? trim($wartosc) : '';
}

/** Jednowierszowe pole do nagłówka: bez \r, \n i innych znaków sterujących. */
function poleNaglowka(string $nazwa): string
{
    return trim((string) preg_replace('/[\x00-\x1F\x7F]+/', '', pole($nazwa)));
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Location: kontakt.html', true, 303);
    exit;
}

// Pułapka na boty: udajemy sukces i niczego nie wysyłamy.
if (($_POST['website_url'] ?? '') !== '') {
    odpowiedz(true, SUKCES);
}

/** Błąd ustawień: szczegóły tylko w dzienniku serwera. */
function bladKonfiguracji(string $powod): void
{
    error_log('kontakt.php: ' . $powod);
    odpowiedz(false, 'Formularz jest chwilowo niedostępny.', 500);
}

if (!is_file(__DIR__ . '/kontakt-config.php')) {
    bladKonfiguracji('brak pliku kontakt-config.php; utwórz go na podstawie kontakt-config.example.php');
}
$config = require __DIR__ . '/kontakt-config.php';
$adresDocelowy = is_array($config) ? ($config['adres_docelowy'] ?? '') : '';
$adresNadawcy  = is_array($config) ? ($config['adres_nadawcy'] ?? '') : '';
$nazwaNadawcy  = is_array($config) ? ($config['nazwa_nadawcy'] ?? '') : '';

if (filter_var($adresDocelowy, FILTER_VALIDATE_EMAIL) === false
    || filter_var($adresNadawcy, FILTER_VALIDATE_EMAIL) === false) {
    bladKonfiguracji('uzupełnij adres_docelowy i adres_nadawcy w kontakt-config.php');
}
if (!extension_loaded('mbstring')) {
    bladKonfiguracji('brak rozszerzenia mbstring');
}
mb_internal_encoding('UTF-8');

$kategoria = pole('kategoria');
$imie      = poleNaglowka('imie');
$email     = poleNaglowka('email');
$wiadomosc = str_replace(["\r\n", "\r"], "\n", pole('wiadomosc'));
$czas      = pole('czas'); // dodaje go main.js; bez JavaScriptu pole nie istnieje

if (!isset(KATEGORIE[$kategoria])) {
    odpowiedz(false, 'Wybierz, czego dotyczy wiadomość.', 422, 'kategoria');
}
if ($imie === '' || mb_strlen($imie) > 60) {
    odpowiedz(false, 'Podaj imię lub pseudonim (do 60 znaków).', 422, 'imie');
}
if (strlen($email) > 120 || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
    odpowiedz(false, 'Sprawdź adres e-mail, bo wygląda na niepoprawny.', 422, 'email');
}
if (mb_strlen($wiadomosc) < MIN_ZNAKOW) {
    odpowiedz(false, 'Napisz trochę więcej, co najmniej ' . MIN_ZNAKOW . ' znaków.', 422, 'wiadomosc');
}
if (mb_strlen($wiadomosc) > MAX_ZNAKOW) {
    odpowiedz(false, 'Wiadomość jest za długa. Limit to ' . MAX_ZNAKOW . ' znaków.', 422, 'wiadomosc');
}
if ($czas !== '' && (int) $czas < MIN_SEKUND) {
    odpowiedz(false, 'To było bardzo szybko. Odczekaj chwilę i wyślij ponownie.', 422);
}

$temat = mb_encode_mimeheader('[LottoCAD2] ' . KATEGORIE[$kategoria] . ': ' . $imie, 'UTF-8', 'B', "\r\n", 9);
$tresc = 'Kategoria: ' . KATEGORIE[$kategoria] . "\n"
    . "Od: $imie\n"
    . "E-mail: $email\n\n"
    . "$wiadomosc\n";

$naglowki = [
    'From'                      => mb_encode_mimeheader($nazwaNadawcy, 'UTF-8', 'B') . ' <' . $adresNadawcy . '>',
    'Reply-To'                  => $email,
    'MIME-Version'              => '1.0',
    'Content-Type'              => 'text/plain; charset=UTF-8',
    'Content-Transfer-Encoding' => 'base64',
];

$wyslano = mail(
    $adresDocelowy,
    $temat,
    chunk_split(base64_encode(str_replace("\n", "\r\n", $tresc))),
    $naglowki,
    USTAW_KOPERTE ? '-f' . $adresNadawcy : ''
);

if (!$wyslano) {
    error_log('kontakt.php: funkcja mail() zwróciła błąd');
    odpowiedz(false, 'Serwer nie przyjął wiadomości. Spróbuj ponownie później.', 500);
}
odpowiedz(true, SUKCES);
