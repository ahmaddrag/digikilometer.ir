<?php
declare(strict_types=1);

namespace App\Controllers\Admin;

use App\Controllers\Controller;
use App\Database;

final class SubscriberController extends Controller
{
    public function index(): void
    {
        $this->view('admin/subscribers/index', [
            'title' => 'خبرنامه | دیجی کیلومتر',
            'subscribers' => Database::all('SELECT * FROM newsletter_subscribers ORDER BY created_at DESC'),
            'section' => 'subscribers',
        ], 'admin');
    }

    public function destroy(string $id): void
    {
        Database::query('DELETE FROM newsletter_subscribers WHERE id = ?', [(int) $id]);
        flash_success('ایمیل از خبرنامه حذف شد.');
        $this->redirect('/admin/subscribers');
    }
}
