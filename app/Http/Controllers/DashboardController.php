<?php

namespace App\Http\Controllers;

use App\Models\ContactMessage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Display the authenticated dashboard with portfolio contact messages.
     */
    public function index(): Response|RedirectResponse
    {
        if (Gate::denies('manage-portfolio')) {
            return to_route('home');
        }

        $messages = ContactMessage::query()
            ->latest()
            ->limit(50)
            ->get(['id', 'name', 'email', 'subject', 'message', 'read_at', 'created_at']);

        $totalMessages = ContactMessage::query()->count();
        $unreadMessages = ContactMessage::query()->whereNull('read_at')->count();

        return Inertia::render('dashboard', [
            'canManagePortfolio' => true,
            'messages' => $messages->map(fn (ContactMessage $message): array => [
                'id' => $message->id,
                'name' => $message->name,
                'email' => $message->email,
                'subject' => $message->subject,
                'message' => $message->message,
                'isRead' => $message->isRead(),
                'createdAt' => $message->created_at?->toIso8601String(),
            ])->all(),
            'stats' => [
                'total' => $totalMessages,
                'unread' => $unreadMessages,
            ],
        ]);
    }
}
