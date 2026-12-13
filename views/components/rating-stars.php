<?php
$rating = max(0, min(5, (float) ($rating ?? 0)));
$label = fa_number($rating, 1) . ' از ۵';
?>
<span class="stars" style="--rating: <?= e((string) $rating) ?>" role="img" aria-label="امتیاز <?= e($label) ?>">
    <span class="stars-empty" aria-hidden="true">★★★★★</span>
    <span class="stars-fill" aria-hidden="true">★★★★★</span>
</span>
