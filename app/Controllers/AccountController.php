<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Database;
use App\Support\Validator;

final class AccountController extends Controller
{
    public function dashboard(): void
    {
        $user = auth_user();
        $userId = (int) $user['id'];

        $this->view('account/dashboard', [
            'title' => 'حساب کاربری | دیجی کیلومتر',
            'metaDescription' => 'پنل کاربری دیجی کیلومتر.',
            'user' => $user,
            'ordersCount' => (int) Database::value('SELECT COUNT(*) FROM orders WHERE user_id = ?', [$userId], 0),
            'wishlistCount' => (int) Database::value('SELECT COUNT(*) FROM wishlists WHERE user_id = ?', [$userId], 0),
            'addressesCount' => (int) Database::value('SELECT COUNT(*) FROM addresses WHERE user_id = ?', [$userId], 0),
            'recentOrders' => Database::all('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 3', [$userId]),
            'pendingReviews' => (int) Database::value("SELECT COUNT(*) FROM product_reviews WHERE user_id = ? AND status = 'pending'", [$userId], 0),
            'section' => 'dashboard',
        ], 'account');
    }

    public function updateProfile(): void
    {
        $user = auth_user();
        $data = [
            'name' => trim((string) input('name')),
            'email' => trim((string) input('email')),
            'phone' => en_digits((string) input('phone')),
        ];

        $errors = Validator::validate($data, [
            'name' => 'required|min:3|max:120',
            'email' => 'required|email|max:190',
            'phone' => 'required|mobile',
        ]);

        if ($errors === []) {
            $existing = Database::one('SELECT id FROM users WHERE email = ? AND id <> ?', [$data['email'], (int) $user['id']]);
            if ($existing) {
                $errors['email'] = 'این ایمیل برای حساب دیگری ثبت شده است.';
            }
        }

        if ($errors !== []) {
            with_errors($errors);
            remember_old($data);
            flash_error('اطلاعات پروفایل ذخیره نشد.');
            $this->redirect('/account');
        }

        Database::update('users', $data, 'id = ?', [(int) $user['id']]);
        flash_success('اطلاعات پروفایل به‌روزرسانی شد.');
        $this->redirect('/account');
    }

    public function updatePassword(): void
    {
        $user = auth_user();
        $current = (string) ($_POST['current_password'] ?? '');
        $password = (string) ($_POST['password'] ?? '');
        $confirmation = (string) ($_POST['password_confirmation'] ?? '');

        $errors = Validator::validate([
            'current_password' => $current,
            'password' => $password,
            'password_confirmation' => $confirmation,
        ], [
            'current_password' => 'required|min:6',
            'password' => 'required|min:6|confirmed',
        ]);

        if ($errors === [] && !password_verify($current, $user['password'])) {
            $errors['current_password'] = 'رمز عبور فعلی صحیح نیست.';
        }

        if ($errors !== []) {
            with_errors($errors);
            flash_error('تغییر رمز عبور انجام نشد.');
            $this->redirect('/account');
        }

        Database::update('users', ['password' => password_hash($password, PASSWORD_BCRYPT)], 'id = ?', [(int) $user['id']]);
        flash_success('رمز عبور شما تغییر کرد.');
        $this->redirect('/account');
    }
}
