<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Database;
use App\Support\Validator;

final class AddressController extends Controller
{
    public function index(): void
    {
        $user = auth_user();

        $this->view('account/addresses', [
            'title' => 'نشانی‌های من | دیجی کیلومتر',
            'metaDescription' => 'مدیریت نشانی‌های ارسال سفارش.',
            'addresses' => $this->addresses((int) $user['id']),
            'section' => 'addresses',
        ], 'account');
    }

    public function store(): void
    {
        $user = auth_user();
        $data = $this->payload();
        $this->validateOrBack($data, $this->rules(), '/account/addresses');

        $userId = (int) $user['id'];
        $isDefault = !empty($_POST['is_default']) || $this->addresses($userId) === [];
        if ($isDefault) {
            Database::query('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [$userId]);
        }

        Database::insert('addresses', $data + [
            'user_id' => $userId,
            'is_default' => $isDefault ? 1 : 0,
        ]);

        flash_success('نشانی جدید ذخیره شد.');
        $this->redirect('/account/addresses');
    }

    public function update(string $id): void
    {
        $user = auth_user();
        $address = $this->owned((int) $id, (int) $user['id']);
        $data = $this->payload();
        $this->validateOrBack($data, $this->rules(), '/account/addresses');

        $isDefault = !empty($_POST['is_default']);
        if ($isDefault) {
            Database::query('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [(int) $user['id']]);
        }

        Database::update('addresses', $data + ['is_default' => $isDefault ? 1 : 0], 'id = ?', [(int) $address['id']]);
        flash_success('نشانی به‌روزرسانی شد.');
        $this->redirect('/account/addresses');
    }

    public function destroy(string $id): void
    {
        $user = auth_user();
        $address = $this->owned((int) $id, (int) $user['id']);
        Database::query('DELETE FROM addresses WHERE id = ?', [(int) $address['id']]);
        flash_success('نشانی حذف شد.');
        $this->redirect('/account/addresses');
    }

    private function addresses(int $userId): array
    {
        return Database::all('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC', [$userId]);
    }

    private function owned(int $id, int $userId): array
    {
        $address = Database::one('SELECT * FROM addresses WHERE id = ? AND user_id = ?', [$id, $userId]);
        if (!$address) {
            abort(404, 'نشانی مورد نظر یافت نشد.');
        }

        return $address;
    }

    private function payload(): array
    {
        return [
            'title' => (string) input('title', 'نشانی اصلی'),
            'receiver_name' => (string) input('receiver_name'),
            'phone' => en_digits((string) input('phone')),
            'province' => (string) input('province'),
            'city' => (string) input('city'),
            'postal_code' => en_digits((string) input('postal_code')),
            'address' => (string) input('address'),
        ];
    }

    private function rules(): array
    {
        return [
            'title' => 'required|max:80',
            'receiver_name' => 'required|min:3|max:120',
            'phone' => 'required|mobile',
            'province' => 'required|max:60',
            'city' => 'required|max:60',
            'postal_code' => 'required|postal',
            'address' => 'required|min:10|max:500',
        ];
    }
}
