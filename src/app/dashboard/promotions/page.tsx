"use client";

import React, { useEffect, useState, useCallback } from "react";
import Header from "@/components/Header";
import Modal from "@/components/Modal";

interface Promotion {
    id: string;
    name: string;
    discountType: string;
    discountValue: number;
    minVisits: number;
    tier: string | null;
    isActive: boolean;
    startDate: string;
    endDate: string;
}

const TIERS = [
    { value: "", label: "ທຸກລະດັບ" },
    { value: "NORMAL", label: "ທົ່ວໄປ" },
    { value: "SILVER", label: "ຊິນເວີ" },
    { value: "GOLD", label: "ໂກລ" },
    { value: "VIP", label: "VIP" },
];

const emptyForm = {
    name: "", discountType: "PERCENT", discountValue: "", minVisits: "0", tier: "", startDate: "", endDate: "",
};

export default function PromotionsPage() {
    const [promotions, setPromotions] = useState<Promotion[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);

    const fetchPromotions = useCallback(async () => {
        try {
            const res = await fetch("/api/promotions");
            const data = await res.json();
            setPromotions(Array.isArray(data) ? data : []);
        } catch {
            console.error("Failed");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchPromotions();
    }, [fetchPromotions]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            await fetch("/api/promotions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });
            setForm(emptyForm);
            setShowModal(false);
            fetchPromotions();
        } catch {
            console.error("Save failed");
        } finally {
            setSaving(false);
        }
    };

    const toggleActive = async (id: string, isActive: boolean) => {
        try {
            await fetch(`/api/promotions/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ isActive: !isActive }),
            });
            fetchPromotions();
        } catch {
            console.error("Toggle failed");
        }
    };

    const deletePromotion = async (id: string) => {
        if (!confirm("ຕ້ອງການລຶບໂປຣໂມຊັ່ນນີ້?")) return;
        try {
            await fetch(`/api/promotions/${id}`, { method: "DELETE" });
            fetchPromotions();
        } catch {
            console.error("Delete failed");
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    const activeCount = promotions.filter((p) => p.isActive).length;

    return (
        <div>
            <Header title="โปรโมชั่น" subtitle="จัดการโปรโมชั่นและส่วนลดสำหรับลูกค้า" />

            <div className="px-8 pb-8 space-y-5 animate-fade-in">
                {/* Summary */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="bg-white rounded-2xl p-4 border border-gray-100">
                        <p className="text-sm text-gray-500">โปรโมชั่นทั้งหมด</p>
                        <p className="text-2xl font-bold mt-1">{promotions.length}</p>
                    </div>
                    <div className="bg-white rounded-2xl p-4 border border-gray-100">
                        <p className="text-sm text-gray-500">เปิดใช้งาน</p>
                        <p className="text-2xl font-bold text-emerald-600 mt-1">{activeCount}</p>
                    </div>
                    <div className="bg-white rounded-2xl p-4 border border-gray-100">
                        <p className="text-sm text-gray-500">ปิดใช้งาน</p>
                        <p className="text-2xl font-bold text-gray-400 mt-1">{promotions.length - activeCount}</p>
                    </div>
                </div>

                <div className="flex justify-end">
                    <button onClick={() => setShowModal(true)} className="btn btn-primary">
                        + เพิ่มโปรโมชั่น
                    </button>
                </div>

                {/* Table */}
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>ຊື່ໂປຣໂມຊັ່ນ</th>
                                <th>ສ່ວນຫຼຸດ</th>
                                <th>ເງື່ອນໄຂ</th>
                                <th>ໄລຍະເວລາ</th>
                                <th>ສະຖານະ</th>
                                <th className="text-right">ຈັດການ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {promotions.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="text-center py-12 text-gray-400">
                                        ບໍ່ມີໂປຣໂມຊັ່ນ — ກົດປຸ່ມ &quot;ເພີ່ມໂປຣໂມຊັ່ນ&quot; ເພື່ອສ້າງ
                                    </td>
                                </tr>
                            ) : (
                                promotions.map((p) => (
                                    <tr key={p.id}>
                                        <td className="font-semibold text-gray-900">{p.name}</td>
                                        <td>
                                            <span className="inline-flex items-center px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-sm font-bold">
                                                {p.discountType === "PERCENT" ? `${p.discountValue}%` : `฿${p.discountValue.toLocaleString()}`}
                                            </span>
                                        </td>
                                        <td className="text-sm">
                                            {p.minVisits > 0 && (
                                                <span className="block text-gray-600">ຈອງ ≥ {p.minVisits} ຄັ້ງ</span>
                                            )}
                                            {p.tier && (
                                                <span className="block text-gray-500">ລະດັບ: {TIERS.find((t) => t.value === p.tier)?.label || p.tier}</span>
                                            )}
                                            {!p.minVisits && !p.tier && <span className="text-gray-400">ທຸກຄົນ</span>}
                                        </td>
                                        <td className="text-xs text-gray-500">
                                            {new Date(p.startDate).toLocaleDateString("th-TH")} - {new Date(p.endDate).toLocaleDateString("th-TH")}
                                        </td>
                                        <td>
                                            <button
                                                onClick={() => toggleActive(p.id, p.isActive)}
                                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${p.isActive ? "bg-emerald-500" : "bg-gray-300"
                                                    }`}
                                            >
                                                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${p.isActive ? "translate-x-6" : "translate-x-1"
                                                    }`} />
                                            </button>
                                        </td>
                                        <td className="text-right">
                                            <button onClick={() => deletePromotion(p.id)} className="btn btn-ghost btn-sm text-red-500 hover:text-red-700">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="ເພີ່ມໂປຣໂມຊັ່ນ">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="input-group">
                        <label className="input-label">ຊື່ໂປຣໂມຊັ່ນ</label>
                        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" required />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="input-group">
                            <label className="input-label">ປະເພດສ່ວນຫຼຸດ</label>
                            <select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })} className="select">
                                <option value="PERCENT">ເປີເຊັນ (%)</option>
                                <option value="FIXED">ຈຳນວນເງິນ (฿)</option>
                            </select>
                        </div>
                        <div className="input-group">
                            <label className="input-label">ມູນຄ່າສ່ວນຫຼຸດ</label>
                            <input type="number" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} className="input" required />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="input-group">
                            <label className="input-label">ຈຳນວນຄັ້ງຂັ້ນຕ່ຳ</label>
                            <input type="number" value={form.minVisits} onChange={(e) => setForm({ ...form, minVisits: e.target.value })} className="input" />
                        </div>
                        <div className="input-group">
                            <label className="input-label">ລະດັບລູກຄ້າ</label>
                            <select value={form.tier} onChange={(e) => setForm({ ...form, tier: e.target.value })} className="select">
                                {TIERS.map((t) => (
                                    <option key={t.value} value={t.value}>{t.label}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="input-group">
                            <label className="input-label">ວັນເລີ່ມ</label>
                            <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="input" required />
                        </div>
                        <div className="input-group">
                            <label className="input-label">ວັນສິ້ນສຸດ</label>
                            <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="input" required />
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 pt-2">
                        <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">ຍົກເລີກ</button>
                        <button type="submit" disabled={saving} className="btn btn-primary">
                            {saving ? "ກຳລັງບັນທຶກ..." : "ບັນທຶກ"}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
