<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Database;
use App\Models\Order;
use App\Services\CartService;
use App\Services\PaymentService;

final class CheckoutController extends Controller
{
    public function index(): void
    {
        $items = CartService::items();
        if ($items === []) {
            flash_error('سبد خرید شما خالی است. ابتدا محصولی انتخاب کنید.');
            $this->redirect('/cart');
        }

        $user = auth_user();
        $addresses = Database::all('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC', [(int) $user['id']]);
        $default = $addresses[0] ?? null;
        $subtotal = CartService::subtotal();
        $shipping = CartService::shippingCost('post');

        $this->view('checkout/index', [
            'title' => 'تسویه حساب | دیجی کیلومتر',
            'metaDescription' => 'ثبت سفارش و پرداخت امن در دیجی کیلومتر.',
            'items' => $items,
            'addresses' => $addresses,
            'defaultAddress' => $default,
            'subtotal' => $subtotal,
            'shippingMethods' => config('shipping.methods', []),
            'shipping' => $shipping,
            'total' => $subtotal + $shipping,
            'freeThreshold' => (int) config('shipping.free_threshold', 0),
        ]);
    }

    public function store(): void
    {
        $items = CartService::items();
        if ($items === []) {
            flash_error('سبد خرید شما خالی است.');
            $this->redirect('/cart');
        }

        $data = [
            'customer_name' => (string) input('customer_name'),
            'email' => (string) input('email'),
            'phone' => en_digits((string) input('phone')),
            'province' => (string) input('province'),
            'city' => (string) input('city'),
            'postal_code' => en_digits((string) input('postal_code')),
            'address' => (string) input('address'),
            'shipping_method' => (string) input('shipping_method', 'post'),
            'payment_method' => (string) input('payment_method', 'online'),
            'note' => (string) input('note'),
        ];

        $this->validateOrBack($data, [
            'customer_name' => 'required|min:3|max:120',
            'email' => 'email|max:190',
            'phone' => 'required|mobile',
            'province' => 'required|max:60',
            'city' => 'required|max:60',
            'postal_code' => 'required|postal',
            'address' => 'required|min:10|max:500',
            'shipping_method' => 'required|in:post,tipax,express',
            'payment_method' => 'required|in:online,cod',
            'note' => 'max:500',
        ], '/checkout');

        $user = auth_user();

        try {
            $order = Database::transaction(function () use ($items, $data, $user): array {
                $subtotal = 0;
                $orderItems = [];

                foreach ($items as $item) {
                    $product = Database::one(
                        'SELECT id, name, sku, price, discount_price, stock FROM products WHERE id = ? AND is_active = 1 FOR UPDATE',
                        [(int) $item['product']['id']]
                    );
                    $quantity = (int) $item['quantity'];

                    if (!$product || (int) $product['stock'] < $quantity) {
                        throw new \RuntimeException('موجودی «' . ($product['name'] ?? 'یکی از محصولات') . '» کافی نیست. لطفاً سبد خرید را به‌روزرسانی کنید.');
                    }

                    $unitPrice = product_price($product);
                    $lineTotal = $unitPrice * $quantity;
                    $subtotal += $lineTotal;
                    $orderItems[] = [
                        'product_id' => (int) $product['id'],
                        'product_name' => $product['name'],
                        'sku' => $product['sku'],
                        'unit_price' => $unitPrice,
                        'quantity' => $quantity,
                        'line_total' => $lineTotal,
                    ];

                    Database::query(
                        'UPDATE products SET stock = stock - ?, sold_count = sold_count + ? WHERE id = ?',
                        [$quantity, $quantity, (int) $product['id']]
                    );
                }

                $methods = config('shipping.methods', []);
                $freeThreshold = (int) config('shipping.free_threshold', 0);
                $shippingCost = ($freeThreshold > 0 && $subtotal >= $freeThreshold)
                    ? 0
                    : (int) ($methods[$data['shipping_method']]['cost'] ?? 0);
                $total = $subtotal + $shippingCost;
                $code = Order::generateCode();

                $orderId = Database::insert('orders', [
                    'code' => $code,
                    'user_id' => (int) $user['id'],
                    'customer_name' => $data['customer_name'],
                    'email' => $data['email'] !== '' ? $data['email'] : null,
                    'phone' => $data['phone'],
                    'province' => $data['province'],
                    'city' => $data['city'],
                    'postal_code' => $data['postal_code'],
                    'address' => $data['address'],
                    'shipping_method' => $data['shipping_method'],
                    'shipping_cost' => $shippingCost,
                    'subtotal' => $subtotal,
                    'discount_total' => 0,
                    'total' => $total,
                    'payment_method' => $data['payment_method'],
                    'payment_status' => 'unpaid',
                    'status' => 'pending',
                    'note' => $data['note'] !== '' ? $data['note'] : null,
                ]);

                foreach ($orderItems as $orderItem) {
                    Database::insert('order_items', ['order_id' => $orderId] + $orderItem);
                }

                return ['id' => $orderId, 'code' => $code, 'payment_method' => $data['payment_method']];
            });
        } catch (\RuntimeException $e) {
            flash_error($e->getMessage());
            remember_old($data);
            $this->redirect('/checkout');
        }

        CartService::clear();

        if ($order['payment_method'] === 'cod') {
            Database::update('orders', ['status' => 'processing'], 'id = ?', [$order['id']]);
            flash_success('سفارش شما ثبت شد. مبلغ در محل پرداخت می‌شود.');
            $this->redirect('/checkout/success/' . $order['code']);
        }

        $this->redirect(PaymentService::startUrl($order));
    }

    public function pay(string $code): void
    {
        $order = $this->ownedOrder($code);
        if ($order['payment_status'] === 'paid') {
            $this->redirect('/checkout/success/' . $order['code']);
        }

        $this->view('checkout/pay', [
            'title' => 'پرداخت سفارش ' . $order['code'] . ' | دیجی کیلومتر',
            'metaDescription' => 'پرداخت سفارش در دیجی کیلومتر.',
            'order' => $order,
            'items' => (new Order())->items((int) $order['id']),
            'testMode' => PaymentService::testMode(),
            'driver' => PaymentService::driver(),
        ]);
    }

    public function payConfirm(string $code): void
    {
        $order = $this->ownedOrder($code);
        if ($order['payment_status'] === 'paid') {
            $this->redirect('/checkout/success/' . $order['code']);
        }

        $result = PaymentService::verify($order);
        if ($result['paid']) {
            flash_success($result['message']);
            $this->redirect('/checkout/success/' . $order['code']);
        }

        flash_error($result['message']);
        $this->redirect('/checkout/pay/' . $order['code']);
    }

    public function success(string $code): void
    {
        $order = $this->ownedOrder($code);

        $this->view('checkout/success', [
            'title' => 'سفارش ' . $order['code'] . ' ثبت شد | دیجی کیلومتر',
            'metaDescription' => 'جزئیات سفارش ثبت‌شده در دیجی کیلومتر.',
            'order' => $order,
            'items' => (new Order())->items((int) $order['id']),
        ]);
    }

    private function ownedOrder(string $code): array
    {
        $user = auth_user();
        $order = Database::one('SELECT * FROM orders WHERE code = ? AND user_id = ?', [$code, (int) $user['id']]);
        if (!$order) {
            abort(404, 'سفارش مورد نظر یافت نشد.');
        }

        return $order;
    }
}
