<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Support\Facades\DB;

class UserPolicy
{
    /**
     * Autorización centralizada para cambiar roles.
     *
     * - Solo administradores pueden gestionar roles.
     * - Nadie puede modificar sus propios roles.
     * - La última cuenta administradora no puede ser degradada.
     */
    public function updateRoles(User $user, User $target, array $roles): bool
    {
        if (! $user->hasRole('admin') || $user->is($target)) {
            return false;
        }

        $targetIsAdmin = $target->hasRole('admin');
        $keepsAdmin = in_array('admin', $roles, true);

        return ! $targetIsAdmin || $keepsAdmin || $this->adminCount() > 1;
    }

    private function adminCount(): int
    {
        $adminRoleId = DB::table('roles')->where('name', 'admin')->value('id');

        if ($adminRoleId === null) {
            return 0;
        }

        return (int) DB::table('user_roles')
            ->where('role_id', $adminRoleId)
            ->distinct()
            ->count('user_id');
    }
}
