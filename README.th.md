# Giveaway Bot

บอท Discord สำหรับจัด giveaway: ผู้ใช้กดปุ่ม → กรอก in-game name (1 คนต่อ 1 ชื่อ) → แอดมินสุ่มผู้ชนะ

## Setup

### 1. สร้าง Bot ใน Discord Developer Portal
1. ไปที่ https://discord.com/developers/applications
2. กด **New Application** ตั้งชื่อบอท
3. ไปที่แท็บ **Bot** → กด **Reset Token** เพื่อได้ token (เก็บไว้ ห้ามแชร์กับใคร)
4. เปิด **Message Content Intent** ไม่จำเป็นสำหรับบอทนี้ (เราไม่ได้อ่านข้อความ) แต่เปิดไว้ก็ไม่เสียหาย
5. ไปที่แท็บ **OAuth2 → URL Generator**
   - Scopes: `bot`, `applications.commands`
   - Bot Permissions: `Send Messages`, `Embed Links`, `Use Slash Commands`
   - เปิด URL ที่ได้ในเบราว์เซอร์ แล้วเลือกเซิร์ฟเวอร์ที่จะเชิญบอทเข้า

### 2. ตั้งค่า .env
คัดลอก `.env.example` เป็น `.env` แล้วกรอกค่า:
```
DISCORD_TOKEN=<bot token จาก Developer Portal>
CLIENT_ID=<Application ID จากหน้า General Information>
GUILD_ID=<Server ID ของ Discord server ที่จะทดสอบ (คลิกขวาที่ไอคอนเซิร์ฟเวอร์ > Copy Server ID ต้องเปิด Developer Mode ก่อนใน Discord Settings)>
```

### 3. ติดตั้งและรัน
```bash
npm install
npm run deploy   # อัปโหลด slash commands ไปยัง Discord (รันครั้งเดียวหรือทุกครั้งที่แก้ไข command)
npm start        # เริ่มรันบอท
```

## คำสั่งที่ใช้ได้

| คำสั่ง | คำอธิบาย |
|---|---|
| `/setup-giveaway title: description:` | โพสต์ข้อความ giveaway พร้อมปุ่มลงทะเบียน |
| `/draw` | สุ่มผู้ชนะ 1 คนจากรายชื่อที่ลงทะเบียน |
| `/list-entries` | ดูรายชื่อผู้ลงทะเบียนทั้งหมด (เห็นเฉพาะคนที่สั่ง) |
| `/reset-entries` | ล้างรายชื่อผู้ลงทะเบียนทั้งหมด |

ทุกคำสั่งข้างต้นถูกตั้งเป็น **แอดมินเท่านั้น** โดยดีฟอลต์ (ปรับสิทธิ์เพิ่มเติมได้ที่ Server Settings > Integrations)

## วิธีทำงาน

1. แอดมินรัน `/setup-giveaway` → บอทโพสต์ embed พร้อมปุ่ม "ลงทะเบียน"
2. ผู้ใช้กดปุ่ม → เด้ง popup (modal) ให้กรอก in-game name
3. ระบบเช็คว่า user คนนี้ลงทะเบียนไปแล้วหรือยัง — ถ้าลงแล้วจะบล็อกและแจ้งเตือน
4. เมื่อลงทะเบียนสำเร็จ ตัวเลขผู้ลงทะเบียนบน embed จะอัปเดตอัตโนมัติ
5. แอดมินรัน `/draw` → สุ่ม 1 คนจากรายชื่อ ประกาศผู้ชนะพร้อม in-game name

## ข้อมูลถูกเก็บที่ไหน

ข้อมูลผู้ลงทะเบียนเก็บในไฟล์ `data/registrations.json` (สร้างอัตโนมัติ) แยกตาม Discord server (guild) — ถ้าย้าย host ต้องย้ายไฟล์นี้ไปด้วยเพื่อไม่ให้ข้อมูลหาย

## Hosting

รันได้ทั้งบนเครื่องตัวเอง (ต้องเปิดเครื่องค้างไว้ตลอด) หรือ deploy ไปที่ VPS / Railway / Render ก็ได้ — บอกมาได้เลยถ้าต้องการความช่วยเหลือ deploy
