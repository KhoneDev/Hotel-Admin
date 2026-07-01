"use client";

import { useRouter } from "next/navigation";

interface HeaderProps {
    title: string;
    subtitle?: string;
}

export default function Header({ title, subtitle }: HeaderProps) {
    const router = useRouter();

    const handleLogout = async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/login");
        router.refresh();
    };

    return (
        <header className="flex items-center justify-between px-8 py-5">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                    {title}
                </h1>
                {subtitle && (
                    <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>
                )}
            </div>
            <div className="flex items-center gap-3">
                <button
                    onClick={handleLogout}
                    className="btn btn-secondary btn-sm gap-1.5"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    ອອກຈາກລະບົບ
                </button>
            </div>
        </header>
    );
}
