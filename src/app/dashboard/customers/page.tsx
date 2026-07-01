"use client";

import React, { useEffect, useState, useCallback } from "react";
import Header from "@/components/Header";
import SearchFilter from "@/components/SearchFilter";

interface Customer {
    id: string;
    name: string;
    phone: string;
    email: string | null;
    visitCount: number;
    tier: string;
    note: string | null;
    createdAt: string;
    bookings: {
        id: string;
        bookingCode: string;
        checkInDate: string;
        checkOutDate: string;
        totalPrice: number;
        status: string;
        room: { roomNumber: string; roomType: string };
    }[];
}

export default function CustomersPage() {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

    const fetchCustomers = useCallback(async () => {
        try {
            const res = await fetch(`/api/customers?search=${search}`);
            const data = await res.json();
            setCustomers(Array.isArray(data) ? data : []);
        } catch {
            console.error("Failed to fetch customers");
        } finally {
            setLoading(false);
        }
    }, [search]);

    useEffect(() => {
        const timer = setTimeout(() => fetchCustomers(), 300);
        return () => clearTimeout(timer);
    }, [fetchCustomers]);

    const tierColors: Record<string, string> = {
        NORMAL: "bg-gray-100 text-gray-700 border-gray-200",
        SILVER: "bg-slate-100 text-slate-700 border-slate-300",
        GOLD: "bg-amber-50 text-amber-700 border-amber-300",
        VIP: "bg-purple-50 text-purple-700 border-purple-300",
    };

    const tierLabels: Record<string, string> = {
        NORMAL: "ທົ່ວໄປ",
        SILVER: "🥈 ຊິນເວີ",
        GOLD: "🥇 ໂກລ",
        VIP: "👑 VIP",
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    const totalCustomers = customers.length;
    const vipCount = customers.filter((c) => c.tier === "VIP").length;
    const goldCount = customers.filter((c) => c.tier === "GOLD").length;
    const silverCount = customers.filter((c) => c.tier === "SILVER").length;

    return (
        <div>
            <Header title="ลูกค้า" subtitle="จัดการข้อมูลลูกค้าและประวัติการจอง" />

            <div className="px-8 pb-8 space-y-5 animate-fade-in">
                {/* Summary cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white rounded-2xl p-4 border border-gray-100 card-hover">
                        <p className="text-sm text-gray-500">ลูกค้าทั้งหมด</p>
                        <p className="text-2xl font-bold mt-1">{totalCustomers}</p>
                    </div>
                    <div className="bg-white rounded-2xl p-4 border border-gray-100 card-hover">
                        <p className="text-sm text-gray-500">👑 VIP</p>
                        <p className="text-2xl font-bold text-purple-600 mt-1">{vipCount}</p>
                    </div>
                    <div className="bg-white rounded-2xl p-4 border border-gray-100 card-hover">
                        <p className="text-sm text-gray-500">🥇 Gold</p>
                        <p className="text-2xl font-bold text-amber-600 mt-1">{goldCount}</p>
                    </div>
                    <div className="bg-white rounded-2xl p-4 border border-gray-100 card-hover">
                        <p className="text-sm text-gray-500">🥈 Silver</p>
                        <p className="text-2xl font-bold text-slate-600 mt-1">{silverCount}</p>
                    </div>
                </div>

                {/* Tier info */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-800">
                    <strong>ລະດັບສະມາຊິກອັດຕະໂນມັດ:</strong> ຈອງ 3 ຄັ້ງ = 🥈 Silver | ຈອງ 5 ຄັ້ງ = 🥇 Gold | ຈອງ 10 ຄັ້ງ = 👑 VIP
                </div>

                <SearchFilter
                    searchValue={search}
                    onSearchChange={setSearch}
                    searchPlaceholder="ຄົ້ນຫາຊື່ ຫຼື ເບີໂທ..."
                />

                {/* Table */}
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>ລູກຄ້າ</th>
                                <th>ເບີໂທ</th>
                                <th>ຈຳນວນຄັ້ງ</th>
                                <th>ລະດັບ</th>
                                <th>ຈອງລ່າສຸດ</th>
                                <th className="text-right">ຈັດການ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {customers.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="text-center py-12 text-gray-400">
                                        ບໍ່ພົບລູກຄ້າ
                                    </td>
                                </tr>
                            ) : (
                                customers.map((c) => (
                                    <tr key={c.id}>
                                        <td>
                                            <div>
                                                <p className="font-semibold text-gray-900">{c.name}</p>
                                                {c.email && <p className="text-xs text-gray-400">{c.email}</p>}
                                            </div>
                                        </td>
                                        <td className="font-mono text-sm">{c.phone}</td>
                                        <td>
                                            <span className="inline-flex items-center px-2 py-1 rounded-lg bg-blue-50 text-blue-700 text-sm font-bold">
                                                {c.visitCount} ຄັ້ງ
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${tierColors[c.tier] || ""}`}>
                                                {tierLabels[c.tier] || c.tier}
                                            </span>
                                        </td>
                                        <td className="text-sm text-gray-600">
                                            {c.bookings[0]
                                                ? new Date(c.bookings[0].checkInDate).toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric" })
                                                : "—"}
                                        </td>
                                        <td className="text-right">
                                            <button
                                                onClick={() => setSelectedCustomer(c)}
                                                className="btn btn-ghost btn-sm text-blue-600"
                                            >
                                                ເບິ່ງປະຫວັດ
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Detail modal */}
                {selectedCustomer && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center">
                        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSelectedCustomer(null)} />
                        <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 max-h-[85vh] flex flex-col animate-scale-in">
                            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                                <h2 className="text-lg font-bold text-gray-900">ປະຫວັດລູກຄ້າ</h2>
                                <button onClick={() => setSelectedCustomer(null)} className="p-1.5 rounded-lg hover:bg-gray-100">
                                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                            <div className="px-6 py-4 overflow-y-auto space-y-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center text-white text-xl font-bold">
                                        {selectedCustomer.name.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="text-lg font-bold">{selectedCustomer.name}</p>
                                        <p className="text-sm text-gray-500">{selectedCustomer.phone}</p>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className={`px-2 py-0.5 rounded-full text-xs font-bold border ${tierColors[selectedCustomer.tier]}`}>
                                                {tierLabels[selectedCustomer.tier]}
                                            </span>
                                            <span className="text-xs text-gray-400">•</span>
                                            <span className="text-xs text-blue-600 font-bold">{selectedCustomer.visitCount} ຄັ້ງ</span>
                                        </div>
                                    </div>
                                </div>

                                <h3 className="font-semibold text-gray-800 mt-2">ປະຫວັດການຈອງ</h3>
                                {selectedCustomer.bookings.length === 0 ? (
                                    <p className="text-sm text-gray-400">ບໍ່ມີປະຫວັດການຈອງ</p>
                                ) : (
                                    <div className="space-y-3">
                                        {selectedCustomer.bookings.map((b) => (
                                            <div key={b.id} className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <p className="text-sm font-semibold">{b.bookingCode}</p>
                                                        <p className="text-xs text-gray-500">
                                                            ຫ້ອງ {b.room.roomNumber} ({b.room.roomType})
                                                        </p>
                                                        <p className="text-xs text-gray-400">
                                                            {new Date(b.checkInDate).toLocaleDateString("th-TH")} - {new Date(b.checkOutDate).toLocaleDateString("th-TH")}
                                                        </p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-sm font-bold text-emerald-600">
                                                            ฿{b.totalPrice.toLocaleString()}
                                                        </p>
                                                        <span className={`text-xs px-2 py-0.5 rounded-full ${b.status === "COMPLETED" ? "bg-emerald-100 text-emerald-700" :
                                                            b.status === "APPROVED" ? "bg-blue-100 text-blue-700" :
                                                                b.status === "CANCELLED" ? "bg-red-100 text-red-700" :
                                                                    "bg-amber-100 text-amber-700"
                                                            }`}>
                                                            {b.status === "COMPLETED" ? "ສຳເລັດ" :
                                                                b.status === "APPROVED" ? "ອະນຸມັດ" :
                                                                    b.status === "CANCELLED" ? "ຍົກເລີກ" : "ລໍຖ້າດຳເນີນການ"}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
