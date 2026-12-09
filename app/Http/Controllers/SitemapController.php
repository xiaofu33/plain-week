<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\Response;

class SitemapController extends Controller
{
    /**
     * 生成动态 sitemap.xml；当开启 APP_NOINDEX 时返回 404 以关闭站点索引。
     * URL 基于当前请求源生成，兼容 IP 过渡期与未来域名接入，避免跨源链接。
     */
    public function __invoke(Request $request): Response
    {
        abort_if((bool) config('app.noindex'), 404);

        $baseUrl = rtrim($request->getSchemeAndHttpHost(), '/');
        $paths = ['/'];

        if ((bool) config('saas.enabled')) {
            $paths[] = '/terms';
            $paths[] = '/privacy';
        }

        $urls = array_map(function (string $path) use ($baseUrl): string {
            $loc = htmlspecialchars($baseUrl.$path, ENT_XML1 | ENT_QUOTES, 'UTF-8');

            return "    <url>\n        <loc>{$loc}</loc>\n    </url>";
        }, $paths);

        $xml = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n"
            ."<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n"
            .implode("\n", $urls)."\n"
            ."</urlset>\n";

        return response($xml)->header('Content-Type', 'application/xml; charset=UTF-8');
    }
}
