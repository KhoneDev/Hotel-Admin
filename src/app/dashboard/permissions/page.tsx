"use client";

import React, { useEffect, useState, useCallback } from "react";
import Header from "@/components/Header";

interface UserData {
    id: string;
    name: string;
    email: string;
    role: string;
    permissions: string | null;
}

const MENU_ITEMS = [
    { key: "rooms", label: "ຈັດການຫ້ອງພັກ" },
    { key: "employees", label: "ຈັດການພະນັກງານ" },
    { key: "bookings", label: "ຈັດການການຈອງ" },
    { key: "calendar", label: "ປະຕິທິນຫ້ອງ" },
    { key: "attendance", label: "ເຂົ້າ-ອອກວຽກ" },
    { key: "expenses", label: "ຄ່າໃຊ້ຈ່າຍ" },
    { key: "profit-loss", label: "ລາຍງານກຳໄລ/ຂາດທຶນ" },
    { key: "customers", label: "ລູກຄ້າ" },
    { key: "promotions", label: "ໂປຣໂມຊັ່ນ" },
];

export default function PermissionsPage() {
    const [users, setUsers] = useState<UserData[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState<string | null>(null);
    const [permsMap, setPermsMap] = useState<Record<string, string[]>>({});

    const fetchUsers = useCallback(async () => {
        try {
            const res = await fetch("/api/users");
            const data = await res.json();
            setUsers(Array.isArray(data) ? data : []);
            const map: Record<string, string[]> = {};
            data.forEach((u: UserData) => {
                map[u.id] = u.permissions ? JSON.parse(u.permissions) : [];
            });
            setPermsMap(map);
        } catch {
            console.error("Failed to fetch users");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const togglePerm = (userId: string, key: string) => {
        setPermsMap((prev) => {
            const current = prev[userId] || [];
            return {
                ...prev,
                [userId]: current.includes(key)
                    ? current.filter((k) => k !== key)
                    : [...current, key],
            };
        });
    };

    const selectAll = (userId: string) => {
        setPermsMap((prev) => ({
            ...prev,
            [userId]: MENU_ITEMS.map((m) => m.key),
        }));
    };

    const clearAll = (userId: string) => {
        setPermsMap((prev) => ({ ...prev, [userId]: [] }));
    };

    const savePermissions = async (userId: string) => {
        setSaving(userId);
        try {
            await fetch("/api/users", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: userId, permissions: permsMap[userId] || [] }),
            });
        } catch {
            console.error("Save failed");
        } finally {
            setSaving(null);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    const staffUsers = users.filter((u) => u.role === "STAFF");

    return (
        <div>
            <Header title="ຈັດການສິດ" subtitle="ກຳນົດສິດການເຂົ້າເຖິງເມນູສຳລັບພະນັກງານ" />

            <div className="px-8 pb-8 space-y-6 animate-fade-in">
                {/* Admin info */}
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-3">
                    <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                    <p className="text-sm text-emerald-800">
                        <strong>Admin</strong> ມີສິດເຂົ້າເຖິງທຸກເມນູໂດຍອັດຕະໂນມັດ — ໜ້ານີ້ໃຊ້ກຳນົດສິດສຳລັບ <strong>Staff</strong> ເທົ່ານັ້ນ
                    </p>
                </div>

                {staffUsers.length === 0 ? (
                    <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
                        <p className="text-gray-400">ບໍ່ມີພະນັກງານ (Staff) ໃນລະບົບ</p>
                    </div>
                ) : (
                    staffUsers.map((user) => {
                        const perms = permsMap[user.id] || [];
                        return (
                            <div key={user.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                                {/* User Header */}
                                <div className="flex items-center justify-between px-6 py-4 bg-gray-50 border-b border-gray-100">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-sm">
                                            {user.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-900">{user.name}</p>
                                            <p className="text-xs text-gray-500">{user.email}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => selectAll(user.id)} className="btn btn-ghost btn-sm text-blue-600">
                                            ເລືອກທັງໝົດ
                                        </button>
                                        <button onClick={() => clearAll(user.id)} className="btn btn-ghost btn-sm text-gray-500">
                                            ລ້າງທັງໝົດ
                                        </button>
                                        <button
                                            onClick={() => savePermissions(user.id)}
                                            disabled={saving === user.id}
                                            className="btn btn-success btn-sm"
                                        >
                                            {saving === user.id ? "ກຳລັງບັນທຶກ..." : "💾 ບັນທຶກ"}
                                        </button>
                                    </div>
                                </div>

                                {/* Permission Checkboxes */}
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 p-6">
                                    {MENU_ITEMS.map((item) => (
                                        <label
                                            key={item.key}
                                            className={`flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-all ${perms.includes(item.key)
                                                ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                                                : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                                                }`}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={perms.includes(item.key)}
                                                onChange={() => togglePerm(user.id, item.key)}
                                                className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                                            />
                                            <span className="text-sm font-medium">{item.label}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
