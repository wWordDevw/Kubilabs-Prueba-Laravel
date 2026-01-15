<?php

namespace Database\Seeders;

use App\Models\Task;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create 1 sample user
        $user = User::factory()->create([
            'name' => 'Usuario Demo',
            'email' => 'demo@taskmanager.com',
        ]);

        // Create sample tasks for the user
        Task::factory()->create([
            'user_id' => $user->id,
            'title' => 'Mi primera tarea',
            'description' => 'Esta es una tarea de ejemplo pendiente',
            'status' => 'pending',
        ]);

        Task::factory()->create([
            'user_id' => $user->id,
            'title' => 'Tarea en progreso',
            'description' => 'Esta tarea está siendo trabajada',
            'status' => 'in_progress',
        ]);

        Task::factory()->create([
            'user_id' => $user->id,
            'title' => 'Tarea completada',
            'description' => 'Esta tarea ya fue finalizada',
            'status' => 'completed',
        ]);
    }
}
