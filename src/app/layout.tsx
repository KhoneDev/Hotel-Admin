import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "ລະບົບຈັດການໂຮງແຮມ - HotelMS",
    description: "ລະບົບຈັດການການຈອງຫ້ອງພັກໂຮງແຮມ",
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="lo">
            <body className="antialiased">{children}</body>
        </html>
    );
}
