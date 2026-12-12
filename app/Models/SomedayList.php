<?php

namespace App\Models;

use App\Casts\UtcMillisDateTime;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * A custom undated task column ("tasks without a date"), synced like a task (last-write-wins on `updated_at`).
 * The client owns every field except `user_id` and `version`.
 *
 * @property int $id
 * @property int $user_id
 * @property string $list_id
 * @property string $name
 * @property string $position
 * @property bool $hidden
 * @property CarbonImmutable $created_at
 * @property CarbonImmutable $updated_at
 * @property CarbonImmutable|null $deleted_at
 * @property int $version
 *
 * @phpstan-type SomedayListRecord array{
 *     id: string,
 *     name: string,
 *     position: string,
 *     hidden: bool,
 *     created_at: string,
 *     updated_at: string,
 *     deleted_at: string|null,
 * }
 */
#[Fillable(['list_id', 'name', 'position', 'hidden', 'created_at', 'updated_at', 'deleted_at'])]
class SomedayList extends Model
{
    /**
     * The longest list name, in characters, once trimmed.
     */
    public const int MAX_NAME_LENGTH = 48;

    public $timestamps = false;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'user_id' => 'integer',
            'hidden' => 'boolean',
            'created_at' => UtcMillisDateTime::class,
            'updated_at' => UtcMillisDateTime::class,
            'deleted_at' => UtcMillisDateTime::class,
            'version' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * The sync wire shape of the row, as pushed and pulled.
     *
     * @return SomedayListRecord
     */
    public function toRecord(): array
    {
        return [
            'id' => $this->list_id,
            'name' => $this->name,
            'position' => $this->position,
            // Use getAttribute() because Eloquent Model defines `protected $hidden = []`.
            'hidden' => (bool) $this->getAttribute('hidden'),
            'created_at' => $this->created_at->format(UtcMillisDateTime::WIRE_FORMAT),
            'updated_at' => $this->updated_at->format(UtcMillisDateTime::WIRE_FORMAT),
            'deleted_at' => $this->deleted_at?->format(UtcMillisDateTime::WIRE_FORMAT),
        ];
    }
}
