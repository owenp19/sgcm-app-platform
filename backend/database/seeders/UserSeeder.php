<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use RuntimeException;

class UserSeeder extends Seeder
{
    /**
     * Datos de demostración: solo local/testing, con opt-in explícito y
     * contraseñas fuertes. Nunca sobrescribe cuentas ni roles existentes.
     */
    public function run(): void
    {
        if (! config('seeding.demo.enabled') || ! app()->environment(config('seeding.demo.environments', []))) {
            return;
        }

        $this->createDemoUser($this->credentials('ciudadano'), 'ciudadano');
        $this->createDemoUser($this->credentials('funcionario'), 'funcionario');
    }

    /**
     * @return array{email: string, first_name: string, last_name: string, password: string}
     */
    private function credentials(string $key): array
    {
        $data = config("seeding.demo.{$key}", []);
        $email = $data['email'] ?? null;
        $password = $data['password'] ?? null;

        if (! is_string($email) || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
            throw new RuntimeException("Falta un correo válido para el usuario demo {$key}.");
        }

        if (! is_string($password) || ! $this->isStrong($password)) {
            throw new RuntimeException("La contraseña configurada para el usuario demo {$key} no cumple los requisitos de seguridad.");
        }

        return [
            'email' => $email,
            'first_name' => $data['first_name'] ?? 'Demo',
            'last_name' => $data['last_name'] ?? 'Usuario',
            'password' => $password,
        ];
    }

    private function isStrong(string $password): bool
    {
        return strlen($password) >= 12
            && preg_match('/[a-z]/', $password) === 1
            && preg_match('/[A-Z]/', $password) === 1
            && preg_match('/\d/', $password) === 1
            && preg_match('/[^A-Za-z0-9]/', $password) === 1;
    }

    /**
     * @param array{email: string, first_name: string, last_name: string, password: string} $credentials
     */
    private function createDemoUser(array $credentials, string $roleName): void
    {
        // firstOrCreate no modifica la contraseña de una cuenta existente.
        $user = User::firstOrCreate(
            ['email' => $credentials['email']],
            [
                'first_name' => $credentials['first_name'],
                'last_name' => $credentials['last_name'],
                'password' => Hash::make($credentials['password']),
            ]
        );

        if (! $user->wasRecentlyCreated) {
            return; // No tocar roles ni datos de cuentas preexistentes.
        }

        $roleId = DB::table('roles')->where('name', $roleName)->value('id');

        if ($roleId !== null) {
            $user->roles()->attach($roleId);
        }
    }
}
