"use client";

import React, { useEffect, useState, useCallback } from "react";
import Header from "@/components/Header";
import Modal from "@/components/Modal";
import StatusBadge from "@/components/StatusBadge";
import SearchFilter from "@/components/SearchFilter";
import type { Booking, Room } from "@/types";

export default function BookingsPage() {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [rooms, setRooms] = useState<Room[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        customerName: "",
        phone: "",
        checkInDate: "",
        checkOutDate: "",
        roomId: "",
        paymentStatus: "UNPAID",
    });
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const [viewingSlip, setViewingSlip] = useState<string | null>(null);
    const [historyModal, setHistoryModal] = useState(false);
    const [selectedBookingLogs, setSelectedBookingLogs] = useState<any[]>([]);
    const [loadingLogs, setLoadingLogs] = useState(false);

    const fetchBookings = useCallback(async () => {
        try {
            const params = new URLSearchParams();
            if (search) params.set("search", search);
            if (statusFilter) params.set("status", statusFilter);
            if (dateFrom) params.set("dateFrom", dateFrom);
            if (dateTo) params.set("dateTo", dateTo);

            const res = await fetch(`/api/bookings?${params}`);
            const data = await res.json();
            setBookings(data);
        } catch {
            console.error("Failed to fetch bookings");
        } finally {
            setLoading(false);
        }
    }, [search, statusFilter, dateFrom, dateTo]);

    const fetchRooms = async () => {
        const res = await fetch("/api/rooms?status=AVAILABLE");
        const data = await res.json();
        setRooms(data);
    };

    useEffect(() => {
        fetchBookings();
    }, [fetchBookings]);

    const openCreateModal = async () => {
        await fetchRooms();
        setFormData({
            customerName: "",
            phone: "",
            checkInDate: "",
            checkOutDate: "",
            roomId: "",
            paymentStatus: "UNPAID",
        });
        setError("");
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setSaving(true);

        try {
            const res = await fetch("/api/bookings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "สร้างการจองไม่สำเร็จ");
                setSaving(false);
                return;
            }

            setShowModal(false);
            fetchBookings();
        } catch {
            setError("เกิดข้อผิดพลาด");
        } finally {
            setSaving(false);
        }
    };

    const handleAction = async (id: string, action: string, note?: string) => {
        const labels: Record<string, string> = {
            approve: "ອະນຸມັດ",
            cancel: "ຍົກເລີກ",
            checkin: "ເຊັກອິນ",
            checkout: "ເຊັກເອົາ",
        };

        if (action !== "cancel" && !confirm(`ຕ້ອງການ${labels[action]}ການຈອງນີ້ບໍ່?`)) return;

        try {
            const res = await fetch(`/api/bookings/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action, note }),
            });

            if (res.ok) {
                fetchBookings();
            } else {
                const data = await res.json();
                alert(data.error || "ດຳເນີນການບໍ່ສຳເລັດ");
            }
        } catch {
            console.error("Action failed");
        }
    };

    const handleCancel = (id: string) => {
        const reason = prompt("ກະລຸນາລະບຸເຫດຜົນການຍົກເລີກ:");
        if (reason === null) return;
        handleAction(id, "cancel", reason);
    };

    const viewHistory = async (id: string) => {
        setHistoryModal(true);
        setLoadingLogs(true);
        setSelectedBookingLogs([]);
        try {
            const res = await fetch(`/api/bookings/${id}`);
            const data = await res.json();
            setSelectedBookingLogs(data.logs || []);
        } catch {
            console.error("Failed to fetch logs");
        } finally {
            setLoadingLogs(false);
        }
    };

    const handlePayment = async (id: string) => {
        if (!confirm("ຕ້ອງການບັນທຶກການຊຳລະເງິນນີ້ບໍ່?")) return;

        try {
            const res = await fetch(`/api/bookings/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ paymentStatus: "PAID" }),
            });

            if (res.ok) fetchBookings();
        } catch {
            console.error("Payment update failed");
        }
    };

    const formatDate = (d: string) =>
        new Date(d).toLocaleDateString("lo-LA", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });

    const formatCurrency = (n: number) =>
        new Intl.NumberFormat("lo-LA", {
            style: "currency",
            currency: "THB",
        }).format(n);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div>
            <Header
                title="ຈັດການການຈອງ"
                subtitle="ຈັດການຂໍ້ມູນການຈອງທັງໝົດ"
            />

            <div className="px-8 pb-8 space-y-5 animate-fade-in">
                {/* Summary Cards */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <div className="bg-white rounded-2xl p-4 border border-gray-100 card-hover">
                        <p className="text-sm text-gray-500">ທັງໝົດ</p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">{bookings.length}</p>
                    </div>
                    <div className="bg-white rounded-2xl p-4 border border-gray-100 card-hover">
                        <p className="text-sm text-emerald-600 font-medium">ຍອດແບບສະລິບ</p>
                        <p className="text-2xl font-bold text-emerald-600 mt-1">
                            {bookings.filter(b => b.paymentStatus === "PAID").length}
                        </p>
                    </div>
                    <div className="bg-white rounded-2xl p-4 border border-gray-100 card-hover">
                        <p className="text-sm text-amber-600 font-medium">ລໍຖ້າກວດສອບ</p>
                        <p className="text-2xl font-bold text-amber-600 mt-1">
                            {bookings.filter(b => b.status === "PENDING").length}
                        </p>
                    </div>
                    <div className="bg-white rounded-2xl p-4 border border-gray-100 card-hover">
                        <p className="text-sm text-emerald-600 font-medium">ອະນຸມັດແລ້ວ</p>
                        <p className="text-2xl font-bold text-emerald-600 mt-1">
                            {bookings.filter(b => b.status === "APPROVED").length}
                        </p>
                    </div>
                    <div className="bg-white rounded-2xl p-4 border border-gray-100 card-hover">
                        <p className="text-sm text-gray-500">ຍົກເລີກ</p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">
                            {bookings.filter(b => b.status === "CANCELLED").length}
                        </p>
                    </div>
                </div>

                {/* Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <SearchFilter
                        searchValue={search}
                        onSearchChange={setSearch}
                        searchPlaceholder="ຄົ້ນຫາການຈອງ (ລະຫັດ, ຊື່, ເບີໂທ)..."
                        filters={[
                            {
                                label: "ສະຖານະທັງໝົດ",
                                value: statusFilter,
                                onChange: setStatusFilter,
                                options: [
                                    { label: "ລໍຖ້າດຳເນີນການ", value: "PENDING" },
                                    { label: "ອະນຸມັດແລ້ວ", value: "APPROVED" },
                                    { label: "ຍົກເລີກ", value: "CANCELLED" },
                                    { label: "ສຳເລັດ", value: "COMPLETED" },
                                ],
                            },
                        ]}
                        dateFilter={{
                            dateFrom,
                            dateTo,
                            onDateFromChange: setDateFrom,
                            onDateToChange: setDateTo,
                        }}
                    />
                    <button onClick={openCreateModal} className="btn btn-primary">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        ຈອງໃໝ່
                    </button>
                </div>

                {/* Table */}
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>ລະຫັດຈອງ</th>
                                <th>ລູກຄ້າ</th>
                                <th>ຫ້ອງ</th>
                                <th>ເຊັກອິນ</th>
                                <th>ເຊັກເອົາ</th>
                                <th>ຍອດລວມ</th>
                                <th>ສະຖານະ</th>
                                <th>ການຊຳລະ</th>
                                <th className="text-right">ການດຳເນີນການ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bookings.length === 0 ? (
                                <tr>
                                    <td colSpan={9} className="text-center py-12 text-gray-400">
                                        ບໍ່ພົບການຈອງ
                                    </td>
                                </tr>
                            ) : (
                                bookings.map((booking) => (
                                    <tr key={booking.id}>
                                        <td>
                                            <span className="font-mono text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-1 rounded-md">
                                                {booking.bookingCode}
                                            </span>
                                        </td>
                                        <td>
                                            <div>
                                                <p className="font-semibold text-gray-900">
                                                    {booking.customerName}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {booking.phone}
                                                </p>
                                            </div>
                                        </td>
                                        <td>
                                            <span className="font-semibold">
                                                #{booking.room?.roomNumber}
                                            </span>
                                            <span className="text-xs text-gray-500 ml-1">
                                                ({booking.room?.roomType})
                                            </span>
                                        </td>
                                        <td className="text-xs">{formatDate(booking.checkInDate)}</td>
                                        <td className="text-xs">{formatDate(booking.checkOutDate)}</td>
                                        <td className="font-semibold">
                                            {formatCurrency(booking.totalPrice)}
                                        </td>
                                        <td>
                                            <StatusBadge status={booking.status} />
                                        </td>
                                        <td>
                                            <StatusBadge
                                                status={booking.paymentStatus}
                                                variant={booking.paymentStatus.toLowerCase() as "paid" | "unpaid"}
                                            />
                                        </td>
                                        <td>
                                            <div className="flex items-center justify-end gap-1 flex-wrap">
                                                {booking.status === "PENDING" && (
                                                    <button
                                                        onClick={() => handleAction(booking.id, "approve")}
                                                        className="btn btn-success btn-sm"
                                                        title="ອະນຸມັດ"
                                                    >
                                                        ອະນຸມັດ
                                                    </button>
                                                )}
                                                {booking.status === "APPROVED" && (
                                                    <button
                                                        onClick={() => handleAction(booking.id, "checkout")}
                                                        className="btn btn-primary btn-sm"
                                                        title="ເຊັກເອົາ"
                                                    >
                                                        ເຊັກເອົາ
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => viewHistory(booking.id)}
                                                    className="btn btn-ghost btn-sm"
                                                    title="ປະຫວັດ"
                                                >
                                                    🕒
                                                </button>
                                                {(booking.status === "PENDING" ||
                                                    booking.status === "APPROVED") && (
                                                        <button
                                                            onClick={() => handleCancel(booking.id)}
                                                            className="btn btn-danger btn-sm"
                                                            title="ຍົກເລີກ"
                                                        >
                                                            ຍົກເລີກ
                                                        </button>
                                                    )}
                                                {booking.paymentStatus === "UNPAID" &&
                                                    booking.status !== "CANCELLED" && (
                                                        <button
                                                            onClick={() => handlePayment(booking.id)}
                                                            className="btn btn-warning btn-sm"
                                                            title="ຊຳລະ"
                                                        >
                                                            ຊຳລະ
                                                        </button>
                                                    )}
                                                {booking.slipUrl && (
                                                    <button
                                                        onClick={() => setViewingSlip(booking.slipUrl!)}
                                                        className="btn btn-ghost btn-sm text-blue-600"
                                                        title="ເບິ່ງສະລິບ"
                                                    >
                                                        🧾 ສະລິບ
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Booking Modal */}
            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title="ສ້າງການຈອງໃໝ່"
                size="lg"
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && (
                        <div className="px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                            {error}
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                        <div className="input-group">
                            <label className="input-label">ຊື່ລູກຄ້າ</label>
                            <input
                                type="text"
                                value={formData.customerName}
                                onChange={(e) =>
                                    setFormData({ ...formData, customerName: e.target.value })
                                }
                                className="input"
                                required
                                placeholder="ຊື່-ນາມສະກຸນ"
                            />
                        </div>
                        <div className="input-group">
                            <label className="input-label">ເບີໂທລະສັບ</label>
                            <input
                                type="tel"
                                value={formData.phone}
                                onChange={(e) =>
                                    setFormData({ ...formData, phone: e.target.value })
                                }
                                className="input"
                                required
                                placeholder="08X-XXX-XXXX"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="input-group">
                            <label className="input-label">ວັນເຊັກອິນ</label>
                            <input
                                type="date"
                                value={formData.checkInDate}
                                onChange={(e) =>
                                    setFormData({ ...formData, checkInDate: e.target.value })
                                }
                                className="input"
                                required
                            />
                        </div>
                        <div className="input-group">
                            <label className="input-label">ວັນເຊັກເອົາ</label>
                            <input
                                type="date"
                                value={formData.checkOutDate}
                                onChange={(e) =>
                                    setFormData({ ...formData, checkOutDate: e.target.value })
                                }
                                className="input"
                                required
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="input-group">
                            <label className="input-label">ຫ້ອງພັກ</label>
                            <select
                                value={formData.roomId}
                                onChange={(e) =>
                                    setFormData({ ...formData, roomId: e.target.value })
                                }
                                className="select"
                                required
                            >
                                <option value="">ເລືອກຫ້ອງພັກ</option>
                                {rooms.map((room) => (
                                    <option key={room.id} value={room.id}>
                                        #{room.roomNumber} — {room.roomType} — ₭
                                        {formatCurrency(room.pricePerNight).replace("LAK", "")}/ຄືນ
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="input-group">
                            <label className="input-label">ສະຖານະການຊຳລະ</label>
                            <select
                                value={formData.paymentStatus}
                                onChange={(e) =>
                                    setFormData({ ...formData, paymentStatus: e.target.value })
                                }
                                className="select"
                            >
                                <option value="UNPAID">ຍັງບໍ່ຊຳລະ</option>
                                <option value="PAID">ຊຳລະແລ້ວ</option>
                            </select>
                        </div>
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                        <button
                            type="button"
                            onClick={() => setShowModal(false)}
                            className="btn btn-secondary"
                        >
                            ຍົກເລີກ
                        </button>
                        <button type="submit" disabled={saving} className="btn btn-primary">
                            {saving ? "ກຳລັງບັນທຶກ..." : "ສ້າງການຈອງ"}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Slip Viewer Modal */}
            {viewingSlip && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setViewingSlip(null)} />
                    <div className="relative bg-white rounded-2xl shadow-2xl max-w-md mx-4 overflow-hidden animate-scale-in">
                        <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
                            <h3 className="font-bold text-gray-900">🧾 ສະລິບໂອນເງິນ</h3>
                            <button onClick={() => setViewingSlip(null)} className="p-1 rounded-lg hover:bg-gray-100">
                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <div className="p-4">
                            <img src={viewingSlip} alt="ສະລິບໂອນເງິນ" className="w-full rounded-lg" />
                        </div>
                    </div>
                </div>
            )}
            {/* History Modal */}
            <Modal
                isOpen={historyModal}
                onClose={() => setHistoryModal(false)}
                title="ປະຫວັດການຈອງ"
                size="md"
            >
                <div className="space-y-4">
                    {loadingLogs ? (
                        <div className="text-center py-4">ກຳລັງໂຫຼດ...</div>
                    ) : selectedBookingLogs.length === 0 ? (
                        <div className="text-center py-4 text-gray-500">ບໍ່ມີປະຫວັດ</div>
                    ) : (
                        <div className="relative border-l-2 border-gray-200 ml-3 space-y-6">
                            {selectedBookingLogs.map((log: any, i: number) => (
                                <div key={i} className="relative pl-6">
                                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-blue-100 border-2 border-blue-500" />
                                    <div className="text-sm font-medium text-gray-900">
                                        {log.action}
                                    </div>
                                    <div className="text-xs text-gray-500">
                                        {new Date(log.createdAt).toLocaleString("lo-LA")} | ໂດຍ: {log.createdBy || "System"}
                                    </div>
                                    {log.note && (
                                        <div className="mt-1 text-sm text-gray-600 bg-gray-50 p-2 rounded">
                                            {log.note}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </Modal>
        </div>
    );
}
