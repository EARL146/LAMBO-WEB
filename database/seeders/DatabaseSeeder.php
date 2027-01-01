<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

final class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $now = now();

        DB::table('users')->updateOrInsert(
            ['email' => 'admin@gmail.com'],
            ['name' => 'Admin', 'role' => 'admin', 'updated_at' => $now, 'created_at' => $now]
        );
        DB::table('users')->updateOrInsert(
            ['email' => 'earlypajo@gmail.com'],
            ['name' => 'Earl P.', 'role' => 'customer', 'updated_at' => $now, 'created_at' => $now]
        );

        if (DB::table('bank_accounts')->count() === 0) {
            $banks = [
                ['id' => 'bank-bdo', 'bankName' => 'BDO Unibank', 'accountType' => 'Bank Account', 'accountName' => 'Lambo Web Digital Solutions', 'accountNumber' => '0048-9210-4418', 'branch' => 'Manila Main Branch', 'isPrimary' => true],
                ['id' => 'bank-bpi', 'bankName' => 'BPI Savings', 'accountType' => 'Bank Account', 'accountName' => 'Lambo Web Studio', 'accountNumber' => '3190-5582-10', 'branch' => 'Makati Ayala', 'isPrimary' => false],
                ['id' => 'bank-ub', 'bankName' => 'UnionBank PH', 'accountType' => 'Bank Account', 'accountName' => 'Lambo Web Dev', 'accountNumber' => '1094-2281-7740', 'branch' => 'Digital Business', 'isPrimary' => false],
                ['id' => 'bank-gcash', 'bankName' => 'GCash Business', 'accountType' => 'E-Wallet', 'accountName' => 'Lambo Web Studio', 'accountNumber' => '0917-824-5510', 'branch' => 'Instant Mobile Transfer', 'isPrimary' => false],
                ['id' => 'bank-maya', 'bankName' => 'Maya Business', 'accountType' => 'E-Wallet', 'accountName' => 'Lambo Web Studio', 'accountNumber' => '0917-824-5510', 'branch' => 'Instant QR / Mobile', 'isPrimary' => false],
            ];
            foreach ($banks as $b) {
                DB::table('bank_accounts')->insert([
                    'code'           => $b['id'],
                    'bank_name'      => $b['bankName'],
                    'account_type'   => $b['accountType'],
                    'account_name'   => $b['accountName'],
                    'account_number' => $b['accountNumber'],
                    'branch'         => $b['branch'],
                    'is_primary'     => $b['isPrimary'],
                    'payload'        => json_encode($b, JSON_UNESCAPED_UNICODE),
                    'created_at'     => $now,
                    'updated_at'     => $now,
                ]);
            }
        }
    }
}
