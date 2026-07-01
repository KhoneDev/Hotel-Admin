"use client";

import React, { useEffect, useState, useCallback } from "react";
import Header from "@/components/Header";
import Modal from "@/components/Modal";
import SearchFilter from "@/components/SearchFilter";

interface Expense {
    id: string;
    title: string;
    category: string;
    amount: number;
    description: string | null;
    date: string;
}

const categories = [
    "ຄ່າອາຫານ", "ຄ່ານ້ຳ-ໄຟ", "ຄ່າຈ้าง", "ຄ່າສ້ອມແປງ",
    "ຄ່າທຳຄວາມສະອາດ", "ຄ່າອຸປະກອນ", "ຄ່າການຕະຫຼາດ", "ອື່ນໆ",
];

export default function ExpensesPage() {
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        title: "", category: "ຄ່າອາຫານ", amount: "", description: "", date: new Date().toISOString().split("T")[0],
    });
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const fetchExpenses = useCallback(async () => {
        try {
            const params = new URLSearchParams();
            if (search) params.set("search", search);
            if (categoryFilter) params.set("category", categoryFilter);
            const res = await fetch(`/api/expenses?${params}`);
            const data = await res.json();
            setExpenses(data);
        } catch { console.error("Failed to fetch"); }
        finally { setLoading(false); }
    }, [search, categoryFilter]);

    useEffect(() => { fetchExpenses(); }, [fetchExpenses]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault(); setError(""); setSaving(true);
        try {
            const res = await fetch("/api/expenses", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });
            const data = await res.json();
            if (!res.ok) { setError(data.error || "ບັນທຶກບໍ່ສຳເລັດ"); setSaving(false); return; }
            setShowModal(false); fetchExpenses();
        } catch { setError("ເກີດຂໍ້ຜິດພາດ"); }
        finally { setSaving(false); }
    };

    const handleDelete = async (exp: Expense) => {
        if (!confirm(`ຕ້ອງການລຶບລາຍການ "${exp.title}" ຫຼືບໍ່?`)) return;
        try {
            const res = await fetch(`/api/expenses/${exp.id}`, { method: "DELETE" });
            if (res.ok) fetchExpenses();
        } catch { console.error("Delete failed"); }
    };

    const formatCurrency = (n: number) =>
        new Intl.NumberFormat("th-TH", { style: "currency", currency: "THB" }).format(n);

    const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);

    const categoryTotals = expenses.reduce((acc, e) => {
        acc[e.category] = (acc[e.category] || 0) + e.amount;
        return acc;
    }, {} as Record<string, number>);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div>
            <Header title="ຄ່າໃຊ້ຈ່າຍ" subtitle={`ລາຍການຄ່າໃຊ້ຈ່າຍທັງໝົດ ${expenses.length} ລາຍການ`} />

            <div className="px-8 pb-8 space-y-5 animate-fade-in">
                {/* Summary */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-gradient-to-br from-red-500 to-rose-600 rounded-2xl p-5 text-white shadow-xl shadow-red-500/20 card-hover">
                        <p className="text-sm text-red-200">ຄ່າໃຊ້ຈ່າຍທັງໝົດ</p>
                        <p className="text-2xl font-bold mt-1">{formatCurrency(totalExpense)}</p>
                    </div>
                    <div className="bg-white rounded-2xl p-5 border border-gray-100 card-hover">
                        <p className="text-sm text-gray-500">ຈຳນວນລາຍການ</p>
                        <p className="text-2xl font-bold mt-1">{expenses.length}</p>
                    </div>
                    <div className="bg-white rounded-2xl p-5 border border-gray-100 card-hover">
                        <p className="text-sm text-gray-500">ໝວດໝູ່</p>
                        <p className="text-2xl font-bold mt-1">{Object.keys(categoryTotals).length}</p>
                    </div>
                    <div className="bg-white rounded-2xl p-5 border border-gray-100 card-hover">
                        <p className="text-sm text-gray-500">ສະເລ່ຍ/ລາຍການ</p>
                        <p className="text-2xl font-bold mt-1">
                            {expenses.length > 0 ? formatCurrency(totalExpense / expenses.length) : "฿0"}
                        </p>
                    </div>
                </div>

                {/* Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <SearchFilter
                        searchValue={search} onSearchChange={setSearch}
                        searchPlaceholder="ຄົ້ນຫາຄ່າໃຊ້ຈ່າຍ..."
                        filters={[{
                            label: "ໝວດໝູ່ທັງໝົດ", value: categoryFilter,
                            onChange: setCategoryFilter,
                            options: categories.map(c => ({ label: c, value: c })),
                        }]}
                    />
                    <button onClick={() => { setFormData({ title: "", category: "ຄ່າອາຫານ", amount: "", description: "", date: new Date().toISOString().split("T")[0] }); setError(""); setShowModal(true); }} className="btn btn-primary">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        ເພີ່ມຄ່າໃຊ້ຈ່າຍ
                    </button>
                </div>

                {/* Table */}
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>ລາຍການ</th>
                                <th>ໝວດໝູ່</th>
                                <th>ຈຳນວນເງິນ</th>
                                <th>ວັນທີ</th>
                                <th>ໝາຍເຫດ</th>
                                <th className="text-right">ຈັດການ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {expenses.length === 0 ? (
                                <tr><td colSpan={6} className="text-center py-12 text-gray-400">ບໍ່ພົບຄ່າໃຊ້ຈ່າຍ</td></tr>
                            ) : (
                                expenses.map(exp => (
                                    <tr key={exp.id}>
                                        <td className="font-semibold text-gray-900">{exp.title}</td>
                                        <td>
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 border border-gray-200">
                                                {exp.category}
                                            </span>
                                        </td>
                                        <td className="font-semibold text-red-600">{formatCurrency(exp.amount)}</td>
                                        <td className="text-sm">{new Date(exp.date).toLocaleDateString("th-TH")}</td>
                                        <td className="max-w-[200px] truncate text-gray-500">{exp.description || "—"}</td>
                                        <td>
                                            <div className="flex items-center justify-end gap-1">
                                                <button onClick={() => handleDelete(exp)} className="btn btn-ghost btn-sm text-red-500 hover:text-red-700 hover:bg-red-50" title="ລຶບ">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="ເພີ່ມຄ່າໃຊ້ຈ່າຍໃໝ່" size="lg">
                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && <div className="px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="input-group"><label className="input-label">ລາຍການ</label>
                            <input type="text" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="input" required placeholder="ຊື່ລາຍການ" /></div>
                        <div className="input-group"><label className="input-label">ໝວດໝູ່</label>
                            <select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} className="select">
                                {categories.map(c => <option key={c} value={c}>{c}</option>)}
                            </select></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="input-group"><label className="input-label">ຈຳນວນເງິນ (₭/฿)</label>
                            <input type="number" value={formData.amount} onChange={e => setFormData({ ...formData, amount: e.target.value })} className="input" required min="0" step="0.01" placeholder="0.00" /></div>
                        <div className="input-group"><label className="input-label">ວັນທີ</label>
                            <input type="date" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} className="input" required /></div>
                    </div>
                    <div className="input-group"><label className="input-label">ໝາຍເຫດ</label>
                        <textarea value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="input min-h-[80px] resize-none" rows={3} placeholder="ລາຍລະອຽດເພີ່ມເຕີມ..." /></div>
                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                        <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">ຍົກເລີກ</button>
                        <button type="submit" disabled={saving} className="btn btn-primary">{saving ? "ກຳລັງບັນທຶກ..." : "ເພີ່ມຄ່າໃຊ້ຈ່າຍ"}</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
