# Huân's DevHub & Portfolio

**Personal Engineering Portfolio & Project Launcher** của **Phạm Ngọc Huân** (`@Winter101006`) — Sinh viên Khoa học Máy tính & Thông tin (K69), Trường ĐH Khoa học Tự nhiên – ĐHQGHN (VNU-HUS).

- **Live Site:** [https://profile-github-silk.vercel.app](https://profile-github-silk.vercel.app)
- **GitHub:** [https://github.com/Winter101006](https://github.com/Winter101006)
- **Môi trường yêu cầu:** Node.js `>= 18` (đã kiểm thử với Node `v20.18.0`)

---

## Ảnh chụp giao diện

### Portfolio Mode
![Portfolio Preview](docs/portfolio-preview.png)

### Dev Launcher Mode
![Dev Launcher Preview](docs/launcher-preview.png)

---

## Tính năng chính

- **Hai chế độ hiển thị rõ mục đích (`Portfolio` & `Dev Launcher`):**
  - **Portfolio:** Mở đầu gọn gàng với định vị, điểm nhấn nghiên cứu SemEval-2027, số liệu đồng bộ động và **3 Dự án tiêu biểu (Flagship Case Studies)** kèm biểu đồ/sơ đồ bằng chứng trực quan.
  - **Dev Launcher:** Tìm kiếm nhanh ở đầu trang, mục **Mở thường xuyên**, bảng kiểm tra kết nối dịch vụ (gộp theo endpoint duy nhất, hiển thị trạng thái trung thực `Chưa kiểm tra` / `Đã gửi yêu cầu` / `Đang hoạt động` kèm thời điểm kiểm tra) và Cloud Consoles Dock.
- **Tự động đồng bộ GitHub Repositories:** Lấy dữ liệu trực tiếp từ GitHub REST API kèm bộ nhớ đệm và fallback snapshot khi ngoại tuyến hoặc vượt rate-limit.
- **Song ngữ VI / EN & Dark / Light Mode:** Chuyển đổi ngôn ngữ nhất quán toàn trang và bảo toàn các chỉnh sửa cá nhân trong Manage Hub khi chuyển sang tiếng Anh.
- **Command Palette (`Ctrl + K`) & Truy cập bàn phím:** Tìm kiếm tiếng Việt không dấu, hỗ trợ phím mũi tên, giữ tiêu điểm (focus trap) bên trong các hộp thoại và trả tiêu điểm về nút mở khi nhấn `Esc`.
- **Xem CV & In PDF A4:** Mở bản xem trước CV (`Xem CV`) và hỗ trợ in/lưu PDF nhiều trang không bị cắt nội dung.

---

## Cấu trúc mã nguồn

```text
src/
├── components/   # Navbar, BentoHero, ProjectCard, ProjectVisualPreview, LauncherDashboard, Modals
├── data/         # projectsConfig.json, projectsConfig.ts, profileConfig.ts, i18n.ts, githubFallback.ts
├── hooks/        # useGitHubRepos, useProjectManager, useServerHealth, useModalFocusTrap
├── types/        # Định nghĩa TypeScript cho dự án, cấu hình và trạng thái dịch vụ
└── utils/        # projectMerge.ts, chuẩn hóa tìm kiếm tiếng Việt & kiểm tra URL
```

---

## Chạy và Build ở máy cá nhân (Local)

```bash
# 1. Cài đặt dependencies
npm install

# 2. Chạy server phát triển (Vite HMR)
npm run dev

# 3. Kiểm tra TypeScript và build bản production
npm run build

# 4. Xem trước bản production cục bộ
npm run preview
```

---

## Quy trình cập nhật từ Manage Hub lên bản công khai

1. Mở **Manage Hub** bằng phím tắt `Ctrl + Shift + E` (hoặc nút **Manage Hub** trong Dev Launcher / biểu tượng cài đặt ở chân trang).
2. Chỉnh sửa trong 3 tab gọn:
   - **Danh sách:** Ẩn/hiện repo, chọn dự án Tiêu biểu (Flagship) hoặc mở sửa nhanh.
   - **Thêm / Sửa:** Cập nhật mô tả, URL demo/repo; các trường ngoài biểu mẫu (số liệu, thứ tự, kiến trúc, màu thẻ) đều được giữ nguyên an toàn.
   - **Xuất cấu hình:** Xem trạng thái **“Đã lưu trên trình duyệt này”**, sau đó sao chép hoặc tải tệp `projectsConfig.json`.
3. Chép đè tệp vừa tải vào [`src/data/projectsConfig.json`](src/data/projectsConfig.json), kiểm tra lại bằng `npm run build` rồi đẩy lên nhánh `main`:

```bash
git add src/data/projectsConfig.json
git commit -m "chore: update projectsConfig from Manage Hub"
git push origin main
```

Vercel sẽ tự động build và xuất bản thay đổi lên bản công khai.
