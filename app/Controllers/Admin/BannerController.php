<?php
declare(strict_types=1);

namespace App\Controllers\Admin;

use App\Controllers\Controller;
use App\Database;
use App\Support\Uploader;

final class BannerController extends Controller
{
    public function index(): void
    {
        $this->view('admin/content/banners', [
            'title' => 'مدیریت بنرها | دیجی کیلومتر',
            'banners' => Database::all('SELECT * FROM banners ORDER BY sort_order ASC, id ASC'),
            'section' => 'banners',
        ], 'admin');
    }

    public function store(): void
    {
        $data = $this->payload();
        $this->validateOrBack($data, ['title' => 'required|min:3|max:200'], '/admin/banners');

        try {
            $image = Uploader::image($_FILES['image'] ?? [], 'banners');
        } catch (\RuntimeException $e) {
            flash_error($e->getMessage());
            $this->redirect('/admin/banners');
        }

        if (!$image && $data['image'] === '') {
            flash_error('برای بنر جدید، تصویر بارگذاری کنید یا مسیر تصویر را وارد نمایید.');
            $this->redirect('/admin/banners');
        }
        $data['image'] = $image ?: $data['image'];

        Database::insert('banners', $data);
        flash_success('بنر ایجاد شد.');
        $this->redirect('/admin/banners');
    }

    public function update(string $id): void
    {
        $banner = Database::one('SELECT * FROM banners WHERE id = ?', [(int) $id]);
        if (!$banner) {
            abort(404, 'بنر یافت نشد.');
        }

        $data = $this->payload();
        $this->validateOrBack($data, ['title' => 'required|min:3|max:200'], '/admin/banners');

        try {
            $image = Uploader::image($_FILES['image'] ?? [], 'banners');
        } catch (\RuntimeException $e) {
            flash_error($e->getMessage());
            $this->redirect('/admin/banners');
        }

        $data['image'] = $image ?: ($data['image'] !== '' ? $data['image'] : $banner['image']);
        Database::update('banners', $data, 'id = ?', [(int) $id]);
        flash_success('بنر به‌روزرسانی شد.');
        $this->redirect('/admin/banners');
    }

    public function destroy(string $id): void
    {
        Database::query('DELETE FROM banners WHERE id = ?', [(int) $id]);
        flash_success('بنر حذف شد.');
        $this->redirect('/admin/banners');
    }

    private function payload(): array
    {
        $position = (string) input('position', 'home_mid');

        return [
            'title' => trim((string) input('title')),
            'subtitle' => trim((string) input('subtitle')) ?: null,
            'image' => trim((string) input('image_path')),
            'link' => trim((string) input('link')) ?: null,
            'position' => in_array($position, ['home_mid', 'home_bottom'], true) ? $position : 'home_mid',
            'is_active' => !empty($_POST['is_active']) ? 1 : 0,
            'sort_order' => (int) en_digits((string) input('sort_order', '0')),
        ];
    }
}
