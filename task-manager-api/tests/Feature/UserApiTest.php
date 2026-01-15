<?php

namespace Tests\Feature;

use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UserApiTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Test that all users can be listed.
     */
    public function test_can_list_all_users(): void
    {
        User::factory()->count(3)->create();

        $response = $this->getJson('/api/users');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
            ])
            ->assertJsonCount(3, 'data');
    }

    /**
     * Test that tasks for a specific user can be listed.
     */
    public function test_can_list_user_tasks(): void
    {
        $user = User::factory()->create();
        Task::factory()->count(5)->create([
            'user_id' => $user->id,
        ]);

        $response = $this->getJson("/api/users/{$user->id}/tasks");

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
            ])
            ->assertJsonCount(5, 'data');
    }

    /**
     * Test that a 404 is returned for non-existent user tasks.
     */
    public function test_returns_404_for_nonexistent_user_tasks(): void
    {
        $response = $this->getJson('/api/users/9999/tasks');

        $response->assertStatus(404)
            ->assertJson([
                'success' => false,
                'message' => 'User not found',
            ]);
    }
}
