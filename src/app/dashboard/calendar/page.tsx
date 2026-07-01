"use client";

import React, { useEffect, useState } from "react";
import Header from "@/components/Header";

interface Booking {
    id: string;
    bookingCode: string;
    customerName: string;
    checkInDate: string;
    checkOutDate: string;
    status: string;
    room: { roomNumber: string; roomType: string };
}

interface Room {
    id: string;
    roomNumber: string;
    roomType: string;
    status: string;
}

export default function CalendarPage() {
    const [rooms, setRooms] = useState<Room[]>([]);
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentDate, setCurrentDate] = useState(new Date());

    useEffect(() => {
        Promise.all([
            fetch("/api/rooms").then(r => r.json()),
            fetch("/api/bookings").then(r => r.json()),
        ])
            .then(([roomsData, bookingsData]) => {
                setRooms(roomsData);
                setBookings(bookingsData);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

    const monthNames = ["ມັງກອນ", "ກຸມພາ", "ມີນາ", "ເມສາ", "ພຶດສະພາ", "ມິຖຸນາ", "ກໍລະກົດ", "ສິງຫາ", "ກັນຍາ", "ຕຸລາ", "ພະຈິກ", "ທັນວາ"];
    const dayNames = ["ອາ", "ຈ", "ອ", "ພ", "ພຫ", "ສ", "ເສົາ"];

    const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
    const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

    const getBookingsForDay = (day: number) => {
        const date = new Date(year, month, day);
        return bookings.filter(b => {
            const ci = new Date(b.checkInDate);
            const co = new Date(b.checkOutDate);
            return date >= new Date(ci.getFullYear(), ci.getMonth(), ci.getDate()) &&
                date <= new Date(co.getFullYear(), co.getMonth(), co.getDate()) &&
                (b.status === "APPROVED" || b.status === "PENDING");
        });
    };

    const statusColors: Record<string, string> = {
        APPROVED: "bg-emerald-100 text-emerald-800 border-emerald-200",
        PENDING: "bg-amber-100 text-amber-800 border-amber-200",
    };

    const today = new Date();
    const isToday = (day: number) =>
        today.getFullYear() === year && today.getMonth() === month && today.getDate() === day;

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div>
            <Header title="ປະຕິທິນຫ້ອງ" subtitle="ພາບລວມການຈองຫ້ອງພັກລາຍເດືອນ" />

            <div className="px-8 pb-8 space-y-5 animate-fade-in">
                {/* Room Status Summary */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-white rounded-2xl p-4 border border-gray-100 card-hover">
                        <p className="text-sm text-gray-500">ຫ້ອງທັງໝົດ</p>
                        <p className="text-2xl font-bold mt-1">{rooms.length}</p>
                    </div>
                    <div className="bg-white rounded-2xl p-4 border border-gray-100 card-hover">
                        <p className="text-sm text-gray-500">ຫວ່າງ</p>
                        <p className="text-2xl font-bold text-emerald-600 mt-1">{rooms.filter(r => r.status === "AVAILABLE").length}</p>
                    </div>
                    <div className="bg-white rounded-2xl p-4 border border-gray-100 card-hover">
                        <p className="text-sm text-gray-500">ບໍ່ຫວ່າງ</p>
                        <p className="text-2xl font-bold text-orange-600 mt-1">{rooms.filter(r => r.status === "OCCUPIED").length}</p>
                    </div>
                    <div className="bg-white rounded-2xl p-4 border border-gray-100 card-hover">
                        <p className="text-sm text-gray-500">ສ້ອມແປງ</p>
                        <p className="text-2xl font-bold text-gray-500 mt-1">{rooms.filter(r => r.status === "MAINTENANCE").length}</p>
                    </div>
                </div>

                {/* Calendar */}
                <div className="bg-white rounded-2xl p-6 border border-gray-100">
                    <div className="flex items-center justify-between mb-6">
                        <button onClick={prevMonth} className="btn btn-ghost btn-sm">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>
                        <h3 className="text-lg font-bold text-gray-900">
                            {monthNames[month]} {year + 543}
                        </h3>
                        <button onClick={nextMonth} className="btn btn-ghost btn-sm">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    </div>

                    <div className="grid grid-cols-7 gap-1">
                        {dayNames.map(d => (
                            <div key={d} className="text-center text-xs font-semibold text-gray-500 py-2">{d}</div>
                        ))}
                        {Array.from({ length: firstDay }).map((_, i) => (
                            <div key={`empty-${i}`} className="p-1 min-h-[80px]" />
                        ))}
                        {days.map(day => {
                            const dayBookings = getBookingsForDay(day);
                            return (
                                <div
                                    key={day}
                                    className={`p-1 min-h-[80px] border rounded-lg ${isToday(day) ? "border-blue-400 bg-blue-50/50" : "border-gray-100"
                                        }`}
                                >
                                    <span className={`text-xs font-semibold ${isToday(day) ? "text-blue-600" : "text-gray-700"}`}>
                                        {day}
                                    </span>
                                    <div className="mt-1 space-y-0.5">
                                        {dayBookings.slice(0, 3).map(b => (
                                            <div
                                                key={b.id}
                                                className={`text-[10px] px-1 py-0.5 rounded border truncate ${statusColors[b.status] || "bg-gray-100"}`}
                                                title={`${b.customerName} — ຫ້ອງ ${b.room?.roomNumber}`}
                                            >
                                                #{b.room?.roomNumber} {b.customerName}
                                            </div>
                                        ))}
                                        {dayBookings.length > 3 && (
                                            <span className="text-[10px] text-gray-400">+{dayBookings.length - 3} ອື່ນໆ</span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
