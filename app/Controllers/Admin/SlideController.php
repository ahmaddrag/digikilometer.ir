<?php
declare(strict_types=1);

namespace App\Controllers\Admin;

use App\Controllers\Controller;
use App\Database;
use App\Support\Uploader;
use App\Support\Validator;

final class SlideController extends Controller
{
    public function index(): void
    {
        $this->view('admin/content/slides', [
            'title' => 'مدیریت اسلایدها | دیجی کیلومتر',
            'slides' => Database::all('SELECT * FROM hero_slides ORDER BY sort_order ASC, id ASC'),
            'section' => 'slides',
        ], 'admin');
    }

    public function store(): void
    {
        $data = $this->payload();
        $this->validateOrBack($data, ['title' => 'required|min:3|max:200'], '/admin/slides');

        try {
            $image = Uploader::image($_FILES['image'] ?? [], 'slides');
        } catch (\RuntimeException $e) {
            flash_error($e->getMessage());
            $this->redirect('/admin/slides');
        }

        if (!$image && $data['image'] === '') {
            flash_error('برای اسلاید جدید، تصویر بارگذاری کنید یا مسیر تصویر را وارد نمایید.');
            $this->redirect('/admin/slides');
        }
        $data['image'] = $image ?: $data['image'];

        Database::insert('hero_slides', $data);
        flash_success('اسلاید ایجاد شد.');
        $this->redirect('/admin/slides');
    }

    public function update(string $id): void
    {
        $slide = Database::one('SELECT * FROM hero_slides WHERE id = ?', [(int) $id]);
        if (!$slide) {
            abort(404, 'اسلاید یافت نشد.');
        }

        $data = $this->payload();
        $this->validateOrBack($data, ['title' => 'required|min:3|max:200'], '/admin/slides');

        try {
            $image = Uploader::image($_FILES['image'] ?? [], 'slides');
        } catch (\RuntimeException $e) {
            flash_error($e->getMessage());
            $this->redirect('/admin/slides');
        }

        $data['image'] = $image ?: ($data['image'] !== '' ? $data['image'] : $slide['image']);
        Database::update('hero_slides', $data, 'id = ?', [(int) $id]);
        flash_success('اسلاید به‌روزرسانی شد.');
        $this->redirect('/admin/slides');
    }

    public function destroy(string $id): void
    {
        Database::query('DELETE FROM hero_slides WHERE id = ?', [(int) $id]);
        flash_success('اسلاید حذف شد.');
        $this->redirect('/admin/slides');
    }

    private function payload(): array
    {
        return [
            'title' => trim((string) input('title')),
            'subtitle' => trim((string) input('subtitle')) ?: null,
            'badge' => trim((string) input('badge')) ?: null,
            'image' => trim((string) input('image_path')),
            'link' => trim((string) input('link')) ?: null,
            'button_text' => trim((string) input('button_text')) ?: 'مشاهده محصولات',
            'is_active' => !empty($_POST['is_active']) ? 1 : 0,
            'sort_order' => (int) en_digits((string) input('sort_order', '0')),
        ];
    }
}
