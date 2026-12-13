<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Services\CompatibilityService;

final class CompatibilityController extends Controller
{
    public function index(): void
    {
        $service = new CompatibilityService();
        $brands = $service->brands();

        $this->view('compatibility/index', [
            'title' => 'جستجوی سازگاری خودرو | دیجی کیلومتر',
            'metaDescription' => 'با انتخاب برند، مدل، سال و تیپ خودرو، کلاستر و صفحه کیلومتر سازگار با خودرو خود را پیدا کنید.',
            'canonical' => url('/compatibility'),
            'brands' => $brands,
            'models' => [],
            'years' => [],
            'trims' => [],
            'selected' => ['brand' => null, 'model' => null, 'year' => null, 'trim' => null],
            'result' => null,
        ]);
    }

    public function results(): void
    {
        $service = new CompatibilityService();
        $modelId = (int) ($_GET['model'] ?? 0);
        $year = (int) ($_GET['year'] ?? 0);
        $trim = trim((string) ($_GET['trim'] ?? ''));

        if ($modelId < 1) {
            flash_error('لطفاً مدل خودرو را انتخاب کنید.');
            $this->redirect('/compatibility');
        }

        $model = $service->search($modelId, $year ?: null, $trim ?: null);
        $vehicle = $model['model'];

        $this->view('compatibility/results', [
            'title' => 'محصولات سازگار با ' . ($vehicle['name'] ?? 'خودرو') . ' | دیجی کیلومتر',
            'metaDescription' => 'کلاستر و صفحه کیلومتر سازگار با ' . ($vehicle['name'] ?? '') . ' در دیجی کیلومتر.',
            'canonical' => url('/compatibility'),
            'vehicle' => $vehicle,
            'products' => $model['products'],
            'year' => $year ?: null,
            'trim' => $trim ?: null,
            'brands' => $service->brands(),
            'models' => $service->models((int) ($vehicle['vehicle_brand_id'] ?? 0)),
            'years' => $service->years($modelId),
            'trims' => $service->trims($modelId, $year ?: null),
            'selectedModel' => $modelId,
        ]);
    }

    public function brands(): void
    {
        $this->json(['data' => (new CompatibilityService())->brands()]);
    }

    public function models(): void
    {
        $brandId = (int) ($_GET['brand_id'] ?? 0);
        $models = $brandId > 0 ? (new CompatibilityService())->models($brandId) : [];
        $this->json(['data' => array_map(static fn ($m) => ['id' => (int) $m['id'], 'name' => $m['name']], $models)]);
    }

    public function years(): void
    {
        $modelId = (int) ($_GET['model_id'] ?? 0);
        $this->json(['data' => $modelId > 0 ? (new CompatibilityService())->years($modelId) : []]);
    }

    public function trims(): void
    {
        $modelId = (int) ($_GET['model_id'] ?? 0);
        $year = (int) ($_GET['year'] ?? 0);
        $this->json(['data' => $modelId > 0 ? (new CompatibilityService())->trims($modelId, $year ?: null) : []]);
    }
}
