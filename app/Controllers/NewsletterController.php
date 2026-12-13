<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Database;
use App\Support\Validator;

final class NewsletterController extends Controller
{
    public function subscribe(): void
    {
        $email = trim((string) input('email'));
        $errors = Validator::validate(['email' => $email], ['email' => 'required|email|max:190']);

        $isAjax = ($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') === 'XMLHttpRequest' || !empty($_POST['ajax']);

        if ($errors !== []) {
            if ($isAjax) {
                $this->json(['ok' => false, 'message' => $errors['email']], 422);
            }
            flash_error($errors['email']);
            $this->redirect($_SERVER['HTTP_REFERER'] ?? '/');
        }

        Database::query('INSERT IGNORE INTO newsletter_subscribers (email) VALUES (?)', [$email]);
        $message = 'ایمیل شما در خبرنامه دیجی کیلومتر ثبت شد.';

        if ($isAjax) {
            $this->json(['ok' => true, 'message' => $message]);
        }

        flash_success($message);
        $this->redirect($_SERVER['HTTP_REFERER'] ?? '/');
    }
}
