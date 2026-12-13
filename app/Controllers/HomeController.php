<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Database;
use App\Models\Category;
use App\Models\Product;

final class HomeController extends Controller
{
    public function index(): void
    {
        $products = new Product();

        $this->view('home', [
            'title' => 'دیجی کیلومتر | مرجع تخصصی کلاستر و صفحه کیلومتر دیجیتال',
            'metaDescription' => (string) config('description'),
            'slides' => Database::all('SELECT * FROM hero_slides WHERE is_active = 1 ORDER BY sort_order ASC, id ASC'),
            'categories' => (new Category())->allActive(),
            'bestsellers' => $products->bestsellers(8),
            'featured' => $products->featured(4),
            'latest' => $products->latest(4),
            'onSale' => $products->onSale(4),
            'banners' => Database::all("SELECT * FROM banners WHERE is_active = 1 AND position = 'home_mid' ORDER BY sort_order ASC"),
            'bottomBanner' => Database::one("SELECT * FROM banners WHERE is_active = 1 AND position = 'home_bottom' ORDER BY sort_order ASC LIMIT 1"),
            'brands' => Database::all('SELECT * FROM brands WHERE is_active = 1 ORDER BY sort_order ASC'),
            'vehicleBrands' => Database::all('SELECT * FROM vehicle_brands ORDER BY sort_order ASC LIMIT 8'),
            'clusterTypes' => $products->clusterTypes(),
            'recentReviews' => Database::all(
                "SELECT r.*, p.name AS product_name, p.slug AS product_slug
                 FROM product_reviews r JOIN products p ON p.id = r.product_id
                 WHERE r.status = 'approved' ORDER BY r.created_at DESC LIMIT 3"
            ),
        ]);
    }
}
