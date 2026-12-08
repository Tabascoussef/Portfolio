import { Head, Link, router, useHttp } from "@inertiajs/react";
import {
    ArrowDown,
    ArrowUp,
    ExternalLink,
    ImageUp,
    Pencil,
    Plus,
    Save,
    Trash2,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { index, update, upload } from "@/actions/App/Http/Controllers/PortfolioContentController";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { dashboard, home } from "@/routes";
import {
    projectCategories,
    type PortfolioRow,
    type PortfolioValue,
} from "../jack/portfolio-content";

type Field = {
    label: string;
    type:
        | "text"
        | "textarea"
        | "boolean"
        | "group"
        | "position"
        | "angle"
        | "order"
        | "image"
        | "color"
        | "email"
        | "url";
    required: boolean;
};
type Draft = { rows: PortfolioRow[]; revision: number };
type Section = Draft & {
    label: string;
    fixed?: boolean;
    maxRows?: number;
    fields: Record<string, Field>;
};

const inputClass = "min-h-9 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm";
const limits = { position: [0, 100], angle: [-180, 180], order: [0, 150] } as const;

function ImageUpload({ onUpload }: { onUpload: (src: string) => void }) {
    const request = useHttp<{ image: File | null }, { src: string }>({ image: null });
    const [message, setMessage] = useState("");

    function send(file: File) {
        setMessage("");
        request.transform(() => ({ image: file }));
        void request
            .submit(upload(), {
                onSuccess: ({ src }) => onUpload(src),
                onError: () =>
                    setMessage("PNG, JPG, WEBP yoki GIF formatidagi 8 MB gacha rasm yuklang."),
                onHttpException: () => {
                    setMessage("Rasmni yuklab bo‘lmadi. Qayta urinib ko‘ring.");
                    return false;
                },
                onNetworkError: () => {
                    setMessage("Tarmoq bilan aloqa uzildi.");
                    return false;
                },
            })
            .catch(() => undefined);
    }

    return (
        <div className="flex flex-col items-start gap-1">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm focus-within:ring-2">
                <ImageUp size={16} aria-hidden="true" />
                {request.processing ? "Yuklanmoqda…" : "Rasm yuklash"}
                <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="sr-only"
                    disabled={request.processing}
                    onChange={(event) => {
                        const file = event.currentTarget.files?.[0];
                        if (file) send(file);
                        event.currentTarget.value = "";
                    }}
                />
            </label>
            {message && (
                <p role="alert" className="text-sm text-destructive">
                    {message}
                </p>
            )}
        </div>
    );
}

function EditorField({
    id,
    field,
    value,
    onChange,
}: {
    id: string;
    field: Field;
    value: PortfolioValue;
    onChange: (value: PortfolioValue) => void;
}) {
    const fieldValue = String(value ?? "");
    const range = field.type in limits ? limits[field.type as keyof typeof limits] : undefined;

    return (
        <div
            className={
                field.type === "textarea"
                    ? "flex flex-col gap-2 md:col-span-2"
                    : "flex flex-col gap-2"
            }
        >
            <label htmlFor={id} className="text-sm font-medium">
                {field.label}
            </label>
            {field.type === "textarea" ? (
                <textarea
                    id={id}
                    rows={4}
                    className={inputClass}
                    value={fieldValue}
                    required={field.required}
                    onChange={(event) => onChange(event.target.value)}
                />
            ) : field.type === "boolean" ? (
                <input
                    id={id}
                    type="checkbox"
                    className="size-5 accent-primary"
                    checked={Boolean(value)}
                    onChange={(event) => onChange(event.target.checked)}
                />
            ) : field.type === "group" ? (
                <select
                    id={id}
                    className={inputClass}
                    value={fieldValue}
                    onChange={(event) => onChange(event.target.value)}
                >
                    {Object.entries(projectCategories).map(([key, title]) => (
                        <option key={key} value={key}>
                            {title}
                        </option>
                    ))}
                </select>
            ) : (
                <Input
                    id={id}
                    type={range ? "number" : field.type === "image" ? "text" : field.type}
                    min={range?.[0]}
                    max={range?.[1]}
                    value={fieldValue}
                    required={field.required}
                    onChange={(event) =>
                        onChange(
                            range && event.target.value !== ""
                                ? event.target.valueAsNumber
                                : event.target.value,
                        )
                    }
                />
            )}
            {field.type === "image" && (
                <div className="flex items-start gap-3">
                    {fieldValue && (
                        <img
                            src={fieldValue}
                            alt=""
                            className="h-16 w-24 rounded border object-contain"
                            loading="lazy"
                        />
                    )}
                    <ImageUpload onUpload={onChange} />
                </div>
            )}
        </div>
    );
}

export default function PortfolioEditor({ sections }: { sections: Record<string, Section> }) {
    const [selected, select] = useState("profile");
    const [drafts, setDrafts] = useState<Record<string, Draft>>({});
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [saving, setSaving] = useState(false);
    const [status, setStatus] = useState("");
    const [editing, setEditing] = useState<string | null>(null);
    const current = sections[selected];
    const draft = drafts[selected] ?? current;

    function edit(transform: (rows: PortfolioRow[]) => PortfolioRow[]) {
        setStatus("");
        setDrafts((previous) => {
            const source = previous[selected] ?? current;
            return { ...previous, [selected]: { ...source, rows: transform(source.rows) } };
        });
    }

    function addRow() {
        if (draft.rows.length >= (current.maxRows ?? 150)) return;

        const id = Array.from(crypto.getRandomValues(new Uint8Array(12)), (byte) =>
            byte.toString(16).padStart(2, "0"),
        ).join("");
        const defaults = Object.fromEntries(
            Object.entries(current.fields).map(([key, field]) => [
                key,
                field.type === "boolean"
                    ? false
                    : field.type === "group"
                      ? "university"
                      : field.type === "color"
                        ? "#bca8ff"
                        : field.type === "position"
                          ? 50
                          : field.type in limits
                            ? 0
                            : "",
            ]),
        );
        edit((rows) => [...rows, { ...defaults, id }]);
        setEditing(id);
    }

    function moveRow(rowIndex: number, direction: number) {
        edit((rows) => {
            const next = [...rows];
            const destination = rowIndex + direction;
            [next[rowIndex], next[destination]] = [next[destination], next[rowIndex]];
            return next;
        });
    }

    function clearDraft() {
        setDrafts((previous) => {
            const next = { ...previous };
            delete next[selected];
            return next;
        });
    }

    function save(event: FormEvent) {
        event.preventDefault();
        setErrors({});
        setStatus("");
        router.put(
            update.url(selected),
            { rows: draft.rows, revision: draft.revision },
            {
                preserveScroll: true,
                onStart: () => setSaving(true),
                onFinish: () => setSaving(false),
                onSuccess: () => {
                    clearDraft();
                    setStatus("O‘zgarishlar saqlandi va saytda ko‘rinadi.");
                },
                onError: setErrors,
            },
        );
    }

    return (
        <div className="flex flex-col gap-5 p-4 md:p-6">
            <Head title="Portfolio kontenti" />
            <header className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-semibold tracking-tight">Portfolio kontenti</h1>
                <Button variant="outline" asChild>
                    <Link href={home()}>
                        Portfolioni ko‘rish <ExternalLink size={16} />
                    </Link>
                </Button>
            </header>
            <div className="grid items-start gap-5 lg:grid-cols-[15rem_minmax(0,1fr)]">
                <nav
                    aria-label="Kontent bo‘limlari"
                    className="flex flex-wrap gap-1 rounded-xl border p-2 lg:flex-col"
                >
                    {Object.entries(sections).map(([key, section]) => (
                        <Button
                            key={key}
                            type="button"
                            variant={key === selected ? "secondary" : "ghost"}
                            aria-current={key === selected ? "true" : undefined}
                            disabled={saving}
                            className="justify-start"
                            onClick={() => {
                                select(key);
                                setEditing(null);
                                setErrors({});
                                setStatus("");
                            }}
                        >
                            {section.label}
                            {drafts[key] ? " •" : ""}
                        </Button>
                    ))}
                </nav>
                <form
                    key={selected}
                    noValidate
                    onSubmit={save}
                    className="flex min-w-0 flex-col gap-3"
                >
                    <fieldset disabled={saving} className="flex min-w-0 flex-col gap-3">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
                            <h2 className="text-lg font-semibold">{current.label}</h2>
                            <div className="flex flex-wrap gap-2">
                                {!current.fixed && draft.rows.length < (current.maxRows ?? 150) && (
                                    <Button type="button" variant="outline" onClick={addRow}>
                                        <Plus size={16} /> Yangi yozuv
                                    </Button>
                                )}
                                {drafts[selected] && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={() => {
                                            clearDraft();
                                            setEditing(null);
                                            setErrors({});
                                        }}
                                    >
                                        Tahrirlarni bekor qilish
                                    </Button>
                                )}
                                <Button type="submit" disabled={saving || !drafts[selected]}>
                                    <Save size={16} /> {saving ? "Saqlanmoqda…" : "Saqlash"}
                                </Button>
                            </div>
                        </div>
                        {draft.rows.length === 0 && (
                            <p className="rounded-lg border p-4 text-sm text-muted-foreground">
                                Bu bo‘limda yozuvlar yo‘q.
                            </p>
                        )}
                        {draft.rows.map((row, rowIndex) => {
                            const expanded = editing === row.id;
                            const formId = `record-fields-${selected}-${rowIndex}`;
                            return (
                                <article key={row.id} className="rounded-lg border bg-card">
                                    <div className="flex flex-wrap items-start justify-between gap-3 p-4">
                                        <div className="min-w-0 flex-1 basis-48">
                                            <h3 className="break-words font-medium">
                                                {String(
                                                    row.title ||
                                                        row.alt ||
                                                        row.label ||
                                                        row.value ||
                                                        row.src ||
                                                        (selected === "profile"
                                                            ? "Profil"
                                                            : "Yangi yozuv"),
                                                )}
                                            </h3>
                                            {selected === "profile" && row.email && (
                                                <p className="break-words text-sm text-muted-foreground">
                                                    {String(row.email)}
                                                </p>
                                            )}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                aria-expanded={expanded}
                                                aria-controls={formId}
                                                onClick={() => setEditing(expanded ? null : row.id)}
                                            >
                                                <Pencil size={15} />{" "}
                                                {expanded ? "Yopish" : "Tahrirlash"}
                                            </Button>
                                            {!current.fixed && (
                                                <>
                                                    {draft.rows.length > 1 && (
                                                        <>
                                                            <Button
                                                                type="button"
                                                                size="icon"
                                                                variant="ghost"
                                                                aria-label="Yuqoriga ko‘chirish"
                                                                disabled={rowIndex === 0}
                                                                onClick={() =>
                                                                    moveRow(rowIndex, -1)
                                                                }
                                                            >
                                                                <ArrowUp size={16} />
                                                            </Button>
                                                            <Button
                                                                type="button"
                                                                size="icon"
                                                                variant="ghost"
                                                                aria-label="Pastga ko‘chirish"
                                                                disabled={
                                                                    rowIndex ===
                                                                    draft.rows.length - 1
                                                                }
                                                                onClick={() => moveRow(rowIndex, 1)}
                                                            >
                                                                <ArrowDown size={16} />
                                                            </Button>
                                                        </>
                                                    )}
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="destructive"
                                                        onClick={() => {
                                                            edit((rows) =>
                                                                rows.filter(
                                                                    (item) => item.id !== row.id,
                                                                ),
                                                            );
                                                            if (expanded) setEditing(null);
                                                        }}
                                                    >
                                                        <Trash2 size={16} /> O‘chirish
                                                    </Button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                    <div id={formId} hidden={!expanded}>
                                        {expanded && (
                                            <div className="grid gap-4 border-t p-4 md:grid-cols-2">
                                                {Object.entries(current.fields).map(
                                                    ([key, field]) => (
                                                        <EditorField
                                                            key={key}
                                                            id={`field-${selected}-${rowIndex}-${key}`}
                                                            field={field}
                                                            value={row[key] ?? null}
                                                            onChange={(value) =>
                                                                edit((rows) =>
                                                                    rows.map((item) =>
                                                                        item.id === row.id
                                                                            ? {
                                                                                  ...item,
                                                                                  [key]: value,
                                                                              }
                                                                            : item,
                                                                    ),
                                                                )
                                                            }
                                                        />
                                                    ),
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </article>
                            );
                        })}
                    </fieldset>
                    {Object.keys(errors).length > 0 && (
                        <ul
                            role="alert"
                            className="list-disc break-words rounded-lg border border-destructive/30 px-8 py-3 text-sm text-destructive"
                        >
                            {Object.entries(errors).map(([key, message]) => (
                                <li key={key}>{message}</li>
                            ))}
                        </ul>
                    )}
                    {status && (
                        <p role="status" className="text-sm font-medium">
                            {status}
                        </p>
                    )}
                </form>
            </div>
        </div>
    );
}

PortfolioEditor.layout = {
    breadcrumbs: [
        { title: "Dashboard", href: dashboard() },
        { title: "Portfolio kontenti", href: index() },
    ],
};
