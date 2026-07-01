"use client";

import React, { useEffect, useState, useCallback } from "react";
import Header from "@/components/Header";
import Modal from "@/components/Modal";

interface UserData {
    id: string;
    name: string;
    email: string;
    role: "ADMIN" | "STAFF";
    permissions: string | null;
    createdAt: string;
}

const MENU_ITEMS = [
    { key: "rooms", label: "จัดการห้องพัก" },
    { key: "employees", label: "จัดการพนักงาน" },
    { key: "bookings", label: "จัดการการจอง" },
    { key: "calendar", label: "ปฏิทินห้อง" },
    { key: "attendance", label: "เข้า-ออกงาน" },
    { key: "expenses", label: "ค่าใช้จ่าย" },
    { key: "profit-loss", label: "รายงานกำไร/ขาดทุน" },
    { key: "customers", label: "ลูกค้า" },
    { key: "promotions", label: "โปรโมชั่น" },
];

export default function UsersPage() {
    const [users, setUsers] = useState<UserData[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showPermModal, setShowPermModal] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
    const [editingUser, setEditingUser] = useState<UserData | null>(null);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

    // Form states
    const [formName, setFormName] = useState("");
    const [formEmail, setFormEmail] = useState("");
    const [formPassword, setFormPassword] = useState("");
    const [formRole, setFormRole] = useState<"ADMIN" | "STAFF">("STAFF");
    const [formPerms, setFormPerms] = useState<string[]>([]);

    const fetchUsers = useCallback(async () => {
        try {
            const res = await fetch("/api/users");
            const data = await res.json();
            setUsers(Array.isArray(data) ? data : []);
        } catch {
            console.error("Failed to fetch users");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const showMsg = (type: "success" | "error", text: string) => {
        setMessage({ type, text });
        setTimeout(() => setMessage(null), 3000);
    };

    const resetForm = () => {
        setFormName("");
        setFormEmail("");
        setFormPassword("");
        setFormRole("STAFF");
        setFormPerms([]);
        setEditingUser(null);
    };

    const openCreateModal = () => {
        resetForm();
        setShowCreateModal(true);
    };

    const openEditModal = (user: UserData) => {
        setEditingUser(user);
        setFormName(user.name);
        setFormEmail(user.email);
        setFormPassword("");
        setFormRole(user.role);
        setFormPerms(user.permissions ? JSON.parse(user.permissions) : []);
        setShowCreateModal(true);
    };

    const openPermModal = (user: UserData) => {
        setEditingUser(user);
        setFormPerms(user.permissions ? JSON.parse(user.permissions) : []);
        setShowPermModal(true);
    };

    const handleCreateOrUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            if (editingUser) {
                // Update
                const body: Record<string, unknown> = {
                    id: editingUser.id,
                    name: formName,
                    email: formEmail,
                    role: formRole,
                    permissions: formPerms,
                };
                if (formPassword) body.password = formPassword;

                const res = await fetch("/api/users", {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(body),
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.error);
                showMsg("success", "อัปเดตผู้ใช้สำเร็จ");
            } else {
                // Create
                const res = await fetch("/api/users", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        name: formName,
                        email: formEmail,
                        password: formPassword,
                        role: formRole,
                        permissions: formPerms,
                    }),
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.error);
                showMsg("success", "สร้างผู้ใช้สำเร็จ");
            }

            setShowCreateModal(false);
            resetForm();
            fetchUsers();
        } catch (err) {
            showMsg("error", err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        setSaving(true);
        try {
            const res = await fetch(`/api/users?id=${id}`, { method: "DELETE" });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            showMsg("success", "ลบผู้ใช้สำเร็จ");
            fetchUsers();
        } catch (err) {
            showMsg("error", err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
        } finally {
            setSaving(false);
            setShowDeleteConfirm(null);
        }
    };

    const handleSavePerms = async () => {
        if (!editingUser) return;
        setSaving(true);
        try {
            const res = await fetch("/api/users", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: editingUser.id, permissions: formPerms }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            showMsg("success", "บันทึกสิทธิ์สำเร็จ");
            setShowPermModal(false);
            fetchUsers();
        } catch (err) {
            showMsg("error", err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
        } finally {
            setSaving(false);
        }
    };

    const togglePerm = (key: string) => {
        setFormPerms((prev) =>
            prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
        );
    };

    const getUserPerms = (user: UserData): string[] => {
        if (!user.permissions) return [];
        try { return JSON.parse(user.permissions); } catch { return []; }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div>
            <Header title="ຈັດການຜູ້ໃຊ້ງານ" subtitle="ສ້າງ ແກ້ໄຂ ລຶບ ແລະ ກຳນົດສິດຜູ້ໃຊ້ງານລະບົບ" />

            <div className="px-8 pb-8 space-y-6 animate-fade-in">
                {/* Message Toast */}
                {message && (
                    <div
                        className={`fixed top-4 right-4 z-[200] px-5 py-3 rounded-xl shadow-2xl text-sm font-medium animate-scale-in ${message.type === "success"
                            ? "bg-emerald-500 text-white"
                            : "bg-red-500 text-white"
                            }`}
                    >
                        {message.type === "success" ? "✅" : "❌"} {message.text}
                    </div>
                )}

                {/* Top bar */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-2.5 rounded-xl shadow-lg shadow-blue-500/20">
                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">ຜູ້ໃຊ້ທັງໝົດ</p>
                            <p className="text-2xl font-bold text-gray-900">{users.length}</p>
                        </div>
                    </div>
                    <button onClick={openCreateModal} className="btn btn-primary gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        ເພີ່ມຜູ້ໃຊ້ໃໝ່
                    </button>
                </div>

                {/* Info box */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
                    <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div className="text-sm text-blue-800">
                        <strong>Admin</strong> ມີສິດເຂົ້າເຖິງທຸກເມນູໂດຍອັດຕະໂນມັດ | <strong>Staff</strong> ຕ້ອງກຳນົດສິດເພື່ອໃຫ້ເຂົ້າເຖິງເມນູຕ່າງໆ
                    </div>
                </div>

                {/* Users Table */}
                <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-100">
                                    <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">ຜູ້ໃຊ້</th>
                                    <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Role</th>
                                    <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">ສິດ</th>
                                    <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">ວັນທີສ້າງ</th>
                                    <th className="text-right px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">ຈັດການ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {users.map((user) => {
                                    const perms = getUserPerms(user);
                                    return (
                                        <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm ${user.role === "ADMIN"
                                                        ? "bg-gradient-to-br from-amber-500 to-amber-600"
                                                        : "bg-gradient-to-br from-blue-500 to-blue-600"
                                                        }`}>
                                                        {user.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-gray-900">{user.name}</p>
                                                        <p className="text-xs text-gray-500">{user.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${user.role === "ADMIN"
                                                    ? "bg-amber-100 text-amber-800 border border-amber-200"
                                                    : "bg-blue-100 text-blue-800 border border-blue-200"
                                                    }`}>
                                                    {user.role === "ADMIN" ? "👑 Admin" : "👤 Staff"}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                {user.role === "ADMIN" ? (
                                                    <span className="text-xs text-emerald-600 font-medium">ເຂົ້າເຖິງທັງໝົດ</span>
                                                ) : perms.length > 0 ? (
                                                    <div className="flex flex-wrap gap-1">
                                                        {perms.slice(0, 3).map((p) => (
                                                            <span key={p} className="inline-flex px-2 py-0.5 rounded text-[10px] font-medium bg-gray-100 text-gray-600">
                                                                {MENU_ITEMS.find((m) => m.key === p)?.label || p}
                                                            </span>
                                                        ))}
                                                        {perms.length > 3 && (
                                                            <span className="inline-flex px-2 py-0.5 rounded text-[10px] font-medium bg-gray-100 text-gray-500">
                                                                +{perms.length - 3} ອື່ນໆ
                                                            </span>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-gray-400">ບໍ່ມີສິດ</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">
                                                {new Date(user.createdAt).toLocaleDateString("th-TH", {
                                                    year: "numeric",
                                                    month: "short",
                                                    day: "numeric",
                                                })}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-end gap-1">
                                                    {user.role === "STAFF" && (
                                                        <button
                                                            onClick={() => openPermModal(user)}
                                                            className="p-2 rounded-lg hover:bg-emerald-50 text-emerald-600 transition-colors"
                                                            title="จัดการสิทธิ์"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                                            </svg>
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => openEditModal(user)}
                                                        className="p-2 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors"
                                                        title="แก้ไข"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                        </svg>
                                                    </button>
                                                    <button
                                                        onClick={() => setShowDeleteConfirm(user.id)}
                                                        className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                                                        title="ลบ"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {users.length === 0 && (
                        <div className="text-center py-12 text-gray-400">
                            ບໍ່ມີຜູ້ໃຊ້ໃນລະບົບ
                        </div>
                    )}
                </div>
            </div>

            {/* Create/Edit User Modal */}
            <Modal
                isOpen={showCreateModal}
                onClose={() => { setShowCreateModal(false); resetForm(); }}
                title={editingUser ? "แก้ไขผู้ใช้" : "เพิ่มผู้ใช้ใหม่"}
                size="lg"
            >
                <form onSubmit={handleCreateOrUpdate} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อ-นามสกุล <span className="text-red-500">*</span></label>
                            <input
                                type="text"
                                value={formName}
                                onChange={(e) => setFormName(e.target.value)}
                                className="input"
                                placeholder="สมชาย ใจดี"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">อีเมล <span className="text-red-500">*</span></label>
                            <input
                                type="email"
                                value={formEmail}
                                onChange={(e) => setFormEmail(e.target.value)}
                                className="input"
                                placeholder="email@hotel.com"
                                required
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                รหัสผ่าน {editingUser ? "(เว้นว่างถ้าไม่เปลี่ยน)" : ""} {!editingUser && <span className="text-red-500">*</span>}
                            </label>
                            <input
                                type="password"
                                value={formPassword}
                                onChange={(e) => setFormPassword(e.target.value)}
                                className="input"
                                placeholder="••••••••"
                                required={!editingUser}
                                minLength={4}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">บทบาท <span className="text-red-500">*</span></label>
                            <select
                                value={formRole}
                                onChange={(e) => setFormRole(e.target.value as "ADMIN" | "STAFF")}
                                className="select"
                            >
                                <option value="STAFF">👤 Staff (พนักงาน)</option>
                                <option value="ADMIN">👑 Admin (ผู้ดูแลระบบ)</option>
                            </select>
                        </div>
                    </div>

                    {/* Permissions - only for STAFF */}
                    {formRole === "STAFF" && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">กำหนดสิทธิ์การเข้าถึง</label>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                {MENU_ITEMS.map((item) => (
                                    <label
                                        key={item.key}
                                        className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border cursor-pointer transition-all text-sm ${formPerms.includes(item.key)
                                            ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                                            : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                                            }`}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={formPerms.includes(item.key)}
                                            onChange={() => togglePerm(item.key)}
                                            className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                                        />
                                        <span className="font-medium">{item.label}</span>
                                    </label>
                                ))}
                            </div>
                            <div className="flex gap-2 mt-2">
                                <button
                                    type="button"
                                    onClick={() => setFormPerms(MENU_ITEMS.map((m) => m.key))}
                                    className="text-xs text-blue-600 hover:underline"
                                >
                                    เลือกทั้งหมด
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFormPerms([])}
                                    className="text-xs text-gray-500 hover:underline"
                                >
                                    ล้างทั้งหมด
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                        <button
                            type="button"
                            onClick={() => { setShowCreateModal(false); resetForm(); }}
                            className="btn btn-secondary"
                        >
                            ยกเลิก
                        </button>
                        <button type="submit" disabled={saving} className="btn btn-primary">
                            {saving ? "กำลังบันทึก..." : editingUser ? "💾 บันทึกการแก้ไข" : "✅ สร้างผู้ใช้"}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Permissions Modal */}
            <Modal
                isOpen={showPermModal}
                onClose={() => setShowPermModal(false)}
                title={`จัดการสิทธิ์ — ${editingUser?.name || ""}`}
                size="lg"
            >
                <div className="space-y-4">
                    <p className="text-sm text-gray-500">เลือกเมนูที่ผู้ใช้สามารถเข้าถึงได้</p>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {MENU_ITEMS.map((item) => (
                            <label
                                key={item.key}
                                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border cursor-pointer transition-all text-sm ${formPerms.includes(item.key)
                                    ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                                    : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                                    }`}
                            >
                                <input
                                    type="checkbox"
                                    checked={formPerms.includes(item.key)}
                                    onChange={() => togglePerm(item.key)}
                                    className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                                />
                                <span className="font-medium">{item.label}</span>
                            </label>
                        ))}
                    </div>
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => setFormPerms(MENU_ITEMS.map((m) => m.key))}
                            className="text-xs text-blue-600 hover:underline"
                        >
                            เลือกทั้งหมด
                        </button>
                        <button
                            type="button"
                            onClick={() => setFormPerms([])}
                            className="text-xs text-gray-500 hover:underline"
                        >
                            ล้างทั้งหมด
                        </button>
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                        <button onClick={() => setShowPermModal(false)} className="btn btn-secondary">ยกเลิก</button>
                        <button onClick={handleSavePerms} disabled={saving} className="btn btn-success">
                            {saving ? "กำลังบันทึก..." : "💾 บันทึกสิทธิ์"}
                        </button>
                    </div>
                </div>
            </Modal>

            {/* Delete Confirmation */}
            {showDeleteConfirm && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in" onClick={() => setShowDeleteConfirm(null)} />
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6 animate-scale-in">
                        <div className="text-center">
                            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.668 1.732-2.89L13.732 4.22c-.77-1.222-2.694-1.222-3.464 0L3.34 16.11c-.77 1.222.192 2.89 1.732 2.89z" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-1">ຢືນຢັນການລຶບ</h3>
                            <p className="text-sm text-gray-500 mb-4">
                                ຄຸນຕ້ອງການລຶບຜູ້ໃຊ້ <strong>{users.find((u) => u.id === showDeleteConfirm)?.name}</strong> ຫຼືບໍ່? ການດຳເນີນການນີ້ບໍ່ສາມາດຍ້ອນກັບໄດ້
                            </p>
                            <div className="flex gap-3">
                                <button onClick={() => setShowDeleteConfirm(null)} className="btn btn-secondary flex-1">ยกเลิก</button>
                                <button
                                    onClick={() => handleDelete(showDeleteConfirm)}
                                    disabled={saving}
                                    className="btn flex-1 bg-red-500 hover:bg-red-600 text-white"
                                >
                                    {saving ? "ກຳລັງລຶບ..." : "🗑️ ລຶບ"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
