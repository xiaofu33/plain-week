<?php

use App\Actions\Sync\SyncFormat;
use App\Models\SomedayList;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('pushes and pulls custom someday lists with last-write-wins for sync format 4', function () {
    $user = User::factory()->create();

    $record = [
        'id' => 'someday-0',
        'name' => 'idea',
        'position' => 'a0',
        'hidden' => false,
        'created_at' => '2026-12-12T10:00:00.000Z',
        'updated_at' => '2026-12-12T10:00:00.000Z',
        'deleted_at' => null,
    ];

    $this->actingAs($user)
        ->withHeaders([SyncFormat::HEADER => (string) SyncFormat::SomedayLists->value])
        ->postJson('/sync/push', [
            'tasks' => [],
            'someday_lists' => [$record],
        ])
        ->assertOk();

    // Older write is ignored by LWW.
    $this->actingAs($user)
        ->withHeaders([SyncFormat::HEADER => (string) SyncFormat::SomedayLists->value])
        ->postJson('/sync/push', [
            'tasks' => [],
            'someday_lists' => [[
                ...$record,
                'name' => 'stale',
                'updated_at' => '2026-12-12T09:00:00.000Z',
            ]],
        ])
        ->assertOk();

    expect(SomedayList::query()->where('user_id', $user->id)->where('list_id', 'someday-0')->value('name'))
        ->toBe('idea');

    // Format 4 pull returns someday_lists with a strict boolean `hidden` value.
    $this->actingAs($user)
        ->withHeaders([SyncFormat::HEADER => (string) SyncFormat::SomedayLists->value])
        ->getJson('/sync/pull?cursor=0')
        ->assertOk()
        ->assertJsonPath('someday_lists.0.id', 'someday-0')
        ->assertJsonPath('someday_lists.0.name', 'idea')
        ->assertJsonPath('someday_lists.0.hidden', false);

    // Format 3 pull omits someday_lists.
    $this->actingAs($user)
        ->withHeaders([SyncFormat::HEADER => (string) SyncFormat::Labels->value])
        ->getJson('/sync/pull?cursor=0')
        ->assertOk()
        ->assertJsonMissingPath('someday_lists');
});
