<?php

use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('sitemap lists public pages matching the current request host', function () {
    $this->get('http://129.204.148.229:5182/sitemap.xml')
        ->assertOk()
        ->assertHeader('Content-Type', 'application/xml; charset=UTF-8')
        ->assertSee('<loc>http://129.204.148.229:5182/</loc>', escape: false)
        ->assertDontSee('/terms')
        ->assertDontSee('/privacy')
        ->assertCookieMissing(config('session.cookie'));
});

test('sitemap includes legal pages in SaaS mode', function () {
    config(['saas.enabled' => true]);

    $this->get('http://129.204.148.229:5182/sitemap.xml')
        ->assertOk()
        ->assertSee('<loc>http://129.204.148.229:5182/</loc>', escape: false)
        ->assertSee('<loc>http://129.204.148.229:5182/terms</loc>', escape: false)
        ->assertSee('<loc>http://129.204.148.229:5182/privacy</loc>', escape: false);
});

test('APP_NOINDEX hides the sitemap', function () {
    config(['app.noindex' => true]);

    $this->get(route('sitemap'))->assertNotFound();
});

test('robots.txt points sitemap to the current request host and port', function () {
    $this->get('http://129.204.148.229:5182/robots.txt')
        ->assertOk()
        ->assertContent("User-agent: *\nDisallow:\n\nSitemap: http://129.204.148.229:5182/sitemap.xml\n");
});
