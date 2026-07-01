export type Role = "ADMIN" | "STAFF";
export type RoomStatus = "AVAILABLE" | "OCCUPIED" | "MAINTENANCE";
export type BookingStatus = "PENDING" | "APPROVED" | "CANCELLED" | "COMPLETED";
export type PaymentStatus = "UNPAID" | "PAID";

export interface User {
    id: string;
    name: string;
    email: string;
    role: Role;
    permissions?: string | null;
    createdAt: string;
}

export interface Room {
    id: string;
    roomNumber: string;
    roomType: string;
    pricePerNight: number;
    status: RoomStatus;
    description: string | null;
    imageUrl: string | null;
    createdAt: string;
}

export interface Booking {
    id: string;
    bookingCode: string;
    customerName: string;
    phone: string;
    checkInDate: string;
    checkOutDate: string;
    totalPrice: number;
    discountAmount?: number;
    finalPrice?: number;
    status: BookingStatus;
    paymentStatus: PaymentStatus;
    slipUrl?: string | null;
    roomId: string;
    room?: Room;
    customerId?: string | null;
    createdAt: string;
}

export interface DashboardStats {
    totalBookings: number;
    pendingBookings: number;
    approvedBookings: number;
    cancelledBookings: number;
    completedBookings: number;
    totalRevenue: number;
    monthlyRevenue: number;
    totalRooms: number;
    availableRooms: number;
    occupiedRooms: number;
}

export interface ReportData {
    dailyRevenue: { date: string; revenue: number }[];
    monthlyRevenue: { month: string; revenue: number }[];
    bookingsPerMonth: { month: string; count: number }[];
}
