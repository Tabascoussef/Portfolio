<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreContactMessageRequest;
use App\Models\ContactMessage;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class ContactMessageController extends Controller
{
    /**
     * Store a newly submitted portfolio contact message.
     */
    public function store(StoreContactMessageRequest $request): RedirectResponse
    {
        ContactMessage::query()->create(
            $request->safe()->only(['name', 'email', 'subject', 'message']),
        );

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Xabaringiz muvaffaqiyatli yuborildi!',
        ]);

        return back();
    }

    /**
     * Toggle the read status of a contact message.
     */
    public function toggleRead(ContactMessage $contactMessage): RedirectResponse
    {
        $contactMessage->read_at = $contactMessage->isRead() ? null : now();
        $contactMessage->save();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $contactMessage->isRead()
                ? 'Xabar o‘qilgan deb belgilandi.'
                : 'Xabar o‘qilmagan deb belgilandi.',
        ]);

        return back();
    }

    /**
     * Remove the specified contact message from storage.
     */
    public function destroy(ContactMessage $contactMessage): RedirectResponse
    {
        $contactMessage->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Xabar o‘chirildi.',
        ]);

        return back();
    }
}
