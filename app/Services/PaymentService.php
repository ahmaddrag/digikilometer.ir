<?php
declare(strict_types=1);

namespace App\Services;

use App\Database;
use App\Services\Payment\ZarinpalDriver;

/**
 * سرویس پرداخت مستقل از درگاه.
 * در حالت تست هیچ پرداخت واقعی انجام نمی‌شود و سفارش با برچسب «پرداخت آزمایشی» ثبت می‌شود.
 */
final class PaymentService
{
    public static function driver(): string
    {
        return (string) config('payment.driver', 'test');
    }

    public static function testMode(): bool
    {
        return (bool) config('payment.test_mode', true) || self::driver() === 'test';
    }

    /** آدرس صفحه پرداخت برای یک سفارش */
    public static function startUrl(array $order): string
    {
        return '/checkout/pay/' . $order['code'];
    }

    /**
     * تأیید پرداخت. در حالت تست فقط سفارش را پرداخت‌شده علامت می‌زند.
     *
     * @return array{paid: bool, ref: ?string, message: string}
     */
    public static function verify(array $order): array
    {
        if (self::driver() === 'zarinpal') {
            $merchantId = (string) config('payment.zarinpal_merchant_id', '');
            if ($merchantId === '') {
                return [
                    'paid' => false,
                    'ref' => null,
                    'message' => 'درگاه زرین‌پال پیکربندی نشده است. مرچنت‌کد را در تنظیمات وارد کنید.',
                ];
            }
            $driver = new ZarinpalDriver($merchantId);

            return $driver->verify($order);
        }

        $ref = 'TEST-' . strtoupper(substr(bin2hex(random_bytes(4)), 0, 8));

        Database::update('orders', [
            'payment_status' => 'paid',
            'status' => 'processing',
            'payment_ref' => $ref,
            'paid_at' => date('Y-m-d H:i:s'),
        ], 'id = ?', [(int) $order['id']]);

        return [
            'paid' => true,
            'ref' => $ref,
            'message' => 'پرداخت آزمایشی با موفقیت ثبت شد. هیچ مبلغی از حساب شما کسر نشده است.',
        ];
    }
}
