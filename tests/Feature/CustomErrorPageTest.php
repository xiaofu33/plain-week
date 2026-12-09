<?php

use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('unknown routes render the custom 404 page with a relative home link', function () {
    $this->get('/this-page-does-not-exist')
        ->assertNotFound()
        ->assertSee('404')
        ->assertSee('href="/"', escape: false)
        ->assertSee('<meta name="robots" content="noindex, nofollow">', escape: false);
});

test('custom 404 page renders Simplified Chinese copy for zh-CN browsers', function () {
    $this->withHeaders(['Accept-Language' => 'zh-CN,zh;q=0.9'])
        ->get('/missing-route')
        ->assertNotFound()
        ->assertSee('找不到这个页面')
        ->assertSee('返回周计划');
});
