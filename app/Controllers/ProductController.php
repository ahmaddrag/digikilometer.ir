<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Database;
use App\Models\Product;
use App\Support\Validator;

final class ProductController extends Controller
{
    public function show(string $slug): void
    {
        $model = new Product();
        $product = $model->findBySlug($slug);
        if (!$product) {
            abort(404, 'محصول مورد نظر یافت نشد یا از فروش خارج شده است.');
        }

        $images = $model->images((int) $product['id']);
        $reviews = $model->reviews((int) $product['id']);
        $specs = $model->specs((int) $product['id']);
        $compatibilities = $model->compatibilities((int) $product['id']);
        $rating = (float) $product['rating'];

        $this->view('product/show', [
            'title' => ($product['meta_title'] ?: $product['name'] . ' | دیجی کیلومتر'),
            'metaDescription' => $product['meta_description'] ?: mb_substr((string) $product['short_description'], 0, 155),
            'canonical' => url('/product/' . $product['slug']),
            'ogImage' => product_image($product),
            'product' => $product,
            'images' => $images,
            'specs' => $specs,
            'compatibilities' => $compatibilities,
            'reviews' => $reviews,
            'questions' => $model->questions((int) $product['id']),
            'related' => $model->related($product, 4),
            'rating' => $rating,
            'jsonLd' => [
                '@context' => 'https://schema.org',
                '@type' => 'Product',
                'name' => $product['name'],
                'image' => array_map(static fn ($image) => $image['path'], $images) ?: [product_image($product)],
                'description' => strip_tags((string) $product['short_description']),
                'sku' => $product['sku'],
                'brand' => ['@type' => 'Brand', 'name' => $product['brand_name'] ?: 'دیجی کیلومتر'],
                'aggregateRating' => [
                    '@type' => 'AggregateRating',
                    'ratingValue' => (string) max(1, $rating),
                    'reviewCount' => (string) max(1, (int) $product['reviews_count']),
                ],
                'offers' => [
                    '@type' => 'Offer',
                    'priceCurrency' => 'IRR',
                    'price' => (string) (product_price($product) * 10),
                    'availability' => (int) $product['stock'] > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
                    'url' => url('/product/' . $product['slug']),
                ],
            ],
        ]);
    }

    public function storeReview(string $slug): void
    {
        $model = new Product();
        $product = $model->findBySlug($slug);
        if (!$product) {
            abort(404);
        }

        $data = [
            'author_name' => (string) input('author_name'),
            'rating' => en_digits((string) input('rating', '5')),
            'title' => (string) input('title'),
            'body' => (string) input('body'),
        ];
        $this->validateOrBack($data, [
            'author_name' => 'required|min:3|max:120',
            'rating' => 'required|integer|in:1,2,3,4,5',
            'body' => 'required|min:10|max:1000',
            'title' => 'max:160',
        ], '/product/' . $slug . '#reviews');

        $user = auth_user();
        Database::insert('product_reviews', [
            'product_id' => (int) $product['id'],
            'user_id' => $user['id'] ?? null,
            'author_name' => $data['author_name'],
            'rating' => (int) $data['rating'],
            'title' => $data['title'] !== '' ? $data['title'] : null,
            'body' => $data['body'],
            'status' => 'pending',
        ]);

        flash_success('نظر شما ثبت شد و پس از تأیید مدیر نمایش داده می‌شود.');
        $this->redirect('/product/' . $slug . '#reviews');
    }

    public function storeQuestion(string $slug): void
    {
        $model = new Product();
        $product = $model->findBySlug($slug);
        if (!$product) {
            abort(404);
        }

        $data = [
            'author_name' => (string) input('author_name'),
            'question' => (string) input('question'),
        ];
        $this->validateOrBack($data, [
            'author_name' => 'required|min:3|max:120',
            'question' => 'required|min:10|max:600',
        ], '/product/' . $slug . '#questions');

        $user = auth_user();
        Database::insert('product_questions', [
            'product_id' => (int) $product['id'],
            'user_id' => $user['id'] ?? null,
            'author_name' => $data['author_name'],
            'question' => $data['question'],
            'is_published' => 1,
        ]);

        flash_success('پرسش شما ثبت شد و در اسرع وقت پاسخ داده می‌شود.');
        $this->redirect('/product/' . $slug . '#questions');
    }
}
