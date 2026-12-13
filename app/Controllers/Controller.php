<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Support\Validator;

abstract class Controller
{
    protected function view(string $template, array $data = [], string $layout = 'app'): void
    {
        echo view($template, $data, $layout);
    }

    protected function json(mixed $data, int $status = 200): never
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($data, JSON_UNESCAPED_UNICODE);
        exit;
    }

    protected function redirect(string $path): never
    {
        redirect($path);
    }

    protected function back(): never
    {
        redirect($_SERVER['HTTP_REFERER'] ?? '/');
    }

    /**
     * اعتبارسنجی و در صورت خطا بازگشت به فرم با پیام‌ها.
     */
    protected function validateOrBack(array $data, array $rules, string $backPath): array
    {
        $errors = Validator::validate($data, $rules);
        if ($errors !== []) {
            with_errors($errors);
            remember_old($data);
            flash_error('لطفاً خطاهای فرم را برطرف کنید.');
            $this->redirect($backPath);
        }

        return $data;
    }

    protected function authorized(bool $condition, string $message = 'دسترسی غیرمجاز'): void
    {
        if (!$condition) {
            abort(403, $message);
        }
    }
}
