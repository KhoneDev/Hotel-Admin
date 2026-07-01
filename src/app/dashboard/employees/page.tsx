"use client";

import React, { useEffect, useState, useCallback } from "react";
import Header from "@/components/Header";
import Modal from "@/components/Modal";
import SearchFilter from "@/components/SearchFilter";

interface Employee {
    id: string;
    name: string;
    position: string;
    phone: string;
    salary: number;
    startDate: string;
    isActive: boolean;
}

export default function EmployeesPage() {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
    const [formData, setFormData] = useState({
        name: "", position: "", phone: "", salary: "", startDate: "",
    });
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const fetchEmployees = useCallback(async () => {
        try {
            const params = new URLSearchParams();
            if (search) params.set("search", search);
            const res = await fetch(`/api/employees?${params}`);
            const data = await res.json();
            setEmployees(data);
        } catch { console.error("Failed to fetch"); }
        finally { setLoading(false); }
    }, [search]);

    useEffect(() => { fetchEmployees(); }, [fetchEmployees]);

    const openCreateModal = () => {
        setEditingEmployee(null);
        setFormData({ name: "", position: "", phone: "", salary: "", startDate: "" });
        setError(""); setShowModal(true);
    };

    const openEditModal = (emp: Employee) => {
        setEditingEmployee(emp);
        setFormData({
            name: emp.name, position: emp.position, phone: emp.phone,
            salary: String(emp.salary), startDate: emp.startDate.split("T")[0],
        });
        setError(""); setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault(); setError(""); setSaving(true);
        try {
            const url = editingEmployee ? `/api/employees/${editingEmployee.id}` : "/api/employees";
            const method = editingEmployee ? "PUT" : "POST";
            const res = await fetch(url, {
                method, headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });
            const data = await res.json();
            if (!res.ok) { setError(data.error || "ບັນທຶກບໍ່ສຳເລັດ"); setSaving(false); return; }
            setShowModal(false); fetchEmployees();
        } catch { setError("ເກີດຂໍ້ຜິດພາດ"); }
        finally { setSaving(false); }
    };

    const handleDelete = async (emp: Employee) => {
        if (!confirm(`ຕ້ອງການລຶບພະນັກງານ "${emp.name}" ຫຼືບໍ່?`)) return;
        try {
            const res = await fetch(`/api/employees/${emp.id}`, { method: "DELETE" });
            if (res.ok) fetchEmployees();
        } catch { console.error("Delete failed"); }
    };

    const toggleActive = async (emp: Employee) => {
        try {
            await fetch(`/api/employees/${emp.id}`, {
                method: "PUT", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ isActive: !emp.isActive }),
            });
            fetchEmployees();
        } catch { console.error("Toggle failed"); }
    };

    const formatCurrency = (n: number) =>
        new Intl.NumberFormat("th-TH", { style: "currency", currency: "THB" }).format(n);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div>
            <Header title="ຈັດການພະນັກງານ" subtitle={`ພະນັກງານທັງໝົດ ${employees.length} ຄົນ`} />

            <div className="px-8 pb-8 space-y-5 animate-fade-in">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div className="bg-white rounded-2xl p-5 border border-gray-100 card-hover">
                        <p className="text-sm text-gray-500">ພະນັກງານທັງໝົດ</p>
                        <p className="text-3xl font-bold text-gray-900 mt-1">{employees.length}</p>
                    </div>
                    <div className="bg-white rounded-2xl p-5 border border-gray-100 card-hover">
                        <p className="text-sm text-gray-500">ກຳລັງເຮັດວຽກ</p>
                        <p className="text-3xl font-bold text-emerald-600 mt-1">
                            {employees.filter(e => e.isActive).length}
                        </p>
                    </div>
                    <div className="bg-white rounded-2xl p-5 border border-gray-100 card-hover">
                        <p className="text-sm text-gray-500">ພັກວຽກ/ລາອອກ</p>
                        <p className="text-3xl font-bold text-red-500 mt-1">
                            {employees.filter(e => !e.isActive).length}
                        </p>
                    </div>
                </div>

                {/* Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <SearchFilter searchValue={search} onSearchChange={setSearch} searchPlaceholder="ຄົ້ນຫາພະນັກງານ..." filters={[]} />
                    <button onClick={openCreateModal} className="btn btn-primary">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        ເພີ່ມພະນັກງານ
                    </button>
                </div>

                {/* Table */}
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>ຊື່</th>
                                <th>ຕຳແໜ່ງ</th>
                                <th>ເບີໂທ</th>
                                <th>ເງິນເດືອນ</th>
                                <th>ວັນເລີ່ມວຽກ</th>
                                <th>ສະຖານະ</th>
                                <th className="text-right">ຈັດການ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {employees.length === 0 ? (
                                <tr><td colSpan={7} className="text-center py-12 text-gray-400">ບໍ່ພົບພະນັກງານ</td></tr>
                            ) : (
                                employees.map(emp => (
                                    <tr key={emp.id}>
                                        <td className="font-semibold text-gray-900">{emp.name}</td>
                                        <td>{emp.position}</td>
                                        <td>{emp.phone}</td>
                                        <td className="font-semibold">{formatCurrency(emp.salary)}</td>
                                        <td className="text-sm">{new Date(emp.startDate).toLocaleDateString("th-TH")}</td>
                                        <td>
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${emp.isActive ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-red-50 text-red-700 border-red-200"}`}>
                                                <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-70" />
                                                {emp.isActive ? "ເຮັດວຽກ" : "ພັກ"}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="flex items-center justify-end gap-1">
                                                <button onClick={() => toggleActive(emp)} className="btn btn-ghost btn-sm" title={emp.isActive ? "ປິດສະຖານະ" : "ເປີດສະຖານະ"}>
                                                    <svg className={`w-4 h-4 ${emp.isActive ? "text-emerald-500" : "text-gray-400"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={emp.isActive ? "M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" : "M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"} />
                                                    </svg>
                                                </button>
                                                <button onClick={() => openEditModal(emp)} className="btn btn-ghost btn-sm" title="ແກ້ໄຂ">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                    </svg>
                                                </button>
                                                <button onClick={() => handleDelete(emp)} className="btn btn-ghost btn-sm text-red-500 hover:text-red-700 hover:bg-red-50" title="ລຶບ">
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

            <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingEmployee ? "ແກ້ໄຂພະນັກງານ" : "ເພີ່ມພະນັກງານໃໝ່"} size="lg">
                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && <div className="px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="input-group"><label className="input-label">ຊື່-ນາມສະກຸນ</label>
                            <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="input" required placeholder="ຊື່ ນາມສະກຸນ" /></div>
                        <div className="input-group"><label className="input-label">ຕຳແໜ່ງ</label>
                            <input type="text" value={formData.position} onChange={e => setFormData({ ...formData, position: e.target.value })} className="input" required placeholder="ເຊັ່ນ: ພະນັກງານຕ້ອນຮັບ" /></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="input-group"><label className="input-label">ເບີໂທ</label>
                            <input type="tel" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} className="input" required placeholder="020-XXXX-XXXX" /></div>
                        <div className="input-group"><label className="input-label">ເງິນເດືອນ (₭/฿)</label>
                            <input type="number" value={formData.salary} onChange={e => setFormData({ ...formData, salary: e.target.value })} className="input" required min="0" placeholder="0" /></div>
                    </div>
                    <div className="input-group"><label className="input-label">ວັນເລີ່ມວຽກ</label>
                        <input type="date" value={formData.startDate} onChange={e => setFormData({ ...formData, startDate: e.target.value })} className="input" required /></div>
                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                        <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">ຍົກເລີກ</button>
                        <button type="submit" disabled={saving} className="btn btn-primary">{saving ? "ກຳລັງບັນທຶກ..." : editingEmployee ? "ອັບເດດ" : "ເພີ່ມພະນັກງານ"}</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
