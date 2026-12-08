import { Head, Link, router } from "@inertiajs/react";
import { CheckCheck, ExternalLink, Inbox, Mail, MailOpen, Trash2 } from "lucide-react";
import { index as portfolioEditor } from "@/actions/App/Http/Controllers/PortfolioContentController";
import ContactMessageController from "@/actions/App/Http/Controllers/ContactMessageController";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { dashboard, home } from "@/routes";

interface MessageItem {
    id: number;
    name: string;
    email: string;
    subject: string | null;
    message: string;
    isRead: boolean;
    createdAt: string | null;
}

interface Props {
    canManagePortfolio: boolean;
    messages: MessageItem[];
    stats: {
        total: number;
        unread: number;
    };
}

function formatDate(isoString: string | null): string {
    if (!isoString) {
        return "";
    }

    return new Date(isoString).toLocaleString("uz-UZ", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

export default function Dashboard({ messages, stats, canManagePortfolio }: Props) {
    function toggleRead(messageId: number): void {
        router.patch(
            ContactMessageController.toggleRead.url(messageId),
            {},
            { preserveScroll: true },
        );
    }

    function deleteMessage(messageId: number): void {
        router.delete(ContactMessageController.destroy.url(messageId), {
            preserveScroll: true,
        });
    }

    return (
        <>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            {canManagePortfolio ? "Portfolio murojaatlari" : "Dashboard"}
                        </h1>
                        {canManagePortfolio && (
                            <p className="text-sm text-muted-foreground">
                                Saytning bog‘lanish formasi orqali kelgan xabarlar.
                            </p>
                        )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {canManagePortfolio && (
                            <Button asChild>
                                <Link href={portfolioEditor()}>
                                    Portfolio kontentini boshqarish
                                </Link>
                            </Button>
                        )}
                        <Button variant="outline" asChild>
                            <Link href={home()}>
                                Portfolioni ko‘rish
                                <ExternalLink className="ml-2 size-4" />
                            </Link>
                        </Button>
                    </div>
                </div>

                {canManagePortfolio && (
                    <>
                        <div className="grid gap-4 md:grid-cols-3">
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Jami xabarlar</CardDescription>
                                    <CardTitle className="flex items-center justify-between text-3xl">
                                        <span>{stats.total}</span>
                                        <Inbox className="size-5 text-muted-foreground" />
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>O‘qilmagan</CardDescription>
                                    <CardTitle className="flex items-center justify-between text-3xl">
                                        <span>{stats.unread}</span>
                                        <Mail className="size-5 text-muted-foreground" />
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>O‘qilgan</CardDescription>
                                    <CardTitle className="flex items-center justify-between text-3xl">
                                        <span>{Math.max(0, stats.total - stats.unread)}</span>
                                        <CheckCheck className="size-5 text-muted-foreground" />
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                        </div>

                        <Card>
                            <CardHeader>
                                <CardTitle>Xabarlar ro‘yxati</CardTitle>
                                <CardDescription>Oxirgi kelgan 50 ta murojaat</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {messages.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-12 text-center">
                                        <Inbox className="mb-3 size-8 text-muted-foreground" />
                                        <p className="text-sm font-medium">
                                            Hozircha xabarlar yo‘q
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            Portfolio saytidagi formadan yuborilgan xabarlar shu
                                            yerda ko‘rinadi.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="flex flex-col gap-4">
                                        {messages.map((item) => (
                                            <div
                                                key={item.id}
                                                className="flex flex-col gap-3 rounded-lg border p-4 transition-colors"
                                            >
                                                <div className="flex flex-wrap items-start justify-between gap-3">
                                                    <div className="space-y-1">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <span className="font-medium">
                                                                {item.name}
                                                            </span>
                                                            <Badge
                                                                variant={
                                                                    item.isRead
                                                                        ? "secondary"
                                                                        : "default"
                                                                }
                                                            >
                                                                {item.isRead ? "O‘qilgan" : "Yangi"}
                                                            </Badge>
                                                        </div>
                                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                                                            <a
                                                                href={`mailto:${item.email}`}
                                                                className="hover:underline"
                                                            >
                                                                {item.email}
                                                            </a>
                                                            {item.createdAt && (
                                                                <span>
                                                                    {formatDate(item.createdAt)}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-2">
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => toggleRead(item.id)}
                                                        >
                                                            {item.isRead ? (
                                                                <>
                                                                    <Mail className="mr-1.5 size-3.5" />
                                                                    O‘qilmagan
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <MailOpen className="mr-1.5 size-3.5" />
                                                                    O‘qildi
                                                                </>
                                                            )}
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="destructive"
                                                            onClick={() => deleteMessage(item.id)}
                                                            aria-label="Xabarni o‘chirish"
                                                        >
                                                            <Trash2 className="size-3.5" />
                                                        </Button>
                                                    </div>
                                                </div>

                                                {item.subject && (
                                                    <p className="text-sm font-medium">
                                                        {item.subject}
                                                    </p>
                                                )}

                                                <p className="text-sm whitespace-pre-line text-muted-foreground">
                                                    {item.message}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </>
                )}
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: "Dashboard",
            href: dashboard(),
        },
    ],
};
