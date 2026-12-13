<?php
declare(strict_types=1);

namespace App\Controllers\Admin;

use App\Controllers\Controller;
use App\Database;
use App\Models\Category;
use App\Support\Uploader;
use App\Support\Validator;

final class CategoryController extends Controller
{
    public function index(): void
    {
        $this->view('admin/categories/index', [
            'title' => 'مدیریت دسته‌بندی‌ها | دیجی کیلومتر',
            'categories' => (new Category())->adminList(),
            'section' => 'categories',
        ], 'admin');
    }

    public function store(): void
    {
        $data = $this->payload();
        $this->validateOrBack($data, [
            'name' => 'required|min:3|max:120',
            'slug' => 'required|slug|max:160',
            'sort_order' => 'integer',
        ], '/admin/categories');

        if (Database::one('SELECT id FROM categories WHERE slug = ?', [$data['slug']])) {
            flash_error('این نشانی یکتا قبلاً استفاده شده است.');
            remember_old($_POST);
            $this->redirect('/admin/categories');
        }

        try {
            $image = Uploader::image($_FILES['image'] ?? [], 'categories');
        } catch (\RuntimeException $e) {
            flash_error($e->getMessage());
            $this->redirect('/admin/categories');
        }
        if ($image) {
            $data['image'] = $image;
        }

        Database::insert('categories', $data);
        flash_success('دسته‌بندی ایجاد شد.');
        $this->redirect('/admin/categories');
    }

    public function update(string $id): void
    {
        $category = (new Category())->find((int) $id);
        if (!$category) {
            abort(404, 'دسته‌بندی یافت نشد.');
        }

        $data = $this->payload();
        $this->validateOrBack($data, [
            'name' => 'required|min:3|max:120',
            'slug' => 'required|slug|max:160',
            'sort_order' => 'integer',
        ], '/admin/categories');

        if (Database::one('SELECT id FROM categories WHERE slug = ? AND id <> ?', [$data['slug'], (int) $id])) {
            flash_error('این نشانی یکتا قبلاً استفاده شده است.');
            $this->redirect('/admin/categories');
        }

        try {
            $image = Uploader::image($_FILES['image'] ?? [], 'categories');
        } catch (\RuntimeException $e) {
            flash_error($e->getMessage());
            $this->redirect('/admin/categories');
        }
        if ($image) {
            $data['image'] = $image;
        }

        Database::update('categories', $data, 'id = ?', [(int) $id]);
        flash_success('دسته‌بندی به‌روزرسانی شد.');
        $this->redirect('/admin/categories');
    }

    public function destroy(string $id): void
    {
        $category = (new Category())->find((int) $id);
        if (!$category) {
            abort(404, 'دسته‌بندی یافت نشد.');
        }

        $products = (int) Database::value('SELECT COUNT(*) FROM products WHERE category_id = ?', [(int) $id], 0);
        if ($products > 0) {
            flash_error('این دسته‌بندی ' . fa_number($products) . ' محصول دارد و قابل حذف نیست.');
            $this->redirect('/admin/categories');
        }

        Database::query('DELETE FROM categories WHERE id = ?', [(int) $id]);
        flash_success('دسته‌بندی حذف شد.');
        $this->redirect('/admin/categories');
    }

    private function payload(): array
    {
        $slug = trim((string) input('slug'));

        return [
            'name' => trim((string) input('name')),
            'slug' => $slug !== '' ? slugify($slug) : slugify((string) input('name')),
            'description' => trim((string) input('description')) ?: null,
            'sort_order' => (int) en_digits((string) input('sort_order', '0')),
            'is_active' => !empty($_POST['is_active']) ? 1 : 0,
        ];
    }
}
