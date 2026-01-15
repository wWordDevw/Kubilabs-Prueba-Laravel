<?php

namespace Tests\Feature;

use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TaskApiTest extends TestCase
{
    use RefreshDatabase;

    private string $apiToken = 'test-api-token';

    /**
     * Test that a user can create a task correctly.
     */
    public function test_user_can_create_task_successfully(): void
    {
        $user = User::factory()->create();

        $taskData = [
            'title' => 'Complete project documentation',
            'description' => 'Write comprehensive documentation for the API',
            'status' => 'pending',
            'user_id' => $user->id,
        ];

        $response = $this->postJson('/api/tasks', $taskData, [
            'Authorization' => 'Bearer ' . $this->apiToken,
        ]);

        $response->assertStatus(201)
            ->assertJson([
                'success' => true,
                'message' => 'Task created successfully',
            ])
            ->assertJsonPath('data.title', $taskData['title'])
            ->assertJsonPath('data.description', $taskData['description'])
            ->assertJsonPath('data.status', $taskData['status'])
            ->assertJsonPath('data.user_id', $user->id);

        $this->assertDatabaseHas('tasks', [
            'title' => $taskData['title'],
            'user_id' => $user->id,
        ]);
    }

    /**
     * Test that a task cannot be created with invalid data.
     */
    public function test_cannot_create_task_with_invalid_data(): void
    {
        $response = $this->postJson('/api/tasks', [
            'title' => 'abc', // Less than 5 characters
            'description' => str_repeat('a', 501), // More than 500 characters
            'status' => 'invalid_status', // Invalid status
            'user_id' => 9999, // Non-existent user
        ], [
            'Authorization' => 'Bearer ' . $this->apiToken,
        ]);

        $response->assertStatus(422)
            ->assertJson([
                'success' => false,
                'message' => 'Validation failed',
            ])
            ->assertJsonStructure([
                'errors' => [
                    'title',
                    'description',
                    'status',
                    'user_id',
                ],
            ]);

        $this->assertDatabaseMissing('tasks', [
            'title' => 'abc',
        ]);
    }

    /**
     * Test that a task can be deleted correctly.
     */
    public function test_task_can_be_deleted_successfully(): void
    {
        $user = User::factory()->create();
        $task = Task::factory()->create([
            'user_id' => $user->id,
            'title' => 'Task to be deleted',
        ]);

        $this->assertDatabaseHas('tasks', [
            'id' => $task->id,
        ]);

        $response = $this->deleteJson("/api/tasks/{$task->id}", [], [
            'Authorization' => 'Bearer ' . $this->apiToken,
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'message' => 'Task deleted successfully',
            ]);

        $this->assertDatabaseMissing('tasks', [
            'id' => $task->id,
        ]);
    }

    /**
     * Test that requests without API token are rejected.
     */
    public function test_requests_without_token_are_rejected(): void
    {
        $user = User::factory()->create();

        $response = $this->postJson('/api/tasks', [
            'title' => 'Test task title',
            'status' => 'pending',
            'user_id' => $user->id,
        ]);

        $response->assertStatus(401)
            ->assertJson([
                'success' => false,
                'message' => 'API token is required',
            ]);
    }

    /**
     * Test that requests with invalid API token are rejected.
     */
    public function test_requests_with_invalid_token_are_rejected(): void
    {
        $user = User::factory()->create();

        $response = $this->postJson('/api/tasks', [
            'title' => 'Test task title',
            'status' => 'pending',
            'user_id' => $user->id,
        ], [
            'Authorization' => 'Bearer invalid-token',
        ]);

        $response->assertStatus(401)
            ->assertJson([
                'success' => false,
                'message' => 'Invalid API token',
            ]);
    }

    /**
     * Test that a task can be updated correctly.
     */
    public function test_task_can_be_updated_successfully(): void
    {
        $task = Task::factory()->create([
            'title' => 'Original title',
            'status' => 'pending',
        ]);

        $response = $this->putJson("/api/tasks/{$task->id}", [
            'title' => 'Updated task title',
            'status' => 'in_progress',
        ], [
            'Authorization' => 'Bearer ' . $this->apiToken,
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'message' => 'Task updated successfully',
            ])
            ->assertJsonPath('data.title', 'Updated task title')
            ->assertJsonPath('data.status', 'in_progress');

        $this->assertDatabaseHas('tasks', [
            'id' => $task->id,
            'title' => 'Updated task title',
            'status' => 'in_progress',
        ]);
    }
}
