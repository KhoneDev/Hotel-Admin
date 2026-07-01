"use client";

import React, { useEffect, useState, useCallback } from "react";
import Header from "@/components/Header";

interface Employee {
    id: string;
    name: string;
    position: string;
    isActive: boolean;
}

interface Attendance {
    id: string;
    employeeId: string;
    employee: Employee;
    date: string;
    checkIn: string | null;
    checkOut: string | null;
    status: string;
}

export default function AttendancePage() {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [attendances, setAttendances] = useState<Attendance[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);

    const fetchData = useCallback(async () => {
        try {
            const [empRes, attRes] = await Promise.all([
                fetch("/api/employees"),
                fetch(`/api/attendance?date=${selectedDate}`),
            ]);
            const [empData, attData] = await Promise.all([empRes.json(), attRes.json()]);
            // Only show active employees
            setEmployees(Array.isArray(empData) ? empData.filter((e: Employee) => e.isActive) : []);
            setAttendances(Array.isArray(attData) ? attData : []);
        } catch {
            console.error("Failed to fetch");
        } finally {
            setLoading(false);
        }
    }, [selectedDate]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleCheckIn = async (employeeId: string) => {
        try {
            await fetch("/api/attendance", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    employeeId,
                    date: selectedDate,
                    checkIn: new Date().toISOString(),
                    status: "PRESENT",
                }),
            });
            fetchData();
        } catch {
            console.error("Check-in failed");
        }
    };

    const handleCheckOut = async (employeeId: string) => {
        try {
            await fetch("/api/attendance", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    employeeId,
                    date: selectedDate,
                    checkOut: new Date().toISOString(),
                    status: "PRESENT",
                }),
            });
            fetchData();
        } catch {
            console.error("Check-out failed");
        }
    };

    const handleMarkAbsent = async (employeeId: string) => {
        try {
            await fetch("/api/attendance", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    employeeId,
                    date: selectedDate,
                    status: "ABSENT",
                }),
            });
            fetchData();
        } catch {
            console.error("Mark absent failed");
        }
    };

    const formatTime = (dt: string | null) => {
        if (!dt) return "—";
        return new Date(dt).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" });
    };

    const getAttendanceForEmployee = (empId: string) =>
        attendances.find((a) => a.employeeId === empId);

    const statusColors: Record<string, string> = {
        PRESENT: "bg-emerald-50 text-emerald-700 border-emerald-200",
        ABSENT: "bg-red-50 text-red-700 border-red-200",
        LATE: "bg-amber-50 text-amber-700 border-amber-200",
    };

    const statusLabels: Record<string, string> = {
        PRESENT: "ມາເຮັດວຽກ",
        ABSENT: "ຂາດວຽກ",
        LATE: "ມາຊ້າ",
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    const presentCount = attendances.filter((a) => a.status === "PRESENT").length;
    const absentCount = attendances.filter((a) => a.status === "ABSENT").length;

    return (
        <div>
            <Header title="ເຂົ້າ-ອອກວຽກ" subtitle="ບັນທຶກເວລາເຂົ້າ-ອອກວຽກຂອງພະນັກງານ" />

            <div className="px-8 pb-8 space-y-5 animate-fade-in">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-white rounded-2xl p-4 border border-gray-100 card-hover">
                        <p className="text-sm text-gray-500">ພະນັກງານທັງໝົດ</p>
                        <p className="text-2xl font-bold mt-1">{employees.length}</p>
                    </div>
                    <div className="bg-white rounded-2xl p-4 border border-gray-100 card-hover">
                        <p className="text-sm text-gray-500">ມາເຮັດວຽກ</p>
                        <p className="text-2xl font-bold text-emerald-600 mt-1">{presentCount}</p>
                    </div>
                    <div className="bg-white rounded-2xl p-4 border border-gray-100 card-hover">
                        <p className="text-sm text-gray-500">ຂາດວຽກ</p>
                        <p className="text-2xl font-bold text-red-500 mt-1">{absentCount}</p>
                    </div>
                    <div className="bg-white rounded-2xl p-4 border border-gray-100 card-hover">
                        <p className="text-sm text-gray-500">ຍັງບໍ່ບັນທຶກ</p>
                        <p className="text-2xl font-bold text-amber-500 mt-1">
                            {employees.length - attendances.length}
                        </p>
                    </div>
                </div>

                {/* Date Picker */}
                <div className="flex items-center gap-4 bg-white rounded-xl p-4 border border-gray-100">
                    <label className="text-sm font-medium text-gray-700">ວັນທີ:</label>
                    <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="input w-auto"
                    />
                    <button
                        onClick={() => setSelectedDate(new Date().toISOString().split("T")[0])}
                        className="btn btn-secondary btn-sm"
                    >
                        ມື້ນີ້
                    </button>
                </div>

                {/* Table */}
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>ພະນັກງານ</th>
                                <th>ຕຳແໜ່ງ</th>
                                <th>ເຂົ້າວຽກ</th>
                                <th>ອອກວຽກ</th>
                                <th>ສະຖານະ</th>
                                <th className="text-right">ຈັດການ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {employees.length === 0 ? (
                                <tr>
                                    ບໍ່ພົບພະນັກງານ — ກະລຸນາເພີ່ມພະນັກງານທີ່ໜ້າ &quot;ຈັດການພະນັກງານ&quot; ກ່ອນ
                                </tr>
                            ) : (
                                employees.map((emp) => {
                                    const att = getAttendanceForEmployee(emp.id);
                                    return (
                                        <tr key={emp.id}>
                                            <td className="font-semibold text-gray-900">{emp.name}</td>
                                            <td>{emp.position}</td>
                                            <td className="font-mono text-sm">
                                                {att ? formatTime(att.checkIn) : "—"}
                                            </td>
                                            <td className="font-mono text-sm">
                                                {att ? formatTime(att.checkOut) : "—"}
                                            </td>
                                            <td>
                                                {att ? (
                                                    <span
                                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusColors[att.status] || ""
                                                            }`}
                                                    >
                                                        <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-70" />
                                                        {statusLabels[att.status] || att.status}
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-400 text-xs">ຍັງບໍ່ບັນທຶກ</span>
                                                )}
                                            </td>
                                            <td>
                                                <div className="flex items-center justify-end gap-1">
                                                    {!att && (
                                                        <>
                                                            <button
                                                                onClick={() => handleCheckIn(emp.id)}
                                                                className="btn btn-success btn-sm"
                                                            >
                                                                ເຂົ້າວຽກ
                                                            </button>
                                                            <button
                                                                onClick={() => handleMarkAbsent(emp.id)}
                                                                className="btn btn-danger btn-sm"
                                                            >
                                                                ຂາດ
                                                            </button>
                                                        </>
                                                    )}
                                                    {att && att.checkIn && !att.checkOut && att.status === "PRESENT" && (
                                                        <button
                                                            onClick={() => handleCheckOut(emp.id)}
                                                            className="btn btn-primary btn-sm"
                                                        >
                                                            ອອກວຽກ
                                                        </button>
                                                    )}
                                                    {att && att.checkIn && att.checkOut && (
                                                        <span className="text-xs text-gray-400">ບັນທຶກແລ້ວ ✓</span>
                                                    )}
                                                    {att && att.status === "ABSENT" && (
                                                        <span className="text-xs text-red-400">ຂາດວຽກ ✗</span>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
