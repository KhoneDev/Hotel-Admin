import { prisma } from "./prisma";

export function generateBookingCode(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `BK${y}${m}${d}`;
}

export async function getNextBookingCode(): Promise<string> {
    const today = new Date();
    const prefix = generateBookingCode(today);

    const lastBooking = await prisma.booking.findFirst({
        where: {
            bookingCode: {
                startsWith: prefix,
            },
        },
        orderBy: {
            bookingCode: "desc",
        },
    });

    let seq = 1;
    if (lastBooking) {
        const lastSeq = parseInt(lastBooking.bookingCode.split("-")[1] || "0", 10);
        seq = lastSeq + 1;
    }

    return `${prefix}-${String(seq).padStart(6, "0")}`;
}

export function calculateNights(checkIn: Date, checkOut: Date): number {
    const diff = checkOut.getTime() - checkIn.getTime();
    return Math.max(Math.ceil(diff / (1000 * 60 * 60 * 24)), 1);
}

export function calculateTotalPrice(
    checkIn: Date,
    checkOut: Date,
    pricePerNight: number
): number {
    const nights = calculateNights(checkIn, checkOut);
    return nights * pricePerNight;
}

export function formatCurrency(amount: number): string {
    return new Intl.NumberFormat("th-TH", {
        style: "currency",
        currency: "THB",
    }).format(amount);
}

export function formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString("lo-LA", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}
