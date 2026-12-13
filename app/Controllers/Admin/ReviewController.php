<?php
declare(strict_types=1);

namespace App\Controllers\Admin;

use App\Controllers\Controller;
use App\Database;

final class ReviewController extends Controller
{
    public function index(): void
    {
        $status = trim((string) ($_GET['status'] ?? ''));
        $sql = "SELECT r.*, p.name AS product_name, p.slug AS product_slug
                FROM product_reviews r JOIN products p ON p.id = r.product_id";
        $params = [];
        if (in_array($status, ['pending', 'approved', 'rejected'], true)) {
            $sql .= ' WHERE r.status = ?';
            $params[] = $status;
        }
        $sql .= " ORDER BY FIELD(r.status, 'pending', 'approved', 'rejected'), r.created_at DESC";

        $this->view('admin/reviews/index', [
            'title' => 'مدیریت نظرات | دیجی کیلومتر',
            'reviews' => Database::all($sql, $params),
            'status' => $status,
            'counts' => [
                'pending' => (int) Database::value("SELECT COUNT(*) FROM product_reviews WHERE status = 'pending'", [], 0),
                'approved' => (int) Database::value("SELECT COUNT(*) FROM product_reviews WHERE status = 'approved'", [], 0),
                'rejected' => (int) Database::value("SELECT COUNT(*) FROM product_reviews WHERE status = 'rejected'", [], 0),
            ],
            'section' => 'reviews',
        ], 'admin');
    }

    public function approve(string $id): void
    {
        $this->setStatus((int) $id, 'approved', 'نظر تأیید و منتشر شد.');
    }

    public function reject(string $id): void
    {
        $this->setStatus((int) $id, 'rejected', 'نظر رد شد.');
    }

    public function destroy(string $id): void
    {
        $review = Database::one('SELECT * FROM product_reviews WHERE id = ?', [(int) $id]);
        if (!$review) {
            abort(404, 'نظر یافت نشد.');
        }
        Database::query('DELETE FROM product_reviews WHERE id = ?', [(int) $id]);
        $this->refreshRating((int) $review['product_id']);
        flash_success('نظر حذف شد.');
        $this->redirect('/admin/reviews');
    }

    private function setStatus(int $id, string $status, string $message): never
    {
        $review = Database::one('SELECT * FROM product_reviews WHERE id = ?', [$id]);
        if (!$review) {
            abort(404, 'نظر یافت نشد.');
        }
        Database::update('product_reviews', ['status' => $status], 'id = ?', [$id]);
        $this->refreshRating((int) $review['product_id']);
        flash_success($message);
        $this->redirect('/admin/reviews');
    }

    private function refreshRating(int $productId): void
    {
        $row = Database::one(
            "SELECT AVG(rating) AS avg_rating, COUNT(*) AS total FROM product_reviews WHERE product_id = ? AND status = 'approved'",
            [$productId]
        );
        Database::update('products', [
            'rating' => round((float) ($row['avg_rating'] ?? 0), 1),
            'reviews_count' => (int) ($row['total'] ?? 0),
        ], 'id = ?', [$productId]);
    }
}
