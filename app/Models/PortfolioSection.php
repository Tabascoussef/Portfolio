<?php

namespace App\Models;

use Database\Factories\PortfolioSectionFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * @property string $key
 * @property list<array<string, string|int|bool|null>> $rows
 * @property int $revision
 */
#[Fillable(['key', 'rows', 'revision'])]
class PortfolioSection extends Model
{
    /** @use HasFactory<PortfolioSectionFactory> */
    use HasFactory;

    protected $primaryKey = 'key';

    public $incrementing = false;

    protected $keyType = 'string';

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['rows' => 'array', 'revision' => 'integer'];
    }
}
