<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\Response;

class RobotsController extends Controller
{
    /**
     * robots.txt: allow everything (with Sitemap URL matching the current origin),
     * or disallow all crawlers when APP_NOINDEX is on.
     */
    public function __invoke(Request $request): Response
    {
        if (config('app.noindex')) {
            return response("User-agent: *\nDisallow: /\n")->header('Content-Type', 'text/plain; charset=UTF-8');
        }

        $sitemapUrl = rtrim($request->getSchemeAndHttpHost(), '/').'/sitemap.xml';
        $rules = "User-agent: *\nDisallow:\n\nSitemap: {$sitemapUrl}\n";

        return response($rules)->header('Content-Type', 'text/plain; charset=UTF-8');
    }
}
