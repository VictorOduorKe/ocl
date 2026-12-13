<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactEnquiry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ContactEnquiryAdminController extends Controller
{
    /**
     * List all submitted inquiries with filtering & search.
     */
    public function index(Request $request): JsonResponse
    {
        $query = ContactEnquiry::query();

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        if ($request->filled('category')) {
            $query->where('category', $request->input('category'));
        }

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('full_name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('subject', 'like', "%{$search}%")
                  ->orWhere('reference_number', 'like', "%{$search}%");
            });
        }

        $enquiries = $query->orderBy('created_at', 'desc')
            ->paginate($request->input('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => $enquiries->items(),
            'pagination' => [
                'current_page' => $enquiries->currentPage(),
                'last_page' => $enquiries->lastPage(),
                'per_page' => $enquiries->perPage(),
                'total' => $enquiries->total(),
            ]
        ]);
    }

    /**
     * Show single enquiry and mark as READ if previously NEW.
     */
    public function show(int $id): JsonResponse
    {
        $enquiry = ContactEnquiry::findOrFail($id);

        if ($enquiry->status === 'NEW') {
            $enquiry->update(['status' => 'READ']);
        }

        return response()->json([
            'success' => true,
            'data' => $enquiry
        ]);
    }

    /**
     * Update enquiry status and internal administrative notes.
     */
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $enquiry = ContactEnquiry::findOrFail($id);

        $validated = $request->validate([
            'status' => ['required', Rule::in(['NEW', 'READ', 'IN_PROGRESS', 'RESPONDED', 'CLOSED'])],
            'admin_notes' => 'nullable|string|max:5000',
        ]);

        $updateData = [
            'status' => $validated['status'],
        ];

        if ($request->has('admin_notes')) {
            $updateData['admin_notes'] = $validated['admin_notes'];
        }

        if ($validated['status'] === 'RESPONDED' && !$enquiry->responded_at) {
            $updateData['responded_at'] = now();
            $updateData['responded_by'] = $request->user()->id;
        }

        $enquiry->update($updateData);

        return response()->json([
            'success' => true,
            'message' => 'Enquiry status updated successfully.',
            'data' => $enquiry->fresh()
        ]);
    }

    /**
     * Soft delete an enquiry.
     */
    public function destroy(int $id): JsonResponse
    {
        $enquiry = ContactEnquiry::findOrFail($id);
        $enquiry->delete();

        return response()->json([
            'success' => true,
            'message' => 'Contact enquiry archived.'
        ]);
    }
}
