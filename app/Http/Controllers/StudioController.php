<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\View\View;

final class StudioController
{
    private const TABLES = [
        'requests'        => 'orders',
        'projects'        => 'projects',
        'banks'           => 'bank_accounts',
        'payments'        => 'payments',
        'withdrawals'     => 'withdrawals',
        'chats'           => 'chat_threads',
        'catalogServices' => 'catalog_services',
        'catalogProjects' => 'catalog_projects',
    ];

    private const CATALOG_TABLES = [
        'services' => 'catalog_services',
        'projects' => 'catalog_projects',
    ];

    public function index(): View
    {
        return view('studio', ['boot' => $this->bootPayload(), 'route' => null]);
    }

    public function section(string $section): View
    {
        return view('studio', ['boot' => $this->bootPayload(), 'route' => $section]);
    }

    public function status(): JsonResponse
    {
        return response()->json([
            'ok'        => true,
            'framework' => 'Laravel ' . app()->version(),
            'php'       => PHP_VERSION,
            'counts'    => array_map(fn (string $tbl) => DB::table($tbl)->count(), self::TABLES),
        ]);
    }

    public function bootstrap(): JsonResponse
    {
        return response()->json($this->bootPayload());
    }

    public function sync(Request $request, string $collection): JsonResponse
    {
        $table = self::TABLES[$collection] ?? abort(404, 'Unknown collection.');
        $items = $request->input('items', []);
        if (! is_array($items)) {
            return response()->json(['ok' => false, 'message' => 'Invalid items array.'], 422);
        }

        $now = now();
        DB::transaction(function () use ($collection, $table, $items, $now): void {
            DB::table($table)->delete();
            foreach ($items as $idx => $item) {
                if (! is_array($item)) {
                    continue;
                }
                $code = (string) ($item['id'] ?? ($collection . '-' . ($idx + 1)));
                $row = match ($collection) {
                    'requests' => [
                        'code'          => $code,
                        'client_name'   => (string) ($item['clientName'] ?? 'Customer'),
                        'client_email'  => (string) ($item['clientEmail'] ?? ''),
                        'service'       => (string) ($item['service'] ?? 'Web Service'),
                        'project_title' => (string) ($item['projectTitle'] ?? ''),
                        'budget'        => (string) ($item['budget'] ?? ''),
                        'status'        => (string) ($item['status'] ?? 'Pending'),
                    ],
                    'projects' => [
                        'code'        => $code,
                        'name'        => (string) ($item['name'] ?? 'Project'),
                        'service'     => (string) ($item['service'] ?? 'Web System'),
                        'client_name' => (string) ($item['clientName'] ?? ''),
                        'status'      => (string) ($item['status'] ?? 'Planning'),
                        'progress'    => min(100, max(0, (int) ($item['progress'] ?? 0))),
                    ],
                    'banks' => [
                        'code'           => $code,
                        'bank_name'      => (string) ($item['bankName'] ?? ''),
                        'account_type'   => (string) ($item['accountType'] ?? 'Bank Account'),
                        'account_name'   => (string) ($item['accountName'] ?? ''),
                        'account_number' => (string) ($item['accountNumber'] ?? ''),
                        'branch'         => (string) ($item['branch'] ?? ''),
                        'is_primary'     => (bool) ($item['isPrimary'] ?? false),
                    ],
                    'payments' => [
                        'code'          => $code,
                        'order_code'    => (string) ($item['orderId'] ?? ''),
                        'customer_name' => (string) ($item['customerName'] ?? 'Customer'),
                        'amount_paid'   => max(0, (int) preg_replace('/[^0-9]/', '', (string) ($item['amountPaid'] ?? 0))),
                        'method'        => (string) ($item['method'] ?? ''),
                        'reference_no'  => (string) ($item['referenceNo'] ?? ''),
                        'status'        => (string) ($item['status'] ?? 'Paid'),
                    ],
                    'withdrawals' => [
                        'code'           => $code,
                        'bank_name'      => (string) ($item['bankName'] ?? ''),
                        'account_number' => (string) ($item['accountNumber'] ?? ''),
                        'amount'         => max(0, (int) preg_replace('/[^0-9]/', '', (string) ($item['amount'] ?? 0))),
                        'status'         => (string) ($item['status'] ?? 'Transferred to Bank'),
                    ],
                    'chats' => [
                        'code'           => $code,
                        'customer_name'  => (string) ($item['customerName'] ?? 'Customer'),
                        'customer_email' => (string) ($item['customerEmail'] ?? ''),
                    ],
                    'catalogServices', 'catalogProjects' => [
                        'code'       => $code,
                        'name'       => (string) ($item['name'] ?? 'Untitled'),
                        'category'   => (string) ($item['category'] ?? 'Website Development'),
                        'price'      => (string) ($item['startingPrice'] ?? $item['priceFormatted'] ?? ''),
                        'sort_order' => ($idx + 1) * 10,
                    ],
                };

                DB::table($table)->insert($row + [
                    'payload'    => json_encode($item, JSON_UNESCAPED_UNICODE),
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }

            if (in_array($collection, ['catalogServices', 'catalogProjects'], true)) {
                $this->markCatalogSeeded();
            }
            if ($collection === 'requests') {
                $this->markOrdersSeeded();
            }
        });

        return response()->json(['ok' => true, 'collection' => $collection, 'saved' => count($items)]);
    }

    public function upsertCatalog(Request $request, string $type, ?string $code = null): JsonResponse
    {
        $table = self::CATALOG_TABLES[$type] ?? abort(404, 'Unknown catalog type.');
        $item  = $request->input('item', $request->all());
        if (! is_array($item) || empty($item['name'])) {
            return response()->json(['ok' => false, 'message' => 'Item name is required.'], 422);
        }

        $itemCode = (string) ($code ?? $item['id'] ?? ($type . '-' . time()));
        $item['id'] = $itemCode;
        $now      = now();
        $existing = DB::table($table)->where('code', $itemCode)->first();
        $sort     = $existing
            ? (int) $existing->sort_order
            : ((int) (DB::table($table)->min('sort_order') ?? 10)) - 10;

        $values = [
            'name'       => (string) $item['name'],
            'category'   => (string) ($item['category'] ?? 'Website Development'),
            'price'      => (string) ($item['startingPrice'] ?? $item['priceFormatted'] ?? ''),
            'sort_order' => $sort,
            'payload'    => json_encode($item, JSON_UNESCAPED_UNICODE),
            'updated_at' => $now,
        ];

        if ($existing) {
            DB::table($table)->where('code', $itemCode)->update($values);
        } else {
            DB::table($table)->insert($values + ['code' => $itemCode, 'created_at' => $now]);
        }
        $this->markCatalogSeeded();

        return response()->json(['ok' => true, 'type' => $type, 'code' => $itemCode, 'item' => $item]);
    }

    public function deleteCatalog(string $type, string $code): JsonResponse
    {
        $table   = self::CATALOG_TABLES[$type] ?? abort(404, 'Unknown catalog type.');
        $deleted = DB::table($table)->where('code', $code)->delete();
        $this->markCatalogSeeded();

        return response()->json(['ok' => true, 'type' => $type, 'code' => $code, 'deleted' => $deleted]);
    }

    public function deleteOrder(string $code): JsonResponse
    {
        $deleted = DB::transaction(function () use ($code): int {
            DB::table('payments')
                ->where('order_code', $code)
                ->where('status', '!=', 'Verified')
                ->delete();

            return DB::table('orders')->where('code', $code)->delete();
        });
        $this->markOrdersSeeded();

        return response()->json(['ok' => true, 'code' => $code, 'deleted' => $deleted]);
    }

    public function deleteSelectedOrders(Request $request): JsonResponse
    {
        $codes = array_values(array_filter((array) $request->input('codes', []), 'is_string'));
        if ($codes === []) {
            return response()->json(['ok' => false, 'message' => 'No orders selected.'], 422);
        }

        $deleted = DB::transaction(function () use ($codes): int {
            DB::table('payments')
                ->whereIn('order_code', $codes)
                ->where('status', '!=', 'Verified')
                ->delete();

            return DB::table('orders')->whereIn('code', $codes)->delete();
        });
        $this->markOrdersSeeded();

        return response()->json(['ok' => true, 'codes' => $codes, 'deleted' => $deleted]);
    }

    public function clearOrders(): JsonResponse
    {
        $deleted = DB::transaction(function (): int {
            DB::table('payments')->where('status', '!=', 'Verified')->delete();

            return DB::table('orders')->delete();
        });
        $this->markOrdersSeeded();

        return response()->json(['ok' => true, 'deleted' => $deleted]);
    }

    public function auth(Request $request): JsonResponse
    {
        $email = strtolower(trim((string) $request->input('email', 'customer@lamboweb.ph')));
        $name  = trim((string) $request->input('name', 'Earl P.'));
        $role  = $email === 'admin@gmail.com' ? 'admin' : (string) $request->input('role', 'customer');

        DB::table('users')->updateOrInsert(
            ['email' => $email],
            ['name' => $name, 'role' => $role, 'updated_at' => now(), 'created_at' => now()]
        );

        return response()->json(['ok' => true, 'name' => $name, 'email' => $email, 'role' => $role]);
    }

    private function markCatalogSeeded(): void
    {
        DB::table('cache')->updateOrInsert(
            ['key' => 'lw_catalog_seeded'],
            ['value' => '1', 'expiration' => 2147483647]
        );
    }

    private function markOrdersSeeded(): void
    {
        DB::table('cache')->updateOrInsert(
            ['key' => 'lw_orders_seeded'],
            ['value' => '1', 'expiration' => 2147483647]
        );
    }

    private function bootPayload(): array
    {
        $out = [
            'stack' => [
                'framework' => 'Laravel ' . app()->version(),
                'php'       => PHP_VERSION,
            ],
            'catalogSeeded' => DB::table('cache')->where('key', 'lw_catalog_seeded')->exists(),
            'ordersSeeded'  => DB::table('cache')->where('key', 'lw_orders_seeded')->exists(),
            'xendit'        => XenditController::gatewayStatus(request()),
        ];
        foreach (self::TABLES as $key => $table) {
            $query = DB::table($table);
            $query = in_array($key, ['catalogServices', 'catalogProjects'], true)
                ? $query->orderBy('sort_order')->orderBy('id')
                : $query->orderBy('id');

            $out[$key] = $query
                ->pluck('payload')
                ->map(fn (string $json) => json_decode($json, true))
                ->filter()
                ->values()
                ->all();
        }
        return $out;
    }
}
