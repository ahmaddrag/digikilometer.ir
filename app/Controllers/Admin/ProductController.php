<?php
declare(strict_types=1);

namespace App\Controllers\Admin;

use App\Controllers\Controller;
use App\Database;
use App\Models\Category;
use App\Models\Product;
use App\Support\Uploader;
use App\Support\Validator;

final class ProductController extends Controller
{
    public function index(): void
    {
        $query = trim((string) ($_GET['q'] ?? ''));
        $categoryId = (int) ($_GET['category'] ?? 0) ?: null;

        $this->view('admin/products/index', [
            'title' => 'مدیریت محصولات | دیجی کیلومتر',
            'products' => (new Product())->adminList($query, $categoryId),
            'categories' => (new Category())->options(),
            'query' => $query,
            'categoryId' => $categoryId,
            'section' => 'products',
        ], 'admin');
    }

    public function create(): void
    {
        $this->form(null);
    }

    public function edit(string $id): void
    {
        $product = (new Product())->find((int) $id);
        if (!$product) {
            abort(404, 'محصول یافت نشد.');
        }
        $this->form($product);
    }

    public function store(): void
    {
        $this->save(null);
    }

    public function update(string $id): void
    {
        $this->save((int) $id);
    }

    public function destroy(string $id): void
    {
        $product = (new Product())->find((int) $id);
        if (!$product) {
            abort(404, 'محصول یافت نشد.');
        }
        Database::query('DELETE FROM products WHERE id = ?', [(int) $id]);
        flash_success('محصول «' . $product['name'] . '» حذف شد.');
        $this->redirect('/admin/products');
    }

    public function destroyImage(string $id, string $imageId): void
    {
        $image = Database::one('SELECT * FROM product_images WHERE id = ? AND product_id = ?', [(int) $imageId, (int) $id]);
        if (!$image) {
            abort(404, 'تصویر یافت نشد.');
        }
        if (str_starts_with((string) $image['path'], '/uploads/')) {
            $file = PUBLIC_PATH . $image['path'];
            if (is_file($file)) {
                @unlink($file);
            }
        }
        Database::query('DELETE FROM product_images WHERE id = ?', [(int) $imageId]);
        flash_success('تصویر حذف شد.');
        $this->redirect('/admin/products/' . (int) $id . '/edit');
    }

    private function form(?array $product): void
    {
        $model = new Product();
        $productId = $product ? (int) $product['id'] : 0;
        $compat = $productId ? Database::one('SELECT * FROM vehicle_compatibilities WHERE product_id = ? ORDER BY id LIMIT 1', [$productId]) : null;

        $this->view('admin/products/form', [
            'title' => ($product ? 'ویرایش محصول' : 'محصول جدید') . ' | دیجی کیلومتر',
            'product' => $product,
            'images' => $productId ? $model->images($productId) : [],
            'specs' => $productId ? $model->specs($productId) : [],
            'categories' => (new Category())->options(),
            'brands' => Database::all('SELECT id, name FROM brands ORDER BY sort_order'),
            'vehicleModels' => Database::all(
                'SELECT vm.id, vm.name, vb.name AS brand_name FROM vehicle_models vm
                 JOIN vehicle_brands vb ON vb.id = vm.vehicle_brand_id ORDER BY vb.sort_order, vm.name'
            ),
            'compat' => $compat,
            'section' => 'products',
        ], 'admin');
    }

    private function save(?int $id): void
    {
        $data = $this->payload();
        $backPath = $id ? '/admin/products/' . $id . '/edit' : '/admin/products/create';

        $errors = Validator::validate($data, [
            'name' => 'required|min:3|max:200',
            'slug' => 'required|slug|max:220',
            'sku' => 'required|max:60',
            'category_id' => 'required|integer',
            'price' => 'required|integer',
            'discount_price' => 'integer',
            'stock' => 'required|integer',
            'cluster_type' => 'max:60',
            'short_description' => 'max:600',
            'meta_description' => 'max:300',
        ]);

        if ($errors === [] && Database::one('SELECT id FROM products WHERE slug = ? AND id <> ?', [$data['slug'], $id ?? 0])) {
            $errors['slug'] = 'این نشانی یکتا قبلاً استفاده شده است.';
        }
        if ($errors === [] && Database::one('SELECT id FROM products WHERE sku = ? AND id <> ?', [$data['sku'], $id ?? 0])) {
            $errors['sku'] = 'این کد کالا قبلاً ثبت شده است.';
        }

        if ($errors !== []) {
            with_errors($errors);
            remember_old($_POST);
            flash_error('ذخیره محصول انجام نشد. خطاهای فرم را بررسی کنید.');
            $this->redirect($backPath);
        }

        try {
            $primaryImage = Uploader::image($_FILES['image'] ?? [], 'products');
            $gallery = Uploader::images($_FILES['gallery'] ?? [], 'products');
        } catch (\RuntimeException $e) {
            flash_error($e->getMessage());
            remember_old($_POST);
            $this->redirect($backPath);
        }

        if ($id === null) {
            $id = Database::insert('products', $data);
            flash_success('محصول جدید ایجاد شد.');
        } else {
            Database::update('products', $data, 'id = ?', [$id]);
            flash_success('محصول به‌روزرسانی شد.');
        }

        if ($primaryImage) {
            Database::query('UPDATE product_images SET is_primary = 0 WHERE product_id = ?', [$id]);
            Database::insert('product_images', [
                'product_id' => $id,
                'path' => $primaryImage,
                'alt' => $data['name'],
                'is_primary' => 1,
                'sort_order' => 1,
            ]);
        }

        foreach ($gallery as $index => $path) {
            Database::insert('product_images', [
                'product_id' => $id,
                'path' => $path,
                'alt' => $data['name'],
                'is_primary' => 0,
                'sort_order' => 10 + $index,
            ]);
        }

        /* مشخصات فنی: هر خط به شکل «برچسب|مقدار» */
        Database::query('DELETE FROM product_specs WHERE product_id = ?', [$id]);
        $specLines = preg_split('/\r\n|\r|\n/', (string) input('specs')) ?: [];
        $sort = 0;
        foreach ($specLines as $line) {
            if (!str_contains($line, '|')) {
                continue;
            }
            [$label, $value] = array_map('trim', explode('|', $line, 2));
            if ($label === '' || $value === '') {
                continue;
            }
            Database::insert('product_specs', [
                'product_id' => $id,
                'label' => $label,
                'value' => $value,
                'sort_order' => ++$sort,
            ]);
        }

        /* سازگاری خودرو */
        Database::query('DELETE FROM vehicle_compatibilities WHERE product_id = ?', [$id]);
        $modelId = (int) en_digits((string) input('model_id', '0'));
        if ($modelId > 0) {
            $yearEnd = (int) en_digits((string) input('compat_year_end', '1403'));
            $yearStart = (int) en_digits((string) input('compat_year_start', (string) max(1390, $yearEnd - 5)));
            $trims = array_values(array_filter(array_map('trim', explode(',', (string) input('compat_trims')))));
            if ($trims === []) {
                $trims = [null];
            }
            $statement = Database::pdo()->prepare(
                'INSERT IGNORE INTO vehicle_compatibilities (product_id, vehicle_model_id, year, trim) VALUES (?, ?, ?, ?)'
            );
            for ($year = max($yearStart, $yearEnd - 10); $year <= $yearEnd; $year++) {
                foreach ($trims as $trim) {
                    $statement->execute([$id, $modelId, $year, $trim]);
                }
            }
        }

        $this->redirect('/admin/products');
    }

    private function payload(): array
    {
        $discount = en_digits((string) input('discount_price', ''));
        $slug = trim((string) input('slug'));

        return [
            'name' => trim((string) input('name')),
            'slug' => $slug !== '' ? slugify($slug) : slugify((string) input('name')),
            'category_id' => (int) en_digits((string) input('category_id', '0')),
            'brand_id' => ((int) en_digits((string) input('brand_id', '0'))) ?: null,
            'sku' => trim((string) input('sku')),
            'price' => (int) en_digits((string) input('price', '0')),
            'discount_price' => $discount !== '' ? (int) $discount : null,
            'stock' => (int) en_digits((string) input('stock', '0')),
            'cluster_type' => trim((string) input('cluster_type')),
            'short_description' => trim((string) input('short_description')),
            'description' => trim((string) input('description')),
            'is_featured' => !empty($_POST['is_featured']) ? 1 : 0,
            'is_bestseller' => !empty($_POST['is_bestseller']) ? 1 : 0,
            'is_active' => !empty($_POST['is_active']) ? 1 : 0,
            'meta_title' => trim((string) input('meta_title')) ?: null,
            'meta_description' => trim((string) input('meta_description')) ?: null,
        ];
    }
}
