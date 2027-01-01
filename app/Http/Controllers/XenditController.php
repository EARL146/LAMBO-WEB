<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;

final class XenditController
{
    public static function gatewayStatus(?Request $request = null): array
    {
        $secret  = trim((string) config('services.xendit.secret_key', ''));
        $webhook = trim((string) config('services.xendit.webhook_token', ''));
        $origin  = $request ? $request->getSchemeAndHttpHost() : rtrim((string) config('app.url', 'http://localhost:5188'), '/');

        $mode = str_starts_with($secret, 'xnd_production_')
            ? 'live'
            : ($secret !== '' ? 'test' : 'sandbox_demo');

        return [
            'gateway'           => 'Xendit Philippines',
            'configured'        => $secret !== '',
            'mode'              => $mode,
            'webhookConfigured' => $webhook !== '',
            'webhookUrl'        => $origin . '/api/webhooks/xendit',
        ];
    }

    public function status(Request $request): JsonResponse
    {
        return response()->json(['ok' => true] + self::gatewayStatus($request));
    }

    public function checkout(Request $request): JsonResponse
    {
        $serviceId   = trim((string) $request->input('serviceId', ''));
        $serviceName = trim((string) $request->input('serviceName', 'Lambo Web System'));
        $projTitle   = trim((string) $request->input('projectTitle', '')) ?: $serviceName;
        $plan        = (string) $request->input('paymentPlan', '50% Downpayment');
        $clientName  = trim((string) $request->input('clientName', 'Customer')) ?: 'Customer';
        $clientEmail = trim((string) $request->input('clientEmail', 'customer@lamboweb.ph')) ?: 'customer@lamboweb.ph';
        $modules     = is_array($request->input('selectedModules')) ? $request->input('selectedModules') : [];
        $notes       = trim((string) $request->input('notes', ''));

        // Authoritative price lookup from SQLite catalog_services when available
        $totalPeso = max(100, (int) preg_replace('/[^0-9]/', '', (string) $request->input('totalAmount', 25000)));
        if ($serviceId !== '') {
            $catRow = DB::table('catalog_services')->where('code', $serviceId)->first();
            if ($catRow) {
                $decoded = json_decode((string) $catRow->payload, true) ?: [];
                $dbPrice = (int) ($decoded['priceValue'] ?? preg_replace('/[^0-9]/', '', (string) ($catRow->price ?? 0)));
                if ($dbPrice >= 100) {
                    $totalPeso   = $dbPrice;
                    $serviceName = (string) ($decoded['name'] ?? $catRow->name ?? $serviceName);
                }
            }
        }

        $dueNow     = $plan === '100% Full Payment' ? $totalPeso : (int) round($totalPeso * 0.5);
        $balanceDue = max(0, $totalPeso - $dueNow);
        $orderCode  = 'ORD-XN-' . strtoupper(substr(bin2hex(random_bytes(3)), 0, 6));
        $payCode    = 'PAY-XN-' . strtoupper(substr(bin2hex(random_bytes(3)), 0, 6));
        $secret     = trim((string) config('services.xendit.secret_key', ''));
        $origin     = $request->getSchemeAndHttpHost();

        if ($secret === '') {
            return response()->json([
                'ok'              => true,
                'live'            => false,
                'mode'            => 'sandbox_demo',
                'orderCode'       => $orderCode,
                'paymentCode'     => $payCode,
                'serviceId'       => $serviceId,
                'serviceName'     => $serviceName,
                'projectTitle'    => $projTitle,
                'paymentPlan'     => $plan,
                'totalAmount'     => $totalPeso,
                'amountDue'       => $dueNow,
                'balanceDue'      => $balanceDue,
                'clientName'      => $clientName,
                'clientEmail'     => $clientEmail,
                'selectedModules' => $modules,
                'notes'           => $notes,
            ]);
        }

        try {
            $response = Http::withBasicAuth($secret, '')
                ->acceptJson()
                ->timeout(20)
                ->post('https://api.xendit.co/v2/invoices', [
                    'external_id'          => $orderCode,
                    'amount'               => max(20, $dueNow),
                    'currency'             => 'PHP',
                    'description'          => $projTitle . ' — ' . $plan . ' (' . $serviceName . ')',
                    'payer_email'          => $clientEmail,
                    'invoice_duration'     => 86400,
                    'customer'             => [
                        'given_names' => $clientName,
                        'email'       => $clientEmail,
                    ],
                    'items' => [[
                        'name'     => $projTitle . ' (' . $plan . ')',
                        'quantity' => 1,
                        'price'    => max(20, $dueNow),
                        'category' => $serviceName,
                    ]],
                    'success_redirect_url' => $origin . '/dashboard?xendit=success&order=' . urlencode($orderCode),
                    'failure_redirect_url' => $origin . '/dashboard?xendit=cancelled&order=' . urlencode($orderCode),
                ]);
        } catch (\Throwable $e) {
            return response()->json(['ok' => false, 'message' => 'Xendit connection error: ' . $e->getMessage()], 502);
        }

        if (! $response->successful()) {
            $errCode = (string) $response->json('error_code', '');
            $errMsg  = $errCode === 'REQUEST_FORBIDDEN_ERROR'
                ? 'Xendit API key needs "Money-In Products: Write" permission. Update your key permissions in Xendit Dashboard -> Settings -> Developers -> API Keys.'
                : (string) ($response->json('message') ?: 'Unable to create Xendit invoice.');
            return response()->json(['ok' => false, 'code' => $errCode, 'message' => $errMsg], 422);
        }

        $invoiceId  = (string) $response->json('id', '');
        $invoiceUrl = (string) $response->json('invoice_url', '');

        $this->saveOrderAndPayment(
            orderCode: $orderCode,
            payCode: $payCode,
            serviceId: $serviceId,
            serviceName: $serviceName,
            projTitle: $projTitle,
            clientName: $clientName,
            clientEmail: $clientEmail,
            totalPeso: $totalPeso,
            dueNow: $dueNow,
            balanceDue: $balanceDue,
            plan: $plan,
            modules: $modules,
            notes: $notes,
            method: 'Xendit Online Checkout',
            referenceNo: $invoiceId,
            paid: false
        );

        return response()->json([
            'ok'          => true,
            'live'        => true,
            'mode'        => str_starts_with($secret, 'xnd_production_') ? 'live' : 'test',
            'orderCode'   => $orderCode,
            'invoiceId'   => $invoiceId,
            'amountDue'   => $dueNow,
            'checkoutUrl' => $invoiceUrl,
        ]);
    }

    public function confirmDemo(Request $request): JsonResponse
    {
        $orderCode   = trim((string) $request->input('orderCode', '')) ?: ('ORD-XN-' . strtoupper(substr(bin2hex(random_bytes(3)), 0, 6)));
        $payCode     = trim((string) $request->input('paymentCode', '')) ?: ('PAY-XN-' . strtoupper(substr(bin2hex(random_bytes(3)), 0, 6)));
        $channel     = trim((string) $request->input('channel', 'GCash'));
        $serviceId   = trim((string) $request->input('serviceId', ''));
        $serviceName = trim((string) $request->input('serviceName', 'Lambo Web System'));
        $projTitle   = trim((string) $request->input('projectTitle', '')) ?: $serviceName;
        $plan        = (string) $request->input('paymentPlan', '50% Downpayment');
        $totalPeso   = max(100, (int) $request->input('totalAmount', 25000));
        $dueNow      = max(50, (int) $request->input('amountDue', (int) round($totalPeso * 0.5)));
        $balanceDue  = max(0, $totalPeso - $dueNow);
        $clientName  = trim((string) $request->input('clientName', 'Customer')) ?: 'Customer';
        $clientEmail = trim((string) $request->input('clientEmail', 'customer@lamboweb.ph'));
        $modules     = is_array($request->input('selectedModules')) ? $request->input('selectedModules') : [];
        $notes       = trim((string) $request->input('notes', ''));
        $ref         = 'XN-DEMO-' . date('Ymd') . '-' . random_int(1000, 9999);

        $saved = $this->saveOrderAndPayment(
            orderCode: $orderCode,
            payCode: $payCode,
            serviceId: $serviceId,
            serviceName: $serviceName,
            projTitle: $projTitle,
            clientName: $clientName,
            clientEmail: $clientEmail,
            totalPeso: $totalPeso,
            dueNow: $dueNow,
            balanceDue: $balanceDue,
            plan: $plan,
            modules: $modules,
            notes: $notes,
            method: $channel . ' (Xendit)',
            referenceNo: $ref,
            paid: true
        );

        return response()->json(['ok' => true, 'verified' => true] + $saved);
    }

    public function verify(string $orderCode): JsonResponse
    {
        $secret = trim((string) config('services.xendit.secret_key', ''));
        $payRow = DB::table('payments')->where('order_code', $orderCode)->first();
        if (! $payRow) {
            return response()->json(['ok' => false, 'message' => 'Order payment not found.'], 404);
        }
        if ($payRow->status === 'Verified') {
            return response()->json(['ok' => true, 'verified' => true, 'orderCode' => $orderCode]);
        }
        if ($secret === '' || trim((string) $payRow->reference_no) === '') {
            return response()->json(['ok' => true, 'verified' => false, 'orderCode' => $orderCode]);
        }

        $res = Http::withBasicAuth($secret, '')->acceptJson()->timeout(15)
            ->get('https://api.xendit.co/v2/invoices/' . urlencode((string) $payRow->reference_no));

        if (! $res->successful()) {
            return response()->json(['ok' => false, 'verified' => false], 422);
        }

        $invStatus = strtoupper((string) $res->json('status', ''));
        if (in_array($invStatus, ['PAID', 'SETTLED'], true)) {
            $channel = strtoupper((string) ($res->json('payment_channel') ?: $res->json('payment_method') ?: 'ONLINE'));
            $invId   = (string) ($res->json('id') ?: $payRow->reference_no);
            $this->markOrderPaid($orderCode, "Xendit ({$channel})", $invId);
            return response()->json(['ok' => true, 'verified' => true, 'orderCode' => $orderCode, 'reference' => $invId]);
        }

        return response()->json(['ok' => true, 'verified' => false, 'orderCode' => $orderCode]);
    }

    public function webhook(Request $request): JsonResponse
    {
        $expectedToken = trim((string) config('services.xendit.webhook_token', ''));
        if ($expectedToken !== '') {
            $incoming = (string) $request->header('x-callback-token', '');
            if ($incoming === '' || ! hash_equals($expectedToken, $incoming)) {
                return response()->json(['ok' => false, 'message' => 'Invalid callback token.'], 403);
            }
        }

        $payload   = $request->all();
        $data      = is_array($payload['data'] ?? null) ? $payload['data'] : $payload;
        $status    = strtoupper((string) ($data['status'] ?? ''));
        $orderCode = (string) ($data['external_id'] ?? '');

        if ($orderCode !== '' && in_array($status, ['PAID', 'SETTLED'], true)) {
            $channel = strtoupper((string) ($data['payment_channel'] ?? $data['payment_method'] ?? 'ONLINE'));
            $invId   = (string) ($data['id'] ?? 'XENDIT-WEBHOOK');
            $this->markOrderPaid($orderCode, "Xendit ({$channel})", $invId);
        }

        return response()->json(['ok' => true]);
    }

    private function saveOrderAndPayment(
        string $orderCode,
        string $payCode,
        string $serviceId,
        string $serviceName,
        string $projTitle,
        string $clientName,
        string $clientEmail,
        int $totalPeso,
        int $dueNow,
        int $balanceDue,
        string $plan,
        array $modules,
        string $notes,
        string $method,
        string $referenceNo,
        bool $paid
    ): array {
        $now      = now();
        $dateText = $now->format('M j, Y');
        $timeText = $now->format('g:i A');

        $orderPayload = [
            'id'                 => $orderCode,
            'clientName'         => $clientName,
            'clientEmail'        => $clientEmail,
            'serviceId'          => $serviceId,
            'service'            => $serviceName,
            'category'           => 'Full-Stack Systems',
            'projectTitle'       => $projTitle,
            'budget'             => '₱' . number_format($totalPeso),
            'totalAmount'        => $totalPeso,
            'paidAmount'         => $paid ? $dueNow : 0,
            'balanceDue'         => $paid ? $balanceDue : $totalPeso,
            'paymentPlan'        => $plan,
            'paymentStatus'      => $paid ? 'Verified Paid' : 'Awaiting Xendit',
            'paymentMethod'      => $method,
            'paymentReference'   => $referenceNo,
            'paymentDate'        => $dateText,
            'paymentTime'        => $timeText,
            'status'             => $paid ? 'Approved' : 'Pending',
            'submittedAt'        => $dateText . ' · ' . $timeText,
            'selectedModules'    => $modules,
            'customizationNotes' => $notes,
        ];

        $paymentPayload = [
            'id'            => $payCode,
            'orderId'       => $orderCode,
            'customerName'  => $clientName,
            'customerEmail' => $clientEmail,
            'serviceName'   => $serviceName,
            'projectTitle'  => $projTitle,
            'paymentPlan'   => $plan,
            'totalAmount'   => $totalPeso,
            'amountPaid'    => $dueNow,
            'balanceDue'    => $balanceDue,
            'method'        => $method,
            'referenceNo'   => $referenceNo,
            'paidDate'      => $dateText,
            'paidTime'      => $timeText,
            'status'        => $paid ? 'Verified' : 'Pending',
        ];

        DB::transaction(function () use ($orderCode, $payCode, $orderPayload, $paymentPayload, $now): void {
            DB::table('orders')->updateOrInsert(
                ['code' => $orderCode],
                [
                    'client_name'   => $orderPayload['clientName'],
                    'client_email'  => $orderPayload['clientEmail'],
                    'service'       => $orderPayload['service'],
                    'project_title' => $orderPayload['projectTitle'],
                    'budget'        => $orderPayload['budget'],
                    'status'        => $orderPayload['status'],
                    'payload'       => json_encode($orderPayload, JSON_UNESCAPED_UNICODE),
                    'updated_at'    => $now,
                    'created_at'    => $now,
                ]
            );

            DB::table('payments')->updateOrInsert(
                ['code' => $payCode],
                [
                    'order_code'    => $orderCode,
                    'customer_name' => $paymentPayload['customerName'],
                    'amount_paid'   => $paymentPayload['amountPaid'],
                    'method'        => $paymentPayload['method'],
                    'reference_no'  => $paymentPayload['referenceNo'],
                    'status'        => $paymentPayload['status'],
                    'payload'       => json_encode($paymentPayload, JSON_UNESCAPED_UNICODE),
                    'updated_at'    => $now,
                    'created_at'    => $now,
                ]
            );
        });

        return ['order' => $orderPayload, 'payment' => $paymentPayload];
    }

    private function markOrderPaid(string $orderCode, string $method, string $referenceNo): void
    {
        $now = now();
        $ord = DB::table('orders')->where('code', $orderCode)->first();
        $pay = DB::table('payments')->where('order_code', $orderCode)->first();

        if ($pay) {
            $pData = json_decode((string) $pay->payload, true) ?: [];
            $pData['status']      = 'Verified';
            $pData['method']      = $method;
            $pData['referenceNo'] = $referenceNo;
            DB::table('payments')->where('id', $pay->id)->update([
                'status'       => 'Verified',
                'method'       => $method,
                'reference_no' => $referenceNo,
                'payload'      => json_encode($pData, JSON_UNESCAPED_UNICODE),
                'updated_at'   => $now,
            ]);

            if ($ord) {
                $oData = json_decode((string) $ord->payload, true) ?: [];
                $paidAmt   = (int) ($pData['amountPaid'] ?? $pay->amount_paid);
                $totalAmt  = (int) ($pData['totalAmount'] ?? $paidAmt);
                $oData['paidAmount']       = $paidAmt;
                $oData['balanceDue']       = max(0, $totalAmt - $paidAmt);
                $oData['paymentStatus']    = 'Verified Paid';
                $oData['paymentMethod']    = $method;
                $oData['paymentReference'] = $referenceNo;
                $oData['status']           = 'Approved';
                DB::table('orders')->where('id', $ord->id)->update([
                    'status'     => 'Approved',
                    'payload'    => json_encode($oData, JSON_UNESCAPED_UNICODE),
                    'updated_at' => $now,
                ]);
            }
        }
    }
}
