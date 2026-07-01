import { Metadata } from "next";

export const metadata: Metadata = {
    title: "จองห้องพัก | Hotel Booking",
    description: "จองห้องพักออนไลน์ ง่ายและสะดวก",
};

export default function BookingLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
            {children}
        </div>
    );
}
