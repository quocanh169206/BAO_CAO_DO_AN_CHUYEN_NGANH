# 📚 UED DocShare — Hệ thống Quản lý & Chia sẻ Tài liệu Học tập theo Học phần

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-4.x-000000?style=flat-square&logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.0%2B-4479A1?style=flat-square&logo=mysql&logoColor=white)
![EJS](https://img.shields.io/badge/View%20Engine-EJS-B4CA65?style=flat-square)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-7952B3?style=flat-square&logo=bootstrap&logoColor=white)
![Architecture](https://img.shields.io/badge/Architecture-MVC-0D47A1?style=flat-square)

**UED DocShare** là hệ thống web quản lý, lưu trữ, tra cứu và chia sẻ tài liệu học tập được phân loại theo từng học phần dành cho sinh viên ngành **Công nghệ Thông tin — Khoa Tin học, Trường Đại học Sư phạm, Đại học Đà Nẵng (UED)**.

---

## 📑 Mục lục
1. [Giới thiệu & Bối cảnh đề tài](#-1-giới-thiệu--bối-cảnh-đề-tài)
2. [Mục tiêu & Phạm vi hệ thống](#-2-mục-tiêu--phạm-vi-hệ-thống)
3. [Công nghệ sử dụng](#-3-công-nghệ-sử-dụng)
4. [Kiến trúc thư mục MVC](#-4-kiến-trúc-thư-mục-mvc)
5. [Thiết kế Cơ sở dữ liệu (20 Bảng)](#-5-thiết-kế-cơ-sở-dữ-liệu-20-bảng)
6. [Chức năng chính & Phân quyền RBAC](#-6-chức-năng-chính--phân-quyền-rbac)
7. [Hướng dẫn cài đặt & Chạy dự án](#-7-hướng-dẫn-cài-đặt--chạy-dự-án)
8. [Tài khoản kiểm thử có sẵn](#-8-tài-khoản-kiểm-thử-có-sẵn)
9. [Thông tin thực hiện](#-9-thông-tin-thực-hiện)

---

## 🎯 1. Giới thiệu & Bối cảnh đề tài

Trong quá trình học tập tại Khoa Tin học (UED), các học liệu như slide bài giảng, đề thi các khóa trước, bài tập thực hành và báo cáo đồ án thường được chia sẻ rời rạc qua các nhóm chat hoặc thư mục cá nhân. Điều này khiến tài liệu dễ trôi mất sau mỗi học kỳ, khó tìm đúng theo mã học phần và thiếu khâu kiểm duyệt chất lượng.

**UED DocShare** giải quyết các hạn chế này bằng một cổng học liệu tập trung:
- Phân loại rõ ràng theo **Học kỳ đào tạo**, **Mã học phần** (`CNTT201`, `CNTT204`, `CNTT210`, `CNTT301`, `CNTT305`, `CNTT308`, `CNTT312`, `CNTT315`, `CNTT320`, `CNTT325`) và **Loại tài liệu** (Slide bài giảng, Đề thi & Đáp án, Báo cáo Đồ án / Tiểu luận, Bài tập & Lab thực hành, Đề cương & Tài liệu ôn tập).
- Áp dụng **quy trình kiểm duyệt trước khi xuất bản** (`PENDING` → `APPROVED` / `REJECTED` / `HIDDEN`) để đảm bảo độ tin cậy và tránh tài liệu sai môn, kém chất lượng.
- Hỗ trợ **tương tác học thuật** qua bình luận hỏi đáp, đánh giá 1–5 sao và tủ sách cá nhân kèm ghi chú ôn tập.

---

## 🚀 2. Mục tiêu & Phạm vi hệ thống

- **Chuẩn hóa dữ liệu (3NF):** Thiết kế lược đồ cơ sở dữ liệu quan hệ gồm **20 bảng** trên MySQL 8.0 (InnoDB, `utf8mb4`), đảm bảo toàn vẹn khóa ngoại và lưu vết lịch sử thao tác.
- **Kiến trúc MVC rõ ràng:** Tách biệt tầng truy vấn dữ liệu (`Models`), tầng điều phối nghiệp vụ (`Controllers`, `Routes`, `Middlewares`, `Utils`) và tầng giao diện (`Views` - EJS).
- **Xem trực tuyến đa định dạng:** Tìm kiếm đa điều kiện, lọc theo định dạng, sắp xếp, phân trang và **xem trực tiếp trên trình duyệt đối với PDF, PPTX (trình chiếu từng slide, cuộn toàn bộ, toàn màn hình, trích xuất nội dung & ghi chú) và TXT**.
- **Bảo mật & Toàn vẹn:** Kiểm soát truy cập dựa trên vai trò (RBAC), chặn truy cập trái phép tài liệu chưa duyệt, băm mật khẩu an toàn có salt, khóa tạm khi đăng nhập sai nhiều lần, ghi log đăng nhập và giới hạn dung lượng tệp tối đa **25 MB**.

---

## 🛠️ 3. Công nghệ sử dụng

| Thành phần | Công nghệ / Thư viện | Vai trò trong hệ thống |
| :--- | :--- | :--- |
| **Runtime** | Node.js | Môi trường thực thi JavaScript phía máy chủ |
| **Web Framework** | Express.js (`^4.21.1`) | Định tuyến HTTP, Middleware Pipeline và xử lý Request/Response |
| **Database** | MySQL 8.0+ (InnoDB, `utf8mb4`) | Lưu trữ 20 bảng nghiệp vụ, chỉ mục `FULLTEXT` và giao dịch ACID |
| **Database Driver** | `mysql2` (`^3.11.3`) | Connection Pool bất đồng bộ (`Promise`), truy vấn tham số hóa chống SQL Injection |
| **Template Engine** | EJS (`^3.1.10`) | Kết xuất giao diện phía máy chủ (SSR) và tái sử dụng layout dùng chung |
| **Frontend UI** | Bootstrap 5.3 + Bootstrap Icons | Giao diện trực quan, tương thích máy tính và thiết bị di động |
| **PPTX Viewer & Parser** | `pptx-preview`, `jszip` | Xem trước slide `.pptx` trực tiếp trên trình duyệt & trích xuất outline/ghi chú |
| **Seed Generators** | `pptxgenjs`, `pdfkit` | Sinh bộ tài liệu mẫu `.pptx` và `.pdf` phục vụ kiểm thử |
| **File Upload** | Multer (`^1.4.5-lts.1`) | Xử lý `multipart/form-data`, lọc định dạng và giới hạn tệp 25 MB |
| **Session & Config** | `express-session`, `dotenv` | Quản lý phiên đăng nhập bằng HTTP-only Cookie và cấu hình biến môi trường |

---

## 📂 4. Kiến trúc thư mục MVC

```text
web_ued_doc_share/
├── config/
│   └── db.js                      # Connection Pool kết nối MySQL (mysql2/promise)
├── controllers/
│   ├── adminController.js         # Kiểm duyệt tài liệu, xóa học liệu, quản lý học phần & tài khoản
│   ├── authController.js          # Đăng ký, đăng nhập, đăng xuất và ghi log phiên
│   └── documentController.js      # Tìm kiếm, upload, chi tiết, xem file/PPTX, tải về, bình luận, đánh giá
├── database/
│   └── ued_docshare_mysql.sql     # Kịch bản SQL khởi tạo 20 bảng CSDL, ràng buộc & dữ liệu mẫu
├── middlewares/
│   ├── authMiddleware.js          # Kiểm tra đăng nhập (requireAuth) và phân quyền (requireStaff)
│   └── uploadMiddleware.js        # Cấu hình Multer lọc định dạng tệp và giới hạn 25 MB
├── models/
│   ├── courseModel.js             # Truy vấn Học kỳ, Học phần và Loại tài liệu
│   ├── documentModel.js           # Truy vấn Tài liệu, Bình luận, Đánh giá, Tủ sách & Kiểm duyệt
│   └── userModel.js               # Truy vấn Tài khoản, Hồ sơ sinh viên, Vai trò và Log đăng nhập
├── public/
│   └── uploads/documents/         # Thư mục lưu trữ tệp tài liệu tải lên (.pdf, .pptx, ...)
├── routes/
│   ├── adminRoutes.js             # Định tuyến khu vực quản trị (/admin/*)
│   ├── authRoutes.js              # Định tuyến xác thực (/login, /register, /logout)
│   └── documentRoutes.js          # Định tuyến kho tài liệu, chi tiết, xem trước, upload & tủ sách
├── utils/
│   └── pptxExtractor.js           # Trích xuất nội dung slide/ghi chú PPTX khi xem trước
├── views/
│   ├── admin/
│   │   └── dashboard.ejs          # Bảng điều khiển kiểm duyệt, học phần & tài khoản
│   ├── auth/
│   │   ├── login.ejs              # Trang đăng nhập
│   │   └── register.ejs           # Trang đăng ký sinh viên
│   ├── documents/
│   │   ├── bookshelf.ejs          # Tủ sách cá nhân & ghi chú ôn tập
│   │   ├── detail.ejs             # Chi tiết tài liệu, trình xem PDF/PPTX/TXT, bình luận & đánh giá
│   │   ├── index.ejs              # Trang chủ kho học liệu, thống kê, bộ lọc & phân trang
│   │   └── upload.ejs             # Biểu mẫu đóng góp tài liệu
│   └── partials/
│       ├── footer.ejs             # Chân trang dùng chung
│       └── header.ejs             # Thanh điều hướng (Navbar) & thông báo Flash
├── .env.example                   # Tệp mẫu biến môi trường
├── .gitignore                     # Loại trừ node_modules, .env khi đẩy lên Git
├── app.js                         # Điểm khởi chạy trung tâm ứng dụng Express MVC
├── generate-pdfs.js               # Script tạo tệp PDF mẫu ban đầu
├── seed-data.js                   # Script sinh thêm tài khoản SV, học phần, tài liệu PDF/PPTX mẫu
├── package.json                   # Khai báo thông tin dự án và dependencies
└── README.md                      # Tài liệu hướng dẫn dự án
```

---

## 🗄️ 5. Thiết kế Cơ sở dữ liệu (20 Bảng)

Cơ sở dữ liệu `ued_docshare` gồm **20 bảng** chuẩn hóa 3NF, chia thành 5 phân hệ:

1. **Phân hệ Người dùng & Xác thực:**
   - `TB_VAI_TRO` (`STUDENT`, `MODERATOR`, `ADMIN`), `TB_TAI_KHOAN`, `TB_HO_SO_SINH_VIEN`, `TB_LOG_DANG_NHAP`, `TB_DAT_LAI_MAT_KHAU`.
2. **Phân hệ Danh mục Đào tạo:**
   - `TB_HOC_KY`, `TB_HOC_PHAN`, `TB_LOAI_TAI_LIEU`.
3. **Phân hệ Học liệu & Phiên bản:**
   - `TB_TAI_LIEU` (bảng trung tâm lưu trạng thái duyệt, lượt xem/tải, điểm trung bình), `TB_PHIEN_BAN_TAI_LIEU`, `TB_THE_TU_KHOA`, `TB_TAI_LIEU_THE`.
4. **Phân hệ Tương tác Học thuật:**
   - `TB_BINH_LUAN`, `TB_DANH_GIA_TAI_LIEU` (1–5 sao), `TB_TU_SACH_CA_NHAN`, `TB_LICH_SU_TAI_XUONG`.
5. **Phân hệ Kiểm duyệt & Giám sát:**
   - `TB_LICH_SU_KIEM_DUYET`, `TB_BAO_CAO_VI_PHAM`, `TB_THONG_BAO`, `TB_NHAT_KY_HE_THONG`.

---

## 🔐 6. Chức năng chính & Phân quyền RBAC

| Nhóm chức năng | Khách vãng lai (Guest) | Sinh viên (`STUDENT`) | Kiểm duyệt viên (`MODERATOR`) | Quản trị viên (`ADMIN`) |
| :--- | :---: | :---: | :---: | :---: |
| Xem danh sách, lọc định dạng, tìm kiếm & sắp xếp | ✅ | ✅ | ✅ | ✅ |
| Xem chi tiết, đọc trực tiếp PDF/PPTX/TXT & tải về | ✅ | ✅ | ✅ | ✅ |
| Đăng ký tài khoản sinh viên & Đăng nhập | ✅ | ✅ | ✅ | ✅ |
| Đóng góp (Upload) tài liệu học tập mới | ❌ | ✅ *(Chờ duyệt)* | ✅ *(Duyệt ngay)* | ✅ *(Duyệt ngay)* |
| Bình luận thảo luận & Đánh giá sao | ❌ | ✅ | ✅ | ✅ |
| Lưu / Quản lý tài liệu & ghi chú trong Tủ sách | ❌ | ✅ | ✅ | ✅ |
| Kiểm duyệt (Duyệt / Từ chối / Ẩn) tài liệu | ❌ | ❌ | ✅ | ✅ |
| Quản lý danh mục Học phần & Xóa tài liệu | ❌ | ❌ | ✅ | ✅ |
| Xem thành viên & Khóa/Mở khóa tài khoản SV | ❌ | ❌ | *(Chỉ xem)* | ✅ |

---

## ⚙️ 7. Hướng dẫn cài đặt & Chạy dự án

### Bước 1: Yêu cầu môi trường
- **Node.js** phiên bản `18.x` trở lên.
- **MySQL Server** phiên bản `8.0` trở lên (MySQL Workbench hoặc XAMPP).

### Bước 2: Tải mã nguồn
```bash
git clone https://github.com/quocanh169206/BAO_CAO_DO_AN_CHUYEN_NGANH.git
cd BAO_CAO_DO_AN_CHUYEN_NGANH
```

### Bước 3: Khởi tạo Cơ sở dữ liệu
1. Mở **MySQL Workbench** hoặc **phpMyAdmin (XAMPP)**.
2. Mở tệp `database/ued_docshare_mysql.sql` và chạy toàn bộ kịch bản SQL để tạo cơ sở dữ liệu `ued_docshare` cùng 20 bảng.

### Bước 4: Cấu hình biến môi trường
Sao chép `.env.example` thành `.env` tại thư mục gốc và cập nhật mật khẩu MySQL của bạn:
```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=mat_khau_mysql_cua_ban
DB_NAME=ued_docshare
SESSION_SECRET=ued_docshare_secret_2026
```

### Bước 5: Cài đặt thư viện, sinh dữ liệu mẫu & Khởi chạy
```bash
npm install
npm run seed
npm start
```
Mở trình duyệt và truy cập: **`http://localhost:3000`**

---

## 🔑 8. Tài khoản kiểm thử có sẵn

Hệ thống cung cấp sẵn **15 tài khoản** (1 Admin, 1 Kiểm duyệt viên và 13 Sinh viên) với mật khẩu chung là **`123456`**:

| Vai trò | Mã vai trò | Email đăng nhập | Mật khẩu |
| :--- | :--- | :--- | :--- |
| **Quản trị viên** | `ADMIN` | `admin.cntt@ued.udn.vn` | `123456` |
| **Kiểm duyệt viên** | `MODERATOR` | `mod.cntt@ued.udn.vn` | `123456` |
| **Sinh viên** | `STUDENT` | `sv1.24cntt1@ued.udn.vn` ... `sv13.24cntt1@ued.udn.vn` | `123456` |

*(Xem đầy đủ danh sách 13 tài khoản sinh viên tại trang Quản trị `/admin` hoặc chọn nhanh tại trang Đăng nhập `/login`.)*

---

## 👤 9. Thông tin thực hiện

- **Đề tài:** Xây dựng Hệ thống Quản lý và Chia sẻ Tài liệu Học tập theo Học phần cho Sinh viên ngành Công nghệ Thông tin – Trường Đại học Sư phạm – Đại học Đà Nẵng (`UED DocShare`)
- **Sinh viên thực hiện:** Trương Quốc Anh (`@quocanh169206`)
- **Lớp:** 24CNTT3 (Khóa 2024 – 2028)
- **Giảng viên hướng dẫn:** Cô Phạm Dương Thu Hằng
- **Repository GitHub:** [https://github.com/quocanh169206/BAO_CAO_DO_AN_CHUYEN_NGANH](https://github.com/quocanh169206/BAO_CAO_DO_AN_CHUYEN_NGANH)