# ຄູ່ມືການຕິດຕັ້ງ ແລະ  usage (Setup Guide)

## 1. ຄວາມຕ້ອງການຂອງລະບົບ (System Requirements)
- Node.js (v18+)
- PostgreSQL (Database)

## 2. ການຕິດຕັ້ງ (Installation)

1. **Clone project:**
   ```bash
   git clone <repository-url>
   cd <project-folder>
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Setup Environment Variables:**
   ສ້າງໄຟລ໌ `.env` ແລະໃສ່ຂໍ້ມູນດັ່ງນີ້:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/mydb?schema=public"
   JWT_SECRET="your-secret-key-change-it"
   ```

4. **Setup Database:**
   ```bash
   npx prisma generate
   npx prisma db push
   # ຫຼື npx prisma migrate dev
   ```

5. **Seed Initial Data (Admin User):**
   ```bash
   npx prisma db seed
   ```
   *Admin default:* `admin@example.com` / `admin123`

## 3. ການເລີ່ມຕົ້ນລະບົບ (Running the App)

```bash
npm run dev
```
ເປີດ Browser ໄປທີ່ `http://localhost:3000`

## 4. ຟີເຈີຫຼັກ (Key Features)

### 4.1 ການຈັດການຜູ້ໃຊ້ (User Management)
- ເຂົ້າສູ່ລະບົບດ້ວຍ Admin
- ໄປທີ່ເມນູ **ຈັດການຜູ້ໃຊ້** (Users)
- ສາມາດ ເພີ່ມ, ແກ້ໄຂ, ລຶບ ພະນັກງານໄດ້
- ກຳນົດສິດ (Permissions) ໄດ້: `rooms`, `bookings`, `employees`, `reports`

### 4.2 ການຈອງຫ້ອງພັກ (Booking System)
- **Dashboard:** ສະແດງສະຖານະຫ້ອງ ແລະ ການຈອງ
- **Create Booking:** ກົດ "ຈອງໃໝ່" ເພື່ອສ້າງການຈອງ
- **History:** ກົດປຸ່ມ 🕒 ໃນຕາຕະລາງເພື່ອເບິ່ງປະຫວັດການແກ້ໄຂ/ຍົກເລີກ
- **Status Flow:** PENDING -> APPROVED -> CHECKED_IN -> CHECKED_OUT

### 4.3 ຄວາມປອດໄພ (Security Features)
- **Security Headers:** ປ້ອງກັນ XSS, Clickjacking, Sniffing
- **Rate Limiting:** ຈຳກັດການ Login (Basic implementation)
- **Role-based Access Control:** ກວດສອບສິດກ່ອນເຂົ້າເຖິງ API

## 5. ການແກ້ໄຂບັນຫາເບື້ອງຕົ້ນ (Troubleshooting)

- **Database Connect Error:** ກວດສອບ `DATABASE_URL` ໃນ `.env`
- **Prisma Error:** ລອງ run `npx prisma generate` ໃໝ່
- **Permission Error:** ກວດສອບ Role ຂອງ User ໃນ Database

---
*ພັດທະນາໂດຍ: Gemini Team*
