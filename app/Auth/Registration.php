<?php

namespace App\Auth;

use App\Models\User;

/**
 * Sign-up is open unless `REGISTRATION_ENABLED=false`, for private instances
 * where only existing accounts may log in. An instance with no users yet stays
 * open anyway, so its first account can still be created.
 */
final class Registration
{
    private static function enabled(): bool
    {
        return (bool) config('auth.registration.enabled');
    }

    public static function open(): bool
    {
        // 关闭公开注册时，仅在尚无任何用户时允许创建首个账号
        if (! self::enabled()) {
            return ! User::query()->exists();
        }

        // 开放注册时，若配置了最大用户数上限，则达到上限后自动关闭注册
        $maxUsers = (int) config('auth.registration.max_users', 0);
        if ($maxUsers > 0) {
            return User::query()->count() < $maxUsers;
        }

        return true;
    }
}
