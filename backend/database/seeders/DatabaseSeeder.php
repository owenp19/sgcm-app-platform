<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            RoleSeeder::class,
            ProcedureSeeder::class,
            AppointmentServiceSeeder::class,
            OfficeSeeder::class,
            TourismTariffSeeder::class,
            PopulationZoneSeeder::class,
        ]);

        // Los usuarios de demostración nunca se crean automáticamente en producción.
        if (config('seeding.demo.enabled') && app()->environment(config('seeding.demo.environments', []))) {
            $this->call(UserSeeder::class);
        }
    }
}
