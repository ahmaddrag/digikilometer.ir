<?php
declare(strict_types=1);

namespace App\Services;

use App\Models\Vehicle;

/**
 * جستجوی سازگاری خودرو: برند → مدل → سال → تیپ و سپس محصولات سازگار.
 */
final class CompatibilityService
{
    public function __construct(private ?Vehicle $vehicles = null)
    {
        $this->vehicles = $vehicles ?? new Vehicle();
    }

    public function brands(): array
    {
        return $this->vehicles->brands();
    }

    public function models(?int $brandId): array
    {
        return $this->vehicles->models($brandId);
    }

    public function years(int $modelId): array
    {
        return $this->vehicles->years($modelId);
    }

    public function trims(int $modelId, ?int $year): array
    {
        return $this->vehicles->trims($modelId, $year);
    }

    public function search(?int $modelId, ?int $year, ?string $trim): array
    {
        if (!$modelId) {
            return ['model' => null, 'products' => []];
        }

        return [
            'model' => $this->vehicles->findModel($modelId),
            'products' => $this->vehicles->compatibleProducts($modelId, $year, $trim),
        ];
    }
}
