@php
    $locale = str_starts_with(strtolower((string) request()->getPreferredLanguage(['en', 'zh-CN', 'zh'])), 'zh')
        ? 'zh-CN'
        : \App\Support\Translations::tag(app()->getLocale());
    $isZh = str_starts_with(strtolower($locale), 'zh');
    $isRtl = app(\App\Support\Translations::class)->isRtl($locale);
    $appearance = request()->cookie('appearance', 'system');
@endphp
<!doctype html>
<html lang="{{ $locale }}" dir="{{ $isRtl ? 'rtl' : 'ltr' }}" @class(['dark' => $appearance === 'dark'])>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="robots" content="noindex, nofollow">
        <title>{{ $isZh ? '页面未找到' : 'Page not found' }} - {{ config('app.name', 'Plain Week') }}</title>
        <link rel="icon" href="/favicon.ico" sizes="32x32">
        <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        <script>
            (function () {
                const appearance = '{{ $appearance }}';
                if (appearance === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
                    document.documentElement.classList.add('dark');
                }
            })();
        </script>
        <!-- 自包含的 404 错误页：沿用 public/offline.html 与 app.css 的色彩体系，避免依赖构建产物 -->
        <style>
            :root {
                color-scheme: light dark;
                --background: oklch(1 0 0);
                --foreground: oklch(0.147 0.004 49.25);
                --muted-foreground: oklch(0.553 0.013 58.071);
                --primary: oklch(0.488 0.243 264.376);
                --primary-foreground: oklch(0.97 0.014 254.604);
                --border: oklch(0.923 0.003 48.717);
            }

            html.dark {
                --background: oklch(0.147 0.004 49.25);
                --foreground: oklch(0.985 0.001 106.423);
                --muted-foreground: oklch(0.709 0.01 56.259);
                --primary: oklch(0.424 0.199 265.638);
                --border: oklch(1 0 0 / 10%);
            }

            * {
                box-sizing: border-box;
            }

            body {
                display: grid;
                min-height: 100vh;
                margin: 0;
                padding: 1.5rem;
                place-items: center;
                background: var(--background);
                color: var(--foreground);
                font-family:
                    -apple-system, BlinkMacSystemFont, 'PingFang SC',
                    'Hiragino Sans GB', 'Microsoft YaHei', 'Inter Variable',
                    ui-sans-serif, system-ui, sans-serif;
                -webkit-font-smoothing: antialiased;
            }

            main {
                max-width: 24rem;
                text-align: center;
            }

            .code {
                display: inline-block;
                margin-bottom: 0.75rem;
                padding: 0.2rem 0.65rem;
                border: 1px solid var(--border);
                border-radius: 9999px;
                color: var(--muted-foreground);
                font-size: 0.75rem;
                font-weight: 600;
                letter-spacing: 0.04em;
            }

            h1 {
                margin: 0 0 0.5rem;
                font-size: 1.25rem;
                font-weight: 600;
            }

            p {
                margin: 0 0 1.5rem;
                color: var(--muted-foreground);
                font-size: 0.875rem;
                line-height: 1.5;
            }

            a {
                display: inline-flex;
                height: 2.25rem;
                align-items: center;
                padding-inline: 1rem;
                border-radius: 9999px;
                background: var(--primary);
                color: var(--primary-foreground);
                font-size: 0.875rem;
                font-weight: 500;
                text-decoration: none;
            }

            a:hover {
                opacity: 0.9;
            }
        </style>
    </head>
    <body>
        <main>
            <div class="code">404</div>
            <h1>{{ $isZh ? '找不到这个页面' : 'Page not found' }}</h1>
            <p>
                {{ $isZh
                    ? '你访问的地址不存在或已被移除，点击下方按钮返回周计划首页。'
                    : 'The page you are looking for does not exist or has been moved.' }}
            </p>
            <a href="/">{{ $isZh ? '返回周计划' : 'Back to planner' }}</a>
        </main>
    </body>
</html>
