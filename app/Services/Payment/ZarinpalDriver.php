<?php
declare(strict_types=1);

namespace App\Services\Payment;

/**
 * درایور زرین‌پال — پیاده‌سازی واقعی درگاه نیازمند مرچنت‌کد و تأیید بانکی است.
 * این کلاس عمداً در حالت «آماده اتصال» است و هرگز پرداخت موفق جعلی برنمی‌گرداند.
 */
final class ZarinpalDriver
{
    private const REQUEST_URL = 'https://payment.zarinpal.com/pg/v4/payment/request.json';
    private const VERIFY_URL = 'https://payment.zarinpal.com/pg/v4/payment/verify.json';

    public function __construct(private string $merchantId)
    {
    }

    /** @return array{paid: bool, ref: ?string, message: string} */
    public function verify(array $order): array
    {
        // پیاده‌سازی اتصال واقعی پس از دریافت مرچنت‌کد و callback نهایی انجام می‌شود.
        // برای جلوگیری از ثبت پرداخت جعلی، در این نسخه فقط خطا برمی‌گردانیم.
        return [
            'paid' => false,
            'ref' => null,
            'message' => 'اتصال به درگاه زرین‌پال در این نسخه فعال نیست. لطفاً از حالت پرداخت آزمایشی استفاده کنید یا مرچنت‌کد را تنظیم نمایید.',
        ];
    }
}
