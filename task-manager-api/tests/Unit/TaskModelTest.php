<?php

namespace Tests\Unit;

use App\Models\Task;
use PHPUnit\Framework\TestCase;

class TaskModelTest extends TestCase
{
    /**
     * Test that Task model has correct fillable attributes.
     */
    public function test_task_has_correct_fillable_attributes(): void
    {
        $task = new Task();

        $this->assertEquals(
            ['title', 'description', 'status', 'user_id'],
            $task->getFillable()
        );
    }

    /**
     * Test that Task model has correct status constants.
     */
    public function test_task_has_correct_status_constants(): void
    {
        $expectedStatuses = ['pending', 'in_progress', 'completed'];

        $this->assertEquals($expectedStatuses, Task::STATUSES);
    }
}
