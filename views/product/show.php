<?= component('breadcrumbs', ['items' => [
    ['label' => 'خانه', 'url' => '/'],
    ['label' => 'فروشگاه', 'url' => '/shop'],
    ['label' => $product['category_name'] ?: 'محصول', 'url' => '/category/' . $product['category_slug']],
    ['label' => $product['name'], 'url' => null],
]]) ?>

<div class="container-x">
    <div class="product-layout">
        <div class="product-gallery" data-gallery>
            <div class="gallery-main">
                <img src="<?= e(product_image($product)) ?>" alt="<?= e($product['name']) ?>" data-gallery-main width="800" height="600">
                <?php if ($discount = discount_percent($product)): ?>
                    <span class="badge badge--discount" style="position:absolute;top:14px;inset-inline-start:14px">
                        <?= fa_number($discount) ?>٪ تخفیف
                    </span>
                <?php endif; ?>
            </div>
            <?php if (count($images) > 1): ?>
                <div class="gallery-thumbs">
                    <?php foreach ($images as $index => $image): ?>
                        <button type="button" class="gallery-thumb <?= $index === 0 ? 'is-active' : '' ?>"
                                data-gallery-thumb="<?= e($image['path']) ?>" aria-label="تصویر <?= fa_number($index + 1) ?>">
                            <img src="<?= e($image['path']) ?>" alt="<?= e($image['alt'] ?: $product['name']) ?>" loading="lazy">
                        </button>
                    <?php endforeach; ?>
                </div>
            <?php endif; ?>
        </div>

        <div class="product-info">
            <div>
                <a href="/category/<?= e($product['category_slug']) ?>" class="badge badge--soft"><?= e($product['category_name']) ?></a>
                <h1 class="product-title"><?= e($product['name']) ?></h1>
            </div>

            <div class="product-meta">
                <?= star_rating((float) $product['rating']) ?>
                <span><?= fa_number((int) $product['reviews_count']) ?> نظر</span>
                <span class="dot"></span>
                <span>کد کالا: <span dir="ltr"><?= e($product['sku']) ?></span></span>
                <?php if (!empty($product['brand_name'])): ?>
                    <span class="dot"></span>
                    <span>برند: <?= e($product['brand_name']) ?></span>
                <?php endif; ?>
                <span class="dot"></span>
                <span class="<?= (int) $product['stock'] > 0 ? 'badge badge--success' : 'badge badge--danger' ?>">
                    <?= (int) $product['stock'] > 0 ? 'موجود در انبار (' . fa_number((int) $product['stock']) . ' عدد)' : 'ناموجود' ?>
                </span>
            </div>

            <p class="product-short"><?= e($product['short_description']) ?></p>

            <div class="product-price-box">
                <div class="product-price-row">
                    <?php if (discount_percent($product)): ?>
                        <span class="price-old"><?= toman($product['price']) ?></span>
                        <span class="badge badge--discount"><?= fa_number(discount_percent($product)) ?>٪</span>
                    <?php endif; ?>
                    <span class="price-now"><?= toman(product_price($product)) ?></span>
                </div>

                <form action="/cart/add" method="post" class="product-buy" data-add-to-cart>
                    <?= csrf_field() ?>
                    <input type="hidden" name="product_id" value="<?= (int) $product['id'] ?>">
                    <div class="qty" data-qty>
                        <button type="button" class="qty-btn" data-qty-step="1" aria-label="افزایش">+</button>
                        <input type="number" name="quantity" value="1" min="1" max="<?= max(1, (int) $product['stock']) ?>" aria-label="تعداد">
                        <button type="button" class="qty-btn" data-qty-step="-1" aria-label="کاهش">−</button>
                    </div>
                    <button class="btn btn-primary" type="submit" <?= (int) $product['stock'] > 0 ? '' : 'disabled' ?>>
                        افزودن به سبد خرید
                    </button>
                    <?php if (auth_user()): ?>
                        <button class="btn btn-outline" type="button" data-wishlist="<?= (int) $product['id'] ?>"
                                aria-pressed="<?= in_array((int) $product['id'], wishlist_ids(), true) ? 'true' : 'false' ?>">
                            ♥ علاقه‌مندی
                        </button>
                    <?php endif; ?>
                </form>

                <ul class="product-perks">
                    <li><svg viewBox="0 0 24 24"><path d="m5 13 4 4L19 7"/></svg> گارانتی اصالت و سلامت کالا</li>
                    <li><svg viewBox="0 0 24 24"><path d="m5 13 4 4L19 7"/></svg> ارسال سریع به سراسر کشور</li>
                    <li><svg viewBox="0 0 24 24"><path d="m5 13 4 4L19 7"/></svg> نصب تخصصی در تهران</li>
                    <li><svg viewBox="0 0 24 24"><path d="m5 13 4 4L19 7"/></svg> پرداخت امن یا در محل</li>
                </ul>
            </div>
        </div>
    </div>

    <div class="tabs" data-tabs>
        <div class="tab-list" role="tablist">
            <button class="tab-button is-active" type="button" role="tab" data-tab-button="description">توضیحات</button>
            <button class="tab-button" type="button" role="tab" data-tab-button="specs">مشخصات فنی</button>
            <button class="tab-button" type="button" role="tab" data-tab-button="compat">خودروهای سازگار</button>
            <button class="tab-button" type="button" role="tab" data-tab-button="reviews">نظرات (<?= fa_number(count($reviews)) ?>)</button>
            <button class="tab-button" type="button" role="tab" data-tab-button="questions">پرسش و پاسخ</button>
        </div>

        <div class="tab-panel is-active" data-tab-panel="description" role="tabpanel">
            <h3>معرفی محصول</h3>
            <p><?= nl2br(e($product['description'])) ?></p>
        </div>

        <div class="tab-panel" data-tab-panel="specs" role="tabpanel">
            <h3>مشخصات فنی</h3>
            <?php if ($specs): ?>
                <table class="spec-table">
                    <tbody>
                    <?php foreach ($specs as $spec): ?>
                        <tr><th><?= e($spec['label']) ?></th><td><?= e($spec['value']) ?></td></tr>
                    <?php endforeach; ?>
                    <tr><th>کد کالا</th><td dir="ltr"><?= e($product['sku']) ?></td></tr>
                    </tbody>
                </table>
            <?php else: ?>
                <p class="muted">مشخصات فنی برای این محصول ثبت نشده است.</p>
            <?php endif; ?>
        </div>

        <div class="tab-panel" data-tab-panel="compat" role="tabpanel">
            <h3>خودروهای سازگار</h3>
            <?php if ($compatibilities): ?>
                <table class="spec-table">
                    <thead><tr><th>برند</th><th>مدل</th><th>سال</th><th>تیپ</th></tr></thead>
                    <tbody>
                    <?php foreach (array_slice($compatibilities, 0, 60) as $row): ?>
                        <tr>
                            <td><?= e($row['brand_name']) ?></td>
                            <td><?= e($row['model_name']) ?></td>
                            <td><?= fa_number((int) $row['year']) ?></td>
                            <td><?= e($row['trim'] ?: 'همه تیپ‌ها') ?></td>
                        </tr>
                    <?php endforeach; ?>
                    </tbody>
                </table>
                <?php if (count($compatibilities) > 60): ?>
                    <p class="hint">برای مشاهده کامل، از جستجوی سازگاری خودرو استفاده کنید.</p>
                <?php endif; ?>
            <?php else: ?>
                <p class="muted">برای این محصول هنوز سازگاری خودرو ثبت نشده است. با پشتیبانی تماس بگیرید.</p>
            <?php endif; ?>
        </div>

        <div class="tab-panel" data-tab-panel="reviews" id="reviews" role="tabpanel">
            <h3>نظرات کاربران</h3>
            <?php if ($reviews): ?>
                <div class="review-list">
                    <?php foreach ($reviews as $review): ?>
                        <article class="review-item">
                            <div class="review-head">
                                <div>
                                    <strong><?= e($review['author_name']) ?></strong>
                                    <small> — <?= jdate($review['created_at']) ?></small>
                                </div>
                                <?= star_rating((float) $review['rating']) ?>
                            </div>
                            <?php if (!empty($review['title'])): ?><strong style="font-size:13px"><?= e($review['title']) ?></strong><?php endif; ?>
                            <p><?= nl2br(e($review['body'])) ?></p>
                        </article>
                    <?php endforeach; ?>
                </div>
            <?php else: ?>
                <p class="muted">هنوز نظری برای این محصول ثبت نشده است.</p>
            <?php endif; ?>

            <form class="review-form" action="/product/<?= e($product['slug']) ?>/review" method="post">
                <?= csrf_field() ?>
                <h3>ثبت نظر شما</h3>
                <div class="form-grid">
                    <div class="field-row">
                        <label class="label" for="review-name">نام شما</label>
                        <input id="review-name" name="author_name" value="<?= e(old('author_name', auth_user()['name'] ?? '')) ?>" required>
                        <?php if ($error = error_for('author_name')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
                    </div>
                    <div class="field-row">
                        <label class="label" for="review-rating">امتیاز</label>
                        <select id="review-rating" name="rating">
                            <?php for ($score = 5; $score >= 1; $score--): ?>
                                <option value="<?= $score ?>"><?= fa_number($score) ?> ستاره</option>
                            <?php endfor; ?>
                        </select>
                    </div>
                    <div class="field-row full">
                        <label class="label" for="review-title">عنوان نظر (اختیاری)</label>
                        <input id="review-title" name="title" value="<?= e(old('title')) ?>">
                    </div>
                    <div class="field-row full">
                        <label class="label" for="review-body">متن نظر</label>
                        <textarea id="review-body" name="body" required><?= e(old('body')) ?></textarea>
                        <?php if ($error = error_for('body')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
                    </div>
                </div>
                <button class="btn btn-primary mt-2" type="submit">ارسال نظر</button>
                <p class="hint">نظر شما پس از تأیید مدیر فروشگاه نمایش داده می‌شود.</p>
            </form>
        </div>

        <div class="tab-panel" data-tab-panel="questions" id="questions" role="tabpanel">
            <h3>پرسش و پاسخ</h3>
            <?php if ($questions): ?>
                <?php foreach ($questions as $question): ?>
                    <div class="qa-item">
                        <div class="qa-q"><?= e($question['question']) ?></div>
                        <?php if (!empty($question['answer'])): ?>
                            <div class="qa-a"><?= nl2br(e($question['answer'])) ?></div>
                        <?php else: ?>
                            <div class="hint">در انتظار پاسخ کارشناسان…</div>
                        <?php endif; ?>
                    </div>
                <?php endforeach; ?>
            <?php else: ?>
                <p class="muted">هنوز پرسشی ثبت نشده است. اولین نفر باشید.</p>
            <?php endif; ?>

            <form class="qa-form" action="/product/<?= e($product['slug']) ?>/question" method="post">
                <?= csrf_field() ?>
                <h3>پرسش خود را بپرسید</h3>
                <div class="form-grid">
                    <div class="field-row">
                        <label class="label" for="question-name">نام شما</label>
                        <input id="question-name" name="author_name" value="<?= e(auth_user()['name'] ?? '') ?>" required>
                    </div>
                    <div class="field-row full">
                        <label class="label" for="question-text">متن پرسش</label>
                        <textarea id="question-text" name="question" required></textarea>
                    </div>
                </div>
                <button class="btn btn-outline mt-2" type="submit">ارسال پرسش</button>
            </form>
        </div>
    </div>
</div>

<?php if ($related): ?>
    <section class="section section--surface">
        <div class="container-x">
            <div class="section-head">
                <div><h2>محصولات مشابه</h2><p>گزینه‌های دیگر سازگار با خودرو شما</p></div>
                <a href="/shop" class="section-link">همه محصولات ←</a>
            </div>
            <div class="product-grid">
                <?php foreach ($related as $item): ?>
                    <?= component('product-card', ['product' => $item]) ?>
                <?php endforeach; ?>
            </div>
        </div>
    </section>
<?php endif; ?>
