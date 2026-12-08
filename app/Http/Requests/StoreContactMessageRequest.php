<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreContactMessageRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'email' => ['required', 'string', 'email', 'max:255'],
            'subject' => ['nullable', 'string', 'max:160'],
            'message' => ['required', 'string', 'min:10', 'max:2000'],
        ];
    }

    /**
     * Get custom validation error messages.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Ismingizni kiriting.',
            'name.min' => 'Ism kamida 2 ta belgidan iborat bo‘lishi kerak.',
            'name.max' => 'Ism 120 ta belgidan oshmasligi kerak.',
            'email.required' => 'Email manzilingizni kiriting.',
            'email.email' => 'To‘g‘ri email manzil kiriting.',
            'subject.max' => 'Mavzu 160 ta belgidan oshmasligi kerak.',
            'message.required' => 'Xabar matnini kiriting.',
            'message.min' => 'Xabar kamida 10 ta belgidan iborat bo‘lishi kerak.',
            'message.max' => 'Xabar 2000 ta belgidan oshmasligi kerak.',
        ];
    }
}
