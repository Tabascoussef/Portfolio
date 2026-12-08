<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use LogicException;

class SavePortfolioSectionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('manage-portfolio') ?? false;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        $definitions = config('portfolio.sections');
        $definition = $definitions[$this->route('section')] ?? abort(404);
        $fixed = $definition['fixed'] ?? false;
        $fields = $definition['fields'];

        $rules = [
            'revision' => ['required', 'integer', 'min:0'],
            'rows' => ['present', 'array', 'list', 'max:'.($definition['maxRows'] ?? 150)],
            'rows.*' => ['required', 'array:'.implode(',', ['id', ...array_keys($fields)])],
            'rows.*.id' => ['required', 'string', 'max:1000', 'distinct:strict'],
        ];

        if ($fixed) {
            $rules['rows'][] = 'size:'.count($definition['rows']);
            $rules['rows.*.id'][] = Rule::in(array_column($definition['rows'], 'id'));
        }

        foreach ($fields as $key => $field) {
            $rules["rows.*.$key"] = [
                $field['required'] ? 'required' : 'nullable',
                ...match ($field['type']) {
                    'textarea' => ['string', 'max:8000'],
                    'text' => ['string', 'max:500'],
                    'boolean' => ['boolean'],
                    'position' => ['integer', 'between:0,100'],
                    'angle' => ['integer', 'between:-180,180'],
                    'order' => ['integer', 'between:0,150'],
                    'color' => ['string', 'regex:/^#[A-Fa-f0-9]{6}$/D'],
                    'group' => [Rule::in(['university', 'ai', 'business', 'publications'])],
                    'url' => ['url:http,https', 'max:2048'],
                    'email' => ['email', 'max:255'],
                    'image' => ['string', 'max:2048', 'regex:~^(?:/(?:media|portfolio-media)/[a-zA-Z0-9/_.-]+|https?://[^\s]+)$~D', 'not_regex:~(?:^|/)\.\.(?:/|$)~'],
                    default => throw new LogicException('Invalid portfolio field type.'),
                },
            ];
        }

        return $rules;
    }
}
