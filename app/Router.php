<?php
declare(strict_types=1);

namespace App;

/**
 * روتر ساده با پارامترهای مسیر و میدل‌ورهای auth / admin / guest.
 */
final class Router
{
    /** @var array<int, array{method:string, pattern:string, handler:mixed, middleware:array}> */
    private array $routes = [];

    public function get(string $path, mixed $handler, array $middleware = []): void
    {
        $this->add('GET', $path, $handler, $middleware);
    }

    public function post(string $path, mixed $handler, array $middleware = []): void
    {
        $this->add('POST', $path, $handler, $middleware);
    }

    public function add(string $method, string $path, mixed $handler, array $middleware = []): void
    {
        $normalized = rtrim($path, '/');
        $normalized = $normalized === '' ? '/' : $normalized;
        $pattern = preg_replace('/\{(\w+)\}/', '(?P<$1>[^/]+)', $normalized);
        $this->routes[] = [
            'method' => $method,
            'pattern' => '#^' . $pattern . '$#u',
            'handler' => $handler,
            'middleware' => $middleware,
        ];
    }

    public function dispatch(string $method, string $uri): void
    {
        $path = rtrim($uri, '/');
        $path = $path === '' ? '/' : $path;
        $method = strtoupper($method);

        foreach ($this->routes as $route) {
            if ($route['method'] !== $method) {
                continue;
            }
            if (!preg_match($route['pattern'], $path, $matches)) {
                continue;
            }

            $params = [];
            foreach ($matches as $key => $value) {
                if (is_string($key)) {
                    $params[] = urldecode($value);
                }
            }

            foreach ($route['middleware'] as $middleware) {
                $this->runMiddleware($middleware);
            }

            if (!in_array($method, ['GET', 'HEAD'], true) && !csrf_verify()) {
                abort(419, 'اعتبار فرم منقضی شده است. لطفاً صفحه را بازخوانی کنید و دوباره تلاش کنید.');
            }

            $handler = $route['handler'];
            if (is_array($handler)) {
                [$class, $action] = $handler;
                $handler = [new $class(), $action];
            }
            call_user_func_array($handler, $params);

            return;
        }

        abort(404, 'صفحه‌ای که به دنبال آن هستید وجود ندارد یا حذف شده است.');
    }

    private function runMiddleware(string $middleware): void
    {
        match ($middleware) {
            'auth' => auth_user() ? null : redirect('/login?redirect=' . urlencode(current_path())),
            'admin' => is_admin() ? null : (auth_user() ? abort(403, 'این بخش فقط برای مدیران فروشگاه در دسترس است.') : redirect('/login?redirect=/admin')),
            'guest' => auth_user() ? redirect('/account') : null,
            default => null,
        };
    }
}
