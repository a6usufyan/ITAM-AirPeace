<?php

namespace App\Console\Commands;

use App\Models\Role;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class CreateAdminUser extends Command
{
    protected $signature = 'itam:create-admin';

    protected $description = 'Create the initial ITAM administrator account';

    public function handle(): int
    {
        $adminRole = Role::where('name', 'Admin')->first();

        if (!$adminRole) {
            $this->error('Admin role not found. Run the database seeders first.');

            return self::FAILURE;
        }

        $adminExists = User::where('role_id', $adminRole->id)->exists();

        if ($adminExists) {
            $this->error('An Admin account already exists.');

            return self::FAILURE;
        }

        $name = $this->ask('Administrator name');
        $email = $this->ask('Administrator email');
        $employeeNumber = $this->ask('Employee number (optional)');

        $password = $this->secret('Password');
        $passwordConfirmation = $this->secret('Confirm password');
        //$this->secret() unlike $this->ask() hides the password as it is typed in the terminal.

        $validator = Validator::make([
            'name' => $name,
            'email' => $email,
            'employee_number' => $employeeNumber ?: null,
            'password' => $password,
            'password_confirmation' => $passwordConfirmation,
        ], [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'employee_number' => ['nullable', 'string', 'max:255', 'unique:users,employee_number'],
            'password' => ['required', 'string', 'min:12', 'confirmed'],
        ]); //min:12 requires a password of at least 12 characters.
            //unique:users,email prevents duplicate email addresses.
            //department_id => null - the initial administrator isn't assigned
            //to a department because the Admin role manages the system rather
            //than belonging to a particular department.

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }

        User::create([
            'name' => $name,
            'email' => $email,
            'employee_number' => $employeeNumber ?: null,
            'password' => Hash::make($password),
            //Hash::make() hashes the password before saving it.
            //the database never stores the original password.
            'role_id' => $adminRole->id,
            'department_id' => null,
            'is_active' => true,
        ]);

        $this->newLine();
        $this->info('Initial Admin account created successfully.');

        return self::SUCCESS;
    }
}