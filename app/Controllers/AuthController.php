<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Database;
use App\Support\Validator;

final class AuthController extends Controller
{
    public function showLogin(): void
    {
        $this->view('auth/login', [
            'title' => 'ورود به حساب کاربری | دیجی کیلومتر',
            'metaDescription' => 'ورود به حساب کاربری دیجی کیلومتر.',
            'redirectTo' => $this->safeRedirect((string) ($_GET['redirect'] ?? '/account')),
        ]);
    }

    public function login(): void
    {
        $email = trim((string) input('email'));
        $password = (string) ($_POST['password'] ?? '');
        $redirectTo = $this->safeRedirect((string) input('redirect', '/account'));

        $errors = Validator::validate(
            ['email' => $email, 'password' => $password],
            ['email' => 'required|email', 'password' => 'required|min:6']
        );
        if ($errors !== []) {
            with_errors($errors);
            remember_old(['email' => $email, 'redirect' => $redirectTo]);
            flash_error('لطفاً اطلاعات ورود را کامل و صحیح وارد کنید.');
            $this->redirect('/login?redirect=' . urlencode($redirectTo));
        }

        $user = Database::one('SELECT * FROM users WHERE email = ?', [$email]);
        if (!$user || !password_verify($password, $user['password']) || !(int) $user['is_active']) {
            with_errors(['email' => 'ایمیل یا رمز عبور صحیح نیست.']);
            remember_old(['email' => $email, 'redirect' => $redirectTo]);
            flash_error('ایمیل یا رمز عبور صحیح نیست.');
            $this->redirect('/login?redirect=' . urlencode($redirectTo));
        }

        login_user($user);
        flash_success('خوش آمدید ' . $user['name'] . '!');
        $this->redirect(is_admin() ? '/admin' : $redirectTo);
    }

    public function showRegister(): void
    {
        $this->view('auth/register', [
            'title' => 'ثبت‌نام در دیجی کیلومتر',
            'metaDescription' => 'ساخت حساب کاربری در فروشگاه دیجی کیلومتر.',
        ]);
    }

    public function register(): void
    {
        $data = [
            'name' => trim((string) input('name')),
            'email' => trim((string) input('email')),
            'phone' => en_digits((string) input('phone')),
        ];
        $password = (string) ($_POST['password'] ?? '');
        $passwordConfirmation = (string) ($_POST['password_confirmation'] ?? '');

        $errors = Validator::validate($data + [
            'password' => $password,
            'password_confirmation' => $passwordConfirmation,
        ], [
            'name' => 'required|min:3|max:120',
            'email' => 'required|email|max:190',
            'phone' => 'required|mobile',
            'password' => 'required|min:6|confirmed',
        ]);

        if ($errors === [] && Database::one('SELECT id FROM users WHERE email = ?', [$data['email']])) {
            $errors['email'] = 'این ایمیل قبلاً ثبت شده است.';
        }

        if ($errors !== []) {
            with_errors($errors);
            remember_old($data);
            flash_error('ثبت‌نام انجام نشد. لطفاً خطاهای فرم را بررسی کنید.');
            $this->redirect('/register');
        }

        $userId = Database::insert('users', [
            'name' => $data['name'],
            'email' => $data['email'],
            'phone' => $data['phone'],
            'password' => password_hash($password, PASSWORD_BCRYPT),
            'role' => 'customer',
        ]);

        $user = Database::one('SELECT * FROM users WHERE id = ?', [$userId]);
        login_user($user);
        flash_success('حساب کاربری شما ساخته شد. خوش آمدید!');
        $this->redirect('/account');
    }

    public function logout(): void
    {
        logout_user();
        flash_success('از حساب کاربری خارج شدید.');
        $this->redirect('/');
    }

    private function safeRedirect(string $target): string
    {
        if ($target === '' || !str_starts_with($target, '/') || str_starts_with($target, '//')) {
            return '/account';
        }

        return $target;
    }
}
