<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Database;
use App\Models\Category;
use App\Models\Product;

final class ShopController extends Controller
{
    private const SORTS = ['newest', 'cheapest', 'expensive', 'popular', 'rating', 'discount'];

    public function index(): void
    {
        $this->renderShop();
    }

    public function category(string $slug): void
    {
        $category = (new Category())->findBySlug($slug);
        if (!$category) {
            abort(404, 'دسته‌بندی مورد نظر یافت نشد.');
        }
        $_GET['category'] = $slug;
        $this->renderShop($category);
    }

    /** خروجی HTML شبکه محصولات برای به‌روزرسانی بدون بازخوانی صفحه */
    public function filter(): void
    {
        $products = new Product();
        $filters = $this->filters();
        $sort = $this->sort();
        $page = max(1, (int) ($_GET['page'] ?? 1));
        $pagination = $products->paginate($filters, $sort, $page, (int) config('per_page', 12));

        $html = view('shop/grid', [
            'pagination' => $pagination,
            'filters' => $filters,
            'sort' => $sort,
        ], '');

        $this->json([
            'html' => $html,
            'total' => $pagination['total'],
            'page' => $pagination['page'],
            'last_page' => $pagination['last_page'],
        ]);
    }

    private function renderShop(?array $category = null): void
    {
        $productModel = new Product();
        $categoryModel = new Category();
        $filters = $this->filters();
        $sort = $this->sort();
        $page = max(1, (int) ($_GET['page'] ?? 1));
        $perPage = (int) config('per_page', 12);
        $pagination = $productModel->paginate($filters, $sort, $page, $perPage);

        if ($category === null && !empty($filters['category'])) {
            $category = $categoryModel->findBySlug((string) $filters['category']);
        }

        $title = $category['name'] ?? 'فروشگاه کلاستر و صفحه کیلومتر';
        $this->view('shop/index', [
            'title' => $title . ' | دیجی کیلومتر',
            'metaDescription' => $category['description'] ?? 'خرید کلاستر دیجیتال، صفحه کیلومتر و نمایشگر LCD خودروهای ایرانی و خارجی با گارانتی.',
            'canonical' => url('/shop'),
            'pagination' => $pagination,
            'filters' => $filters,
            'sort' => $sort,
            'sorts' => [
                'newest' => 'جدیدترین',
                'cheapest' => 'ارزان‌ترین',
                'expensive' => 'گران‌ترین',
                'popular' => 'محبوب‌ترین',
                'rating' => 'بیشترین امتیاز',
                'discount' => 'بیشترین تخفیف',
            ],
            'categories' => $categoryModel->allActive(),
            'brands' => Database::all('SELECT * FROM brands WHERE is_active = 1 ORDER BY sort_order ASC'),
            'clusterTypes' => $productModel->clusterTypes(),
            'vehicleModels' => Database::all(
                'SELECT vm.id, vm.name, vb.name AS brand_name FROM vehicle_models vm
                 JOIN vehicle_brands vb ON vb.id = vm.vehicle_brand_id ORDER BY vb.sort_order, vm.name'
            ),
            'priceBounds' => $productModel->priceBounds(),
            'currentCategory' => $category,
        ]);
    }

    private function filters(): array
    {
        $filters = [
            'category' => trim((string) ($_GET['category'] ?? '')),
            'brand' => trim((string) ($_GET['brand'] ?? '')),
            'model' => trim((string) ($_GET['model'] ?? '')),
            'cluster_type' => trim((string) ($_GET['cluster_type'] ?? '')),
            'q' => trim((string) ($_GET['q'] ?? '')),
            'min_price' => en_digits((string) ($_GET['min_price'] ?? '')),
            'max_price' => en_digits((string) ($_GET['max_price'] ?? '')),
            'in_stock' => !empty($_GET['in_stock']),
            'on_sale' => !empty($_GET['on_sale']),
        ];

        if ($filters['model'] !== '') {
            $filters['model'] = (int) $filters['model'];
        }

        return array_filter($filters, static fn ($value) => $value !== '' && $value !== false && $value !== null);
    }

    private function sort(): string
    {
        $sort = (string) ($_GET['sort'] ?? 'newest');

        return in_array($sort, self::SORTS, true) ? $sort : 'newest';
    }
}
