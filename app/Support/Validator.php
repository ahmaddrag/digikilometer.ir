<?php
declare(strict_types=1);

namespace App\Support;

/**
 * اعتبارسنجی سمت سرور با پیام‌های فارسی.
 */
final class Validator
{
    private const LABELS = [
        'name' => 'نام',
        'title' => 'عنوان',
        'email' => 'ایمیل',
        'phone' => 'شماره تماس',
        'password' => 'رمز عبور',
        'current_password' => 'رمز عبور فعلی',
        'province' => 'استان',
        'city' => 'شهر',
        'address' => 'نشانی',
        'postal_code' => 'کد پستی',
        'quantity' => 'تعداد',
        'price' => 'قیمت',
        'category_id' => 'دسته‌بندی',
        'sku' => 'کد کالا',
        'shipping_method' => 'روش ارسال',
        'payment_method' => 'روش پرداخت',
        'rating' => 'امتیاز',
        'body' => 'متن',
        'question' => 'پرسش',
        'subject' => 'موضوع',
        'message' => 'پیام',
        'slug' => 'نشانی یکتا',
        'image' => 'تصویر',
        'note' => 'یادداشت',
        'tracking_code' => 'کد رهگیری',
        'status' => 'وضعیت',
        'sort_order' => 'ترتیب نمایش',
        'year' => 'سال',
    ];

    public static function validate(array $data, array $rules): array
    {
        $errors = [];
        foreach ($rules as $field => $ruleSet) {
            $value = $data[$field] ?? null;
            $value = is_string($value) ? trim($value) : $value;
            $label = self::LABELS[$field] ?? $field;

            foreach (explode('|', $ruleSet) as $rule) {
                [$name, $param] = array_pad(explode(':', $rule, 2), 2, null);

                if ($name === 'required') {
                    if ($value === null || $value === '' || (is_array($value) && $value === [])) {
                        $errors[$field] = $label . ' الزامی است.';
                        break;
                    }
                    continue;
                }

                if ($value === null || $value === '') {
                    continue;
                }

                $message = match ($name) {
                    'email' => filter_var($value, FILTER_VALIDATE_EMAIL) ? null : $label . ' معتبر نیست.',
                    'mobile' => preg_match('/^09\d{9}$/', en_digits((string) $value)) ? null : $label . ' باید ۱۱ رقم و با ۰۹ شروع شود.',
                    'numeric' => is_numeric(en_digits((string) $value)) ? null : $label . ' باید عدد باشد.',
                    'integer' => preg_match('/^-?\d+$/', en_digits((string) $value)) ? null : $label . ' باید عدد صحیح باشد.',
                    'postal' => preg_match('/^\d{10}$/', en_digits((string) $value)) ? null : $label . ' باید ۱۰ رقم باشد.',
                    'min' => mb_strlen((string) $value) >= (int) $param ? null : $label . ' باید حداقل ' . fa_number((int) $param) . ' کاراکتر باشد.',
                    'max' => mb_strlen((string) $value) <= (int) $param ? null : $label . ' نباید بیشتر از ' . fa_number((int) $param) . ' کاراکتر باشد.',
                    'in' => in_array((string) $value, explode(',', (string) $param), true) ? null : $label . ' انتخاب‌شده معتبر نیست.',
                    'confirmed' => ((string) $value) === ((string) ($data[$field . '_confirmation'] ?? '')) ? null : 'تکرار ' . $label . ' مطابقت ندارد.',
                    'slug' => preg_match('/^[\p{L}\p{N}\-]+$/u', (string) $value) ? null : $label . ' فقط می‌تواند شامل حرف، رقم و خط تیره باشد.',
                    default => null,
                };

                if ($message !== null) {
                    $errors[$field] = $message;
                    break;
                }
            }
        }

        return $errors;
    }
}
