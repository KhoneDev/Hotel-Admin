import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
    console.log("🌱 Seeding database...");

    // Clean existing data (in dependency order)
    await prisma.attendance.deleteMany();
    await prisma.expense.deleteMany();
    await prisma.employee.deleteMany();
    await prisma.booking.deleteMany();
    await prisma.customer.deleteMany();
    await prisma.promotion.deleteMany();
    await prisma.room.deleteMany();
    await prisma.user.deleteMany();

    // Create users
    const adminPassword = await bcrypt.hash("admin123", 10);
    const staffPassword = await bcrypt.hash("staff123", 10);

    const admin = await prisma.user.create({
        data: {
            name: "Admin",
            email: "admin@hotel.com",
            password: adminPassword,
            role: "ADMIN",
        },
    });

    const staff = await prisma.user.create({
        data: {
            name: "Staff",
            email: "staff@hotel.com",
            password: staffPassword,
            role: "STAFF",
        },
    });

    console.log(`✅ ผู้ใช้: ${admin.email} (รหัส: admin123), ${staff.email} (รหัส: staff123)`);

    // Create rooms
    const rooms = await Promise.all([
        prisma.room.create({
            data: {
                roomNumber: "1",
                roomType: "Standard",
                pricePerNight: 800,
                status: "AVAILABLE",
                description: "ห้องมาตรฐาน เตียงคู่ พร้อม WiFi ฟรี",
            },
        }),
        prisma.room.create({
            data: {
                roomNumber: "2",
                roomType: "Standard",
                pricePerNight: 800,
                status: "AVAILABLE",
                description: "ห้องมาตรฐาน เตียงเดี่ยว 2 เตียง",
            },
        }),
        prisma.room.create({
            data: {
                roomNumber: "3",
                roomType: "Deluxe",
                pricePerNight: 1500,
                status: "AVAILABLE",
                description: "ห้องดีลักซ์ เตียงคิงไซส์ พร้อมมินิบาร์",
            },
        }),
        prisma.room.create({
            data: {
                roomNumber: "5",
                roomType: "Deluxe",
                pricePerNight: 1500,
                status: "MAINTENANCE",
                description: "ห้องดีลักซ์ พร้อมระเบียงส่วนตัว",
            },
        }),
        prisma.room.create({
            data: {
                roomNumber: "10",
                roomType: "Suite",
                pricePerNight: 3000,
                status: "AVAILABLE",
                description: "ห้องสวีท หรูหราพร้อมจากุซซี่",
            },
        }),
        prisma.room.create({
            data: {
                roomNumber: "12",
                roomType: "Suite",
                pricePerNight: 3200,
                status: "AVAILABLE",
                description: "ห้องสวีทประธานาธิบดี วิวพาโนรามา",
            },
        }),
        prisma.room.create({
            data: {
                roomNumber: "15",
                roomType: "Standard",
                pricePerNight: 800,
                status: "AVAILABLE",
                description: "ห้องมาตรฐาน ชั้น 2 วิวสวน",
            },
        }),
    ]);

    console.log(`✅ ห้องพัก ${rooms.length} ห้อง`);

    // Create bookings
    const today = new Date();
    const bookings = await Promise.all([
        prisma.booking.create({
            data: {
                bookingCode: `BK${formatDate(today)}-000001`,
                customerName: "test2",
                phone: "011",
                checkInDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1),
                checkOutDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3),
                totalPrice: 1600,
                status: "APPROVED",
                paymentStatus: "UNPAID",
                roomId: rooms[6].id,
            },
        }),
        prisma.booking.create({
            data: {
                bookingCode: `BK${formatDate(today)}-000002`,
                customerName: "test",
                phone: "08112233445",
                checkInDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 3),
                checkOutDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1),
                totalPrice: 1600,
                status: "APPROVED",
                paymentStatus: "UNPAID",
                roomId: rooms[5].id,
            },
        }),
        prisma.booking.create({
            data: {
                bookingCode: `BK${formatDate(today)}-000003`,
                customerName: "ถาวร ศรีเสนพิลา",
                phone: "011223344",
                checkInDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6),
                checkOutDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 4),
                totalPrice: 3200,
                status: "APPROVED",
                paymentStatus: "UNPAID",
                roomId: rooms[0].id,
            },
        }),
    ]);

    console.log(`✅ การจอง ${bookings.length} รายการ`);

    // Create employees
    const employees = await Promise.all([
        prisma.employee.create({
            data: {
                name: "สมชาย ใจดี",
                position: "พนักงานต้อนรับ",
                phone: "081-234-5678",
                salary: 15000,
                startDate: new Date(2024, 0, 15),
                isActive: true,
            },
        }),
        prisma.employee.create({
            data: {
                name: "สมหญิง รักสะอาด",
                position: "แม่บ้าน",
                phone: "082-345-6789",
                salary: 12000,
                startDate: new Date(2024, 2, 1),
                isActive: true,
            },
        }),
        prisma.employee.create({
            data: {
                name: "วิชัย เก่งงาน",
                position: "ช่างซ่อมบำรุง",
                phone: "083-456-7890",
                salary: 14000,
                startDate: new Date(2024, 5, 10),
                isActive: true,
            },
        }),
        prisma.employee.create({
            data: {
                name: "มาลี สวยงาม",
                position: "พนักงานต้อนรับ",
                phone: "084-567-8901",
                salary: 15000,
                startDate: new Date(2024, 8, 1),
                isActive: true,
            },
        }),
    ]);

    console.log(`✅ พนักงาน ${employees.length} คน`);

    // Create sample expenses
    const expenses = await Promise.all([
        prisma.expense.create({
            data: {
                title: "ค่าไฟฟ้าเดือน ม.ค.",
                category: "ค่าน้ำ-ไฟ",
                amount: 8500,
                description: "ค่าไฟฟ้าประจำเดือน",
                date: new Date(today.getFullYear(), today.getMonth(), 5),
            },
        }),
        prisma.expense.create({
            data: {
                title: "น้ำยาทำความสะอาด",
                category: "ค่าทำความสะอาด",
                amount: 2500,
                description: "น้ำยาถูพื้น น้ำยาล้างห้องน้ำ",
                date: new Date(today.getFullYear(), today.getMonth(), 8),
            },
        }),
        prisma.expense.create({
            data: {
                title: "ซ่อมแอร์ห้อง 202",
                category: "ค่าซ่อมแซม",
                amount: 3500,
                description: "เปลี่ยนคอมเพรสเซอร์",
                date: new Date(today.getFullYear(), today.getMonth(), 12),
            },
        }),
    ]);

    console.log(`✅ ค่าใช้จ่าย ${expenses.length} รายการ`);
    console.log("🎉 เสร็จสมบูรณ์!");
}

function formatDate(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}${m}${d}`;
}

main()
    .catch((e) => {
        console.error("❌ Seed error:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
