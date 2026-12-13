<?php
declare(strict_types=1);

namespace App\Support;

/**
 * آپلود امن تصاویر در public/uploads.
 */
final class Uploader
{
    private const ALLOWED = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
        'image/gif' => 'gif',
    ];

    /**
     * @param array{name?:string,tmp_name?:string,error?:int,size?:int} $file
     */
    public static function image(array $file, string $folder = 'products'): ?string
    {
        if (($file['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) {
            return null;
        }
        if (($file['error'] ?? UPLOAD_ERR_OK) !== UPLOAD_ERR_OK) {
            throw new \RuntimeException('آپلود تصویر با خطا مواجه شد.');
        }
        if (($file['size'] ?? 0) > 5 * 1024 * 1024) {
            throw new \RuntimeException('حجم تصویر نباید بیشتر از ۵ مگابایت باشد.');
        }

        $finfo = new \finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->file($file['tmp_name']) ?: '';
        if (!isset(self::ALLOWED[$mime])) {
            throw new \RuntimeException('فرمت تصویر مجاز نیست. فقط JPG، PNG، WEBP و GIF.');
        }

        $folder = trim(preg_replace('/[^a-z0-9_-]/i', '', $folder) ?: 'products', '/');
        $directory = PUBLIC_PATH . '/uploads/' . $folder;
        if (!is_dir($directory) && !mkdir($directory, 0775, true) && !is_dir($directory)) {
            throw new \RuntimeException('پوشه آپلود قابل ایجاد نیست.');
        }

        $filename = date('YmdHis') . '-' . bin2hex(random_bytes(4)) . '.' . self::ALLOWED[$mime];
        if (!move_uploaded_file($file['tmp_name'], $directory . '/' . $filename)) {
            throw new \RuntimeException('ذخیره تصویر ممکن نشد.');
        }

        return '/uploads/' . $folder . '/' . $filename;
    }

    /** @param array<int, array> $files */
    public static function images(array $files, string $folder = 'products'): array
    {
        $paths = [];
        $count = is_array($files['name'] ?? null) ? count($files['name']) : 0;
        for ($i = 0; $i < $count; $i++) {
            $file = [
                'name' => $files['name'][$i],
                'tmp_name' => $files['tmp_name'][$i],
                'error' => $files['error'][$i],
                'size' => $files['size'][$i],
            ];
            $path = self::image($file, $folder);
            if ($path) {
                $paths[] = $path;
            }
        }

        return $paths;
    }
}
