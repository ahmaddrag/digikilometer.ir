<?php
declare(strict_types=1);

namespace App\Controllers\Admin;

use App\Controllers\Controller;
use App\Models\Setting;

final class SettingController extends Controller
{
    private const ALLOWED = [
        'store_name', 'store_tagline', 'phone', 'mobile', 'email', 'address',
        'instagram', 'telegram', 'announcement', 'free_shipping_threshold', 'demo_mode',
    ];

    public function index(): void
    {
        $this->view('admin/settings/index', [
            'title' => 'تنظیمات فروشگاه | دیجی کیلومتر',
            'settings' => Setting::allValues(),
            'section' => 'settings',
        ], 'admin');
    }

    public function update(): void
    {
        foreach (self::ALLOWED as $key) {
            if (array_key_exists($key, $_POST)) {
                $value = trim((string) $_POST[$key]);
                Setting::set($key, $value, $key === 'announcement' ? 'general' : 'general');
            }
        }

        flash_success('تنظیمات فروشگاه ذخیره شد.');
        $this->redirect('/admin/settings');
    }
}
