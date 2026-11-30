<?php

namespace Tests\Feature\Security;

use App\Models\Role;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class CookieSessionSecurityTest extends SecurityTestCase
{
    private function makeUser(string $email): User
    {
        $user = User::create([
            'first_name' => 'Cookie',
            'last_name' => 'User',
            'email' => $email,
            'password' => Hash::make('Secret123!'),
        ]);

        $user->roles()->attach(Role::firstOrCreate(['name' => 'ciudadano'])->id);

        return $user;
    }

    private function login(User $user)
    {
        return $this->postJson('/api/auth/login', [
            'email' => $user->email,
            'password' => 'Secret123!',
        ])->assertOk();
    }

    public function test_login_establece_cookie_http_only_secure_y_samesite(): void
    {
        $response = $this->login($this->makeUser('cookie-flags@test.local'));

        $cookies = collect($response->headers->getCookies())->keyBy(fn ($cookie) => $cookie->getName());
        $this->assertTrue($cookies->get('occre_session')->isHttpOnly());
        $this->assertTrue($cookies->get('occre_session')->isSecure());
        $this->assertSame('lax', $cookies->get('occre_session')->getSameSite());
        $this->assertNotEmpty($response->headers->get('X-CSRF-Token'));
    }

    public function test_la_cookie_autentica_pero_las_escrituras_exigen_csrf(): void
    {
        $login = $this->login($this->makeUser('cookie-csrf@test.local'));
        $token = $login->json('token');
        $csrf = $login->headers->get('X-CSRF-Token');

        $this->withCredentials()->withUnencryptedCookie('occre_session', $token)
            ->getJson('/api/auth/profile')
            ->assertOk();

        $this->withCredentials()->withUnencryptedCookie('occre_session', $token)
            ->withUnencryptedCookie('occre_csrf', $csrf)
            ->postJson('/api/auth/logout')
            ->assertStatus(403);

        $this->withCredentials()->withUnencryptedCookie('occre_session', $token)
            ->withUnencryptedCookie('occre_csrf', $csrf)
            ->withHeader('X-CSRF-Token', $csrf)
            ->postJson('/api/auth/logout')
            ->assertOk();
    }

    public function test_logout_elimina_la_cookie_de_sesion(): void
    {
        $login = $this->login($this->makeUser('cookie-logout@test.local'));
        $token = $login->json('token');
        $csrf = $login->headers->get('X-CSRF-Token');

        $response = $this->withCredentials()->withUnencryptedCookie('occre_session', $token)
            ->withUnencryptedCookie('occre_csrf', $csrf)
            ->withHeader('X-CSRF-Token', $csrf)
            ->postJson('/api/auth/logout')
            ->assertOk();

        $cookies = collect($response->headers->getCookies())->keyBy(fn ($cookie) => $cookie->getName());
        $this->assertEmpty($cookies->get('occre_session')->getValue());
    }

    public function test_sin_cookie_ni_bearer_se_rechaza_el_acceso(): void
    {
        $this->getJson('/api/auth/profile')->assertStatus(401);
    }

    public function test_refresh_por_cookie_rota_el_token(): void
    {
        $login = $this->login($this->makeUser('cookie-refresh@test.local'));
        $oldToken = $login->json('token');
        $csrf = $login->headers->get('X-CSRF-Token');

        $response = $this->withCredentials()->withUnencryptedCookie('occre_session', $oldToken)
            ->withUnencryptedCookie('occre_csrf', $csrf)
            ->withHeader('X-CSRF-Token', $csrf)
            ->postJson('/api/auth/refresh')
            ->assertOk();

        $newToken = $response->json('token');
        $this->assertNotSame($oldToken, $newToken);

        // El token renovado debe ser utilizable (la rotación la aplica JWTAuth).
        $this->withHeader('Authorization', "Bearer {$newToken}")
            ->getJson('/api/auth/profile')
            ->assertOk();
    }
}
