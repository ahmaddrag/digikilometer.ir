<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Services\CartService;

final class CartController extends Controller
{
    public function index(): void
    {
        $items = CartService::items();
        $subtotal = CartService::subtotal();
        $shipping = CartService::shippingCost('post');

        $this->view('cart/index', [
            'title' => 'سبد خرید | دیجی کیلومتر',
            'metaDescription' => 'سبد خرید شما در فروشگاه دیجی کیلومتر.',
            'items' => $items,
            'subtotal' => $subtotal,
            'shipping' => $shipping,
            'total' => $subtotal + $shipping,
            'freeThreshold' => (int) config('shipping.free_threshold', 0),
        ]);
    }

    public function add(): void
    {
        $productId = (int) en_digits((string) input('product_id', '0'));
        $quantity = max(1, (int) en_digits((string) input('quantity', '1')));
        $added = CartService::add($productId, $quantity);

        $this->respond(
            $added,
            $added ? 'محصول به سبد خرید اضافه شد.' : 'این محصول در حال حاضر قابل خرید نیست.',
            $added ? 200 : 422
        );
    }

    public function update(): void
    {
        $productId = (int) en_digits((string) input('product_id', '0'));
        $quantity = (int) en_digits((string) input('quantity', '0'));
        CartService::setQuantity($productId, $quantity);
        $this->respond(true, 'سبد خرید به‌روزرسانی شد.');
    }

    public function remove(): void
    {
        $productId = (int) en_digits((string) input('product_id', '0'));
        CartService::remove($productId);
        $this->respond(true, 'محصول از سبد خرید حذف شد.');
    }

    public function count(): void
    {
        $this->json([
            'count' => CartService::count(),
            'subtotal' => CartService::subtotal(),
            'subtotal_formatted' => toman(CartService::subtotal()),
        ]);
    }

    private function respond(bool $ok, string $message, int $status = 200): never
    {
        if ($this->isAjax()) {
            $this->json([
                'ok' => $ok,
                'message' => $message,
                'count' => CartService::count(),
                'subtotal' => CartService::subtotal(),
                'subtotal_formatted' => toman(CartService::subtotal()),
            ], $status);
        }

        $ok ? flash_success($message) : flash_error($message);
        $this->redirect($_SERVER['HTTP_REFERER'] ?? '/cart');
    }

    private function isAjax(): bool
    {
        return ($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') === 'XMLHttpRequest' || !empty($_POST['ajax']);
    }
}
