# 🏢 Management System

ระบบบริหารจัดการผังองค์กร แบบ Interactive พัฒนาด้วย **MEAN Stack** รองรับการสร้าง แก้ไข ลบ และย้ายตำแหน่งด้วยระบบ **Drag & Drop** ช่วยให้การจัดสายบังคับบัญชาทำได้ง่ายและเห็นภาพรวมชัดเจน

## ✨ ฟีเจอร์หลัก (Features)

* **Drag & Drop Hierarchy:** ลากและวางการ์ดตำแหน่งเพื่อปรับเปลี่ยนหัวหน้างานหรือสายบังคับบัญชาได้ทันที
* **CRUD Operations:** สร้าง (Create), อ่าน (Read), แก้ไข (Edit), และลบ (Delete) ข้อมูลตำแหน่งงาน
* **Auto Save:** ระบบบันทึกข้อมูลผังองค์กรอัตโนมัติเมื่อมีการเปลี่ยนแปลง
* **Dynamic Levels:** เพิ่มหรือลดระดับชั้น (Level) ของผังองค์กรได้ตามต้องการ
* **Visual Indicators:** มีการแบ่งสีตามแผนก (Section) เพื่อให้ดูง่าย

---

## 🛠️ เทคโนโลยีที่ใช้ (Tech Stack)

### Frontend
* **Framework:** Angular (Standalone Components)
* **UI Library:** Angular Material
* **Drag & Drop:** Angular CDK DragDrop
* **Styling:** SCSS

### Backend
* **Runtime:** Node.js
* **Framework:** Express.js
* **Database:** MongoDB Atlas (Cloud)
* **ODM:** Mongoose

---

## ⚙️ สิ่งที่ต้องเตรียมก่อนติดตั้ง (Prerequisites)

โปรดตรวจสอบว่าเครื่องของคุณได้ติดตั้งโปรแกรมเหล่านี้แล้ว:
1.  **Node.js** (แนะนำเวอร์ชัน LTS): [ดาวน์โหลด](https://nodejs.org/)
2.  **Git**: [ดาวน์โหลด](https://git-scm.com/)
3.  **Angular CLI**: ติดตั้งผ่าน Terminal ด้วยคำสั่ง:
    ```bash
    npm install -g @angular/cli
    ```

---

## 🚀 วิธีติดตั้งและรันโปรเจกต์ (Installation & Run)

### 1. ดาวน์โหลดโปรเจกต์ (Clone Repository)
```bash
git clone (https://github.com/kingggg5/company_web.git)
cd company_web

### 2. ตั้งค่าและรันฝั่ง Server (Backend)
เปิด Terminal    
cd backend
npm install    # ติดตั้ง dependencies
node server.js # รันเซิร์ฟเวอร์

### 3. ตั้งค่าและรันฝั่งหน้าเว็บ (Frontend)
เปิด Terminal หน้าต่างที่ 2 (ห้ามปิดหน้าต่างแรก)
cd frontend
npm install    # ติดตั้ง dependencies
ng serve       # รันโปรเจกต์ Angular

หลังจากรันครบทั้ง 2 ส่วนแล้ว ให้เปิดเว็บเบราว์เซอร์แล้วเข้าไปที่: 👉 http://localhost:4200