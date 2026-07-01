"use client";

import React, { useEffect, useState, useCallback } from "react";
import Header from "@/components/Header";
import Modal from "@/components/Modal";
import StatusBadge from "@/components/StatusBadge";
import SearchFilter from "@/components/SearchFilter";
import type { Room, RoomStatus } from "@/types";

export default function RoomsPage() {
    const [rooms, setRooms] = useState<Room[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [editingRoom, setEditingRoom] = useState<Room | null>(null);
    const [formData, setFormData] = useState({
        roomNumber: "",
        roomType: "Standard",
        pricePerNight: "",
        status: "AVAILABLE" as RoomStatus,
        description: "",
        imageUrl: "",
    });
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const fetchRooms = useCallback(async () => {
        try {
            const params = new URLSearchParams();
            if (search) params.set("search", search);
            if (statusFilter) params.set("status", statusFilter);

            const res = await fetch(`/api/rooms?${params}`);
            const data = await res.json();
            setRooms(data);
        } catch {
            console.error("Failed to fetch rooms");
        } finally {
            setLoading(false);
        }
    }, [search, statusFilter]);

    useEffect(() => {
        fetchRooms();
    }, [fetchRooms]);

    const openCreateModal = () => {
        setEditingRoom(null);
        setFormData({
            roomNumber: "",
            roomType: "Standard",
            pricePerNight: "",
            status: "AVAILABLE",
            description: "",
            imageUrl: "",
        });
        setError("");
        setShowModal(true);
    };

    const openEditModal = (room: Room) => {
        setEditingRoom(room);
        setFormData({
            roomNumber: room.roomNumber,
            roomType: room.roomType,
            pricePerNight: String(room.pricePerNight),
            status: room.status,
            description: room.description || "",
            imageUrl: room.imageUrl || "",
        });
        setError("");
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setSaving(true);

        try {
            const url = editingRoom ? `/api/rooms/${editingRoom.id}` : "/api/rooms";
            const method = editingRoom ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "ບັນທຶກຫ້ອງພັກບໍ່ສຳເລັດ");
                setSaving(false);
                return;
            }

            setShowModal(false);
            fetchRooms();
        } catch {
            setError("ເກີດຂໍ້ຜິດພາດ");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (room: Room) => {
        if (!confirm(`ຕ້ອງການລຶບຫ້ອງ ${room.roomNumber} ຫຼືບໍ່?`)) return;

        try {
            const res = await fetch(`/api/rooms/${room.id}`, { method: "DELETE" });
            if (res.ok) {
                fetchRooms();
            }
        } catch {
            console.error("Failed to delete room");
        }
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
            <Header
                title="ຈັດການຫ້ອງພັກ"
                subtitle={`ຫ້ອງພັກທັງໝົດ ${rooms.length} ຫ້ອງ`}
            />

            <div className="px-8 pb-8 space-y-5 animate-fade-in">
                {/* Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <SearchFilter
                        searchValue={search}
                        onSearchChange={setSearch}
                        searchPlaceholder="ຄົ້ນຫາຫ້ອງພັກ..."
                        filters={[
                            {
                                label: "ສະຖານະທັງໝົດ",
                                value: statusFilter,
                                onChange: setStatusFilter,
                                options: [
                                    { label: "ຫວ່າງ", value: "AVAILABLE" },
                                    { label: "ບໍ່ຫວ່າງ", value: "OCCUPIED" },
                                    { label: "ສ້ອມແປງ", value: "MAINTENANCE" },
                                ],
                            },
                        ]}
                    />
                    <button onClick={openCreateModal} className="btn btn-primary">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        ເພີ່ມຫ້ອງພັກ
                    </button>
                </div>

                {/* Table */}
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>ຫ້ອງ</th>
                                <th>ປະເພດ</th>
                                <th>ລາຄາ/ຄືນ</th>
                                <th>ສະຖານະ</th>
                                <th>ລາຍລະອຽດ</th>
                                <th className="text-right">ການດຳເນີນການ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rooms.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="text-center py-12 text-gray-400">
                                        ບໍ່ພົບຫ້ອງພັກ
                                    </td>
                                </tr>
                            ) : (
                                rooms.map((room) => (
                                    <tr key={room.id}>
                                        <td>
                                            <div className="flex items-center gap-3">
                                                {room.imageUrl ? (
                                                    <img
                                                        src={room.imageUrl}
                                                        alt={`ຫ້ອງ ${room.roomNumber}`}
                                                        className="w-10 h-10 rounded-lg object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
                                                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5" />
                                                        </svg>
                                                    </div>
                                                )}
                                                <span className="font-semibold text-gray-900">
                                                    #{room.roomNumber}
                                                </span>
                                            </div>
                                        </td>
                                        <td>{room.roomType}</td>
                                        <td className="font-semibold">
                                            ฿{room.pricePerNight.toFixed(2)}
                                        </td>
                                        <td>
                                            <StatusBadge
                                                status={room.status}
                                                variant={room.status.toLowerCase() as "available" | "occupied" | "maintenance"}
                                            />
                                        </td>
                                        <td className="max-w-[200px] truncate text-gray-500">
                                            {room.description || "—"}
                                        </td>
                                        <td>
                                            <div className="flex items-center justify-end gap-1">
                                                <button
                                                    onClick={() => openEditModal(room)}
                                                    className="btn btn-ghost btn-sm"
                                                    title="ແກ້ໄຂ"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                    </svg>
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(room)}
                                                    className="btn btn-ghost btn-sm text-red-500 hover:text-red-700 hover:bg-red-50"
                                                    title="ລຶບ"
                                                >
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

            {/* Room Modal */}
            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title={editingRoom ? "ແກ້ໄຂຫ້ອງພັກ" : "ເພີ່ມຫ້ອງພັກໃໝ່"}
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
                            <label className="input-label">ໝາຍເລກຫ້ອງ</label>
                            <input
                                type="text"
                                value={formData.roomNumber}
                                onChange={(e) =>
                                    setFormData({ ...formData, roomNumber: e.target.value })
                                }
                                className="input"
                                required
                                placeholder="ເຊັ່ນ 101"
                            />
                        </div>
                        <div className="input-group">
                            <label className="input-label">ປະເພດຫ້ອງ</label>
                            <select
                                value={formData.roomType}
                                onChange={(e) =>
                                    setFormData({ ...formData, roomType: e.target.value })
                                }
                                className="select"
                            >
                                <option value="Standard">Standard</option>
                                <option value="Deluxe">Deluxe</option>
                                <option value="Suite">Suite</option>
                                <option value="Presidential">Presidential</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="input-group">
                            <label className="input-label">ລາຄາຕໍ່ຄືນ (฿)</label>
                            <input
                                type="number"
                                value={formData.pricePerNight}
                                onChange={(e) =>
                                    setFormData({ ...formData, pricePerNight: e.target.value })
                                }
                                className="input"
                                required
                                min="0"
                                step="0.01"
                                placeholder="0.00"
                            />
                        </div>
                        <div className="input-group">
                            <label className="input-label">ສະຖານະ</label>
                            <select
                                value={formData.status}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        status: e.target.value as RoomStatus,
                                    })
                                }
                                className="select"
                            >
                                <option value="AVAILABLE">ຫວ່າງ</option>
                                <option value="OCCUPIED">ບໍ່ຫວ່າງ</option>
                                <option value="MAINTENANCE">ສ້ອມແປງ</option>
                            </select>
                        </div>
                    </div>

                    <div className="input-group">
                        <label className="input-label">ລາຍລະອຽດ</label>
                        <textarea
                            value={formData.description}
                            onChange={(e) =>
                                setFormData({ ...formData, description: e.target.value })
                            }
                            className="input min-h-[80px] resize-none"
                            rows={3}
                            placeholder="ລາຍລະອຽດຫ້ອງພັກ..."
                        />
                    </div>

                    <div className="input-group">
                        <label className="input-label">URL ຮູບພາບ</label>
                        <input
                            type="url"
                            value={formData.imageUrl}
                            onChange={(e) =>
                                setFormData({ ...formData, imageUrl: e.target.value })
                            }
                            className="input"
                            placeholder="https://..."
                        />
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
                            {saving ? "ກຳລັງບັນທຶກ..." : editingRoom ? "ອັບເດດຫ້ອງພັກ" : "ເພີ່ມຫ້ອງພັກ"}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
