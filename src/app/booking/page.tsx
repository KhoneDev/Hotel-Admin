"use client";

import React, { useState } from "react";

interface Room {
    id: string;
    roomNumber: string;
    roomType: string;
    pricePerNight: number;
    description: string | null;
    imageUrl: string | null;
}

interface BookingResult {
    booking: {
        id: string;
        bookingCode: string;
        totalPrice: number;
        discountAmount: number;
        finalPrice: number;
        room: Room;
    };
    discount: { amount: number; promotionName: string } | null;
    customer: { visitCount: number; tier: string };
}

type Step = "dates" | "rooms" | "info" | "confirm" | "payment" | "done";

export default function PublicBookingPage() {
    const [step, setStep] = useState<Step>("dates");
    const [checkIn, setCheckIn] = useState("");
    const [checkOut, setCheckOut] = useState("");
    const [rooms, setRooms] = useState<Room[]>([]);
    const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<BookingResult | null>(null);
    const [slipFile, setSlipFile] = useState<File | null>(null);
    const [slipUploaded, setSlipUploaded] = useState(false);
    const [error, setError] = useState("");

    const today = new Date().toISOString().split("T")[0];

    const searchRooms = async () => {
        if (!checkIn || !checkOut) {
            setError("กรุณาเลือกวันเช็คอินและเช็คเอาท์");
            return;
        }
        if (checkIn >= checkOut) {
            setError("วันเช็คเอาท์ต้องหลังจากวันเช็คอิน");
            return;
        }
        setError("");
        setLoading(true);
        try {
            const res = await fetch(`/api/public/rooms?checkIn=${checkIn}&checkOut=${checkOut}`);
            const data = await res.json();
            setRooms(data);
            setStep("rooms");
        } catch {
            setError("ไม่สามารถค้นหาห้องได้");
        } finally {
            setLoading(false);
        }
    };

    const calcNights = () => {
        if (!checkIn || !checkOut) return 0;
        const diff = new Date(checkOut).getTime() - new Date(checkIn).getTime();
        return Math.max(Math.ceil(diff / (1000 * 60 * 60 * 24)), 1);
    };

    const submitBooking = async () => {
        if (!name.trim() || !phone.trim()) {
            setError("กรุณากรอกชื่อและเบอร์โทร");
            return;
        }
        setError("");
        setLoading(true);
        try {
            const res = await fetch("/api/public/bookings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    customerName: name,
                    phone,
                    checkInDate: checkIn,
                    checkOutDate: checkOut,
                    roomId: selectedRoom?.id,
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                setError(data.error || "เกิดข้อผิดพลาด");
                return;
            }
            setResult(data);
            setStep("payment");
        } catch {
            setError("เกิดข้อผิดพลาดในการจอง");
        } finally {
            setLoading(false);
        }
    };

    const uploadSlip = async () => {
        if (!slipFile || !result) return;
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append("slip", slipFile);
            formData.append("bookingId", result.booking.id);
            const res = await fetch("/api/public/upload-slip", {
                method: "POST",
                body: formData,
            });
            if (res.ok) {
                setSlipUploaded(true);
                setStep("done");
            }
        } catch {
            setError("อัปโหลดสลิปไม่สำเร็จ");
        } finally {
            setLoading(false);
        }
    };

    const nights = calcNights();
    const totalPrice = selectedRoom ? nights * selectedRoom.pricePerNight : 0;

    return (
        <div className="max-w-md mx-auto px-4 py-6 min-h-screen">
            {/* Header */}
            <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30 mb-3">
                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                </div>
                <h1 className="text-2xl font-bold text-gray-900">จองห้องพัก</h1>
                <p className="text-sm text-gray-500 mt-1">จองออนไลน์ สะดวก รวดเร็ว</p>
            </div>

            {/* Steps indicator */}
            <div className="flex items-center justify-center gap-2 mb-6">
                {["dates", "rooms", "info", "payment", "done"].map((s, i) => (
                    <React.Fragment key={s}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${step === s ? "bg-blue-600 text-white shadow-lg" :
                                ["dates", "rooms", "info", "payment", "done"].indexOf(step) > i
                                    ? "bg-emerald-500 text-white" : "bg-gray-200 text-gray-400"
                            }`}>
                            {["dates", "rooms", "info", "payment", "done"].indexOf(step) > i ? "✓" : i + 1}
                        </div>
                        {i < 4 && <div className={`w-6 h-0.5 ${["dates", "rooms", "info", "payment", "done"].indexOf(step) > i ? "bg-emerald-500" : "bg-gray-200"}`} />}
                    </React.Fragment>
                ))}
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 mb-4">
                    {error}
                </div>
            )}

            {/* Step 1: Dates */}
            {step === "dates" && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-4 animate-fade-in">
                    <h2 className="text-lg font-bold text-gray-900">📅 เลือกวันเข้าพัก</h2>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">วันเช็คอิน</label>
                        <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} min={today} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">วันเช็คเอาท์</label>
                        <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} min={checkIn || today} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                    </div>

                    {nights > 0 && (
                        <div className="bg-blue-50 rounded-xl px-4 py-3 text-center">
                            <span className="text-sm text-blue-700 font-medium">🌙 {nights} คืน</span>
                        </div>
                    )}

                    <button onClick={searchRooms} disabled={loading} className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg shadow-blue-500/20 disabled:opacity-50">
                        {loading ? "กำลังค้นหา..." : "ค้นหาห้องว่าง"}
                    </button>
                </div>
            )}

            {/* Step 2: Rooms */}
            {step === "rooms" && (
                <div className="space-y-4 animate-fade-in">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-bold text-gray-900">🏨 เลือกห้องพัก</h2>
                        <button onClick={() => setStep("dates")} className="text-sm text-blue-600">← เปลี่ยนวัน</button>
                    </div>

                    <div className="bg-gray-50 rounded-xl px-4 py-2 text-xs text-gray-500 text-center">
                        {new Date(checkIn).toLocaleDateString("th-TH")} → {new Date(checkOut).toLocaleDateString("th-TH")} ({nights} คืน)
                    </div>

                    {rooms.length === 0 ? (
                        <div className="bg-white rounded-2xl p-8 text-center border border-gray-100">
                            <p className="text-gray-400">😔 ไม่มีห้องว่างในวันที่เลือก</p>
                            <button onClick={() => setStep("dates")} className="mt-3 text-sm text-blue-600 font-medium">เลือกวันใหม่</button>
                        </div>
                    ) : (
                        rooms.map((room) => (
                            <div
                                key={room.id}
                                onClick={() => { setSelectedRoom(room); setStep("info"); }}
                                className={`bg-white rounded-2xl p-4 border cursor-pointer transition-all hover:shadow-md ${selectedRoom?.id === room.id ? "border-blue-500 ring-2 ring-blue-200" : "border-gray-100"
                                    }`}
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <div>
                                        <h3 className="font-bold text-gray-900">ห้อง {room.roomNumber}</h3>
                                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">{room.roomType}</span>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-lg font-bold text-blue-600">฿{room.pricePerNight.toLocaleString()}</p>
                                        <p className="text-[10px] text-gray-400">/คืน</p>
                                    </div>
                                </div>
                                {room.description && <p className="text-xs text-gray-500">{room.description}</p>}
                                <div className="mt-2 text-right">
                                    <span className="text-sm font-semibold text-emerald-600">รวม ฿{(room.pricePerNight * nights).toLocaleString()}</span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* Step 3: Info */}
            {step === "info" && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-4 animate-fade-in">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-bold text-gray-900">✍️ ข้อมูลผู้จอง</h2>
                        <button onClick={() => setStep("rooms")} className="text-sm text-blue-600">← เลือกห้องใหม่</button>
                    </div>

                    {/* Selected room summary */}
                    <div className="bg-blue-50 rounded-xl p-4">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="font-semibold text-blue-900">ห้อง {selectedRoom?.roomNumber}</p>
                                <p className="text-xs text-blue-600">{selectedRoom?.roomType} · {nights} คืน</p>
                            </div>
                            <p className="text-lg font-bold text-blue-700">฿{totalPrice.toLocaleString()}</p>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">ชื่อ-นามสกุล</label>
                        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="กรอกชื่อผู้จอง" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">เบอร์โทรศัพท์</label>
                        <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0XX-XXX-XXXX" type="tel" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                    </div>

                    <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-700">
                        💡 <strong>ลูกค้าเก่า:</strong> ใส่เบอร์โทรเดิม — ระบบจะตรวจสอบสถานะสมาชิกและส่วนลดอัตโนมัติ
                    </div>

                    <button onClick={submitBooking} disabled={loading} className="w-full py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-semibold rounded-xl hover:from-emerald-600 hover:to-emerald-700 transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50">
                        {loading ? "กำลังจอง..." : "ยืนยันการจอง"}
                    </button>
                </div>
            )}

            {/* Step 4: Payment */}
            {step === "payment" && result && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-4 animate-fade-in">
                    <div className="text-center">
                        <div className="inline-flex w-14 h-14 items-center justify-center bg-emerald-100 rounded-full mb-2">
                            <svg className="w-7 h-7 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <h2 className="text-lg font-bold text-gray-900">จองสำเร็จ!</h2>
                        <p className="text-sm text-gray-500">กรุณาชำระเงินและแนบสลิป</p>
                    </div>

                    <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-500">รหัสจอง</span>
                            <span className="font-bold text-gray-900">{result.booking.bookingCode}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">ห้อง</span>
                            <span className="font-medium">{result.booking.room.roomNumber}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">ราคาเต็ม</span>
                            <span>฿{result.booking.totalPrice.toLocaleString()}</span>
                        </div>
                        {result.discount && (
                            <div className="flex justify-between text-emerald-600">
                                <span>🎉 ส่วนลด ({result.discount.promotionName})</span>
                                <span>-฿{result.discount.amount.toLocaleString()}</span>
                            </div>
                        )}
                        <hr className="border-gray-200" />
                        <div className="flex justify-between text-lg font-bold">
                            <span>ยอดชำระ</span>
                            <span className="text-blue-600">฿{(result.booking.finalPrice || result.booking.totalPrice).toLocaleString()}</span>
                        </div>
                    </div>

                    {result.customer && (
                        <div className="bg-purple-50 border border-purple-200 rounded-xl px-4 py-3 text-sm text-purple-800">
                            🎖️ สถานะ: <strong>{
                                result.customer.tier === "VIP" ? "👑 VIP" :
                                    result.customer.tier === "GOLD" ? "🥇 Gold" :
                                        result.customer.tier === "SILVER" ? "🥈 Silver" : "ทั่วไป"
                            }</strong> (จอง {result.customer.visitCount} ครั้ง)
                        </div>
                    )}

                    {/* Payment info */}
                    <div className="bg-blue-50 rounded-xl p-4 text-center space-y-2">
                        <p className="text-sm font-semibold text-blue-900">โอนเงินผ่านบัญชีธนาคาร</p>
                        <p className="text-xs text-blue-700">ธนาคารกสิกรไทย</p>
                        <p className="text-xl font-bold text-blue-900 font-mono tracking-wider">XXX-X-XXXXX-X</p>
                        <p className="text-xs text-blue-700">ชื่อบัญชี: โรงแรม Hotel</p>
                    </div>

                    {/* Slip upload */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">📎 แนบสลิปโอนเงิน</label>
                        <label className="flex flex-col items-center justify-center w-full py-6 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors">
                            <input type="file" accept="image/*" onChange={(e) => setSlipFile(e.target.files?.[0] || null)} className="hidden" />
                            {slipFile ? (
                                <div className="text-center">
                                    <p className="text-sm text-emerald-600 font-medium">✅ {slipFile.name}</p>
                                    <p className="text-xs text-gray-400 mt-1">กดเพื่อเปลี่ยนรูป</p>
                                </div>
                            ) : (
                                <div className="text-center">
                                    <svg className="w-8 h-8 text-gray-400 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                    <p className="text-sm text-gray-500 mt-2">เลือกรูปสลิป</p>
                                </div>
                            )}
                        </label>
                    </div>

                    <button onClick={uploadSlip} disabled={!slipFile || loading} className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg disabled:opacity-50">
                        {loading ? "กำลังอัปโหลด..." : "ส่งสลิป"}
                    </button>

                    <button onClick={() => setStep("done")} className="w-full py-2 text-sm text-gray-500 hover:text-gray-700">
                        ข้ามขั้นตอนนี้ →
                    </button>
                </div>
            )}

            {/* Step 5: Done */}
            {step === "done" && result && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center space-y-4 animate-fade-in">
                    <div className="inline-flex w-16 h-16 items-center justify-center bg-emerald-100 rounded-full">
                        <svg className="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <h2 className="text-xl font-bold text-gray-900">ขอบคุณที่จองกับเรา!</h2>
                    <p className="text-sm text-gray-500">
                        {slipUploaded
                            ? "สลิปของคุณได้รับแล้ว เจ้าหน้าที่จะตรวจสอบและยืนยันภายใน 24 ชั่วโมง"
                            : "กรุณาโอนเงินและแจ้งชำระที่เคาน์เตอร์เมื่อเช็คอิน"}
                    </p>

                    <div className="bg-gray-50 rounded-xl p-4 text-sm">
                        <p className="font-bold text-gray-900">รหัสจอง: {result.booking.bookingCode}</p>
                        <p className="text-gray-500 text-xs mt-1">กรุณาจดจำรหัสนี้สำหรับอ้างอิง</p>
                    </div>

                    <button onClick={() => { setStep("dates"); setResult(null); setSelectedRoom(null); setName(""); setPhone(""); setSlipFile(null); setSlipUploaded(false); }} className="text-sm text-blue-600 font-medium hover:underline">
                        จองห้องเพิ่ม →
                    </button>
                </div>
            )}

            {/* Footer */}
            <div className="text-center mt-8 text-xs text-gray-400">
                <p>Hotel Booking Management System</p>
            </div>
        </div>
    );
}
