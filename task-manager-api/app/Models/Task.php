<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Task extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'title',
        'description',
        'status',
        'user_id',
    ];

    /**
     * The allowed status values for a task.
     */
    public const STATUSES = ['pending', 'in_progress', 'completed'];

    /**
     * Get the user that owns the task.
     *
     * Relationship: Task -> User (Many to One)
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
