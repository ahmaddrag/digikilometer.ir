<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Support\Validator;

final class PageController extends Controller
{
    public function show(string $slug): void
    {
        $pages = require BASE_PATH . '/config/pages.php';
        $page = $pages[$slug] ?? null;
        if (!$page) {
            abort(404, 'صفحه مورد نظر یافت نشد.');
        }

        $this->view('page', [
            'title' => $page['title'] . ' | دیجی کیلومتر',
            'metaDescription' => $page['description'] ?? config('description'),
            'canonical' => url('/page/' . $slug),
            'page' => $page,
            'slug' => $slug,
            'breadcrumbs' => [
                ['label' => 'خانه', 'url' => '/'],
                ['label' => $page['title'], 'url' => null],
            ],
        ]);
    }

    public function contact(): void
    {
        $data = [
            'name' => (string) input('name'),
            'email' => (string) input('email'),
            'message' => (string) input('message'),
        ];

        $errors = Validator::validate($data, [
            'name' => 'required|min:3|max:120',
            'email' => 'required|email',
            'message' => 'required|min:10|max:1000',
        ]);

        if ($errors !== []) {
            with_errors($errors);
            remember_old($data);
            flash_error('پیام ارسال نشد. لطفاً فرم را کامل کنید.');
            $this->redirect('/page/contact');
        }

        error_log('[contact] ' . $data['name'] . ' <' . $data['email'] . '>: ' . $data['message']);
        flash_success('پیام شما دریافت شد. کارشناسان ما در اولین فرصت پاسخ می‌دهند.');
        $this->redirect('/page/contact');
    }
}
