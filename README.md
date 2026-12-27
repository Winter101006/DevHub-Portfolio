# Huân.dev · Portfolio và Dev Launcher

Dự án cá nhân của [Phạm Ngọc Huân](https://github.com/Winter101006), sinh viên K69 ngành Khoa học Máy tính và Thông tin tại VNU-HUS. Trang giới thiệu các dự án về xử lý ngôn ngữ tự nhiên, học máy và phát triển web.

[Trang cá nhân](https://profile-github-silk.vercel.app/) · [Mã nguồn GPA-Huan](https://github.com/Winter101006/GPA-Huan) · [Dùng thử GPA-Huan](https://gpa-huan.vercel.app)

![Trang cá nhân với ảnh minh họa Hồ Gươm và ba dự án tiêu biểu](docs/portfolio-preview.png)

## Khám phá dự án

- **HUS CIS Academic Navigator** kết nối 61 học phần và kế hoạch học tập. Mở chi tiết để thử tính điểm trung bình cần đạt cho số tín chỉ còn lại. Bản minh họa sử dụng dữ liệu mẫu, thang 4 và 129 tín chỉ tính CPA, chưa xét học cải thiện. Dữ liệu thanh kéo chỉ tồn tại khi đang mở dự án.
- **SemEval-2027 Task 3** giới thiệu phương pháp nghiên cứu biến đổi nghĩa trong tiếng Thụy Điển. Chỉ số F1 của Task 1a là kết quả kiểm định nội bộ. Trang chi tiết không dẫn tới kho mã riêng tư.
- **Hanoi Explorer AI** tra cứu bằng tiếng Việt trên 1.691 địa điểm thuộc 12 quận.
- **Xem tất cả** để tìm theo công nghệ, chọn lĩnh vực hoặc lọc dự án có demo. Mỗi dự án có địa chỉ riêng như `/#project/GPA-Huan`. Nút sao chép tóm tắt kèm đường dẫn này.
- **Xem CV** hiển thị hồ sơ theo ngôn ngữ hiện tại. Chọn **In / Lưu PDF** để xuất A4. Bản in tự điều chỉnh khi thay đổi danh sách dự án tiêu biểu.

## Dev Launcher

![Tìm nhanh ứng dụng và kiểm tra kết nối dịch vụ](docs/launcher-preview.png)

Đánh dấu sao để ghim ứng dụng trên trình duyệt hiện tại. Launcher nhóm các dự án trùng địa chỉ khi kiểm tra kết nối. Với yêu cầu khác nguồn, trạng thái **Đã gửi yêu cầu** chỉ xác nhận trình duyệt đã nhận phản hồi ẩn. **Đang hoạt động** yêu cầu mã HTTP thành công mà trình duyệt đọc được.

Dữ liệu GitHub công khai được lưu trong 20 phút. Khi đồng bộ lỗi, ứng dụng dùng lần lưu gần nhất hoặc [dữ liệu dự phòng](src/data/githubFallback.ts). Nút **Đồng bộ GitHub** lấy lại danh sách ngay.

| Phím | Thao tác |
| --- | --- |
| `Ctrl / Cmd + K` | Tìm dự án hoặc lệnh, dùng phím mũi tên và Enter để chọn |
| `/` | Đặt con trỏ vào ô tìm kiếm |
| `1` đến `4` | Tới dự án, nghiên cứu, kỹ năng hoặc liên hệ trong Portfolio |
| `Ctrl / Cmd + Shift + E` | Quản lý dự án |
| `Esc` | Đóng hộp thoại hoặc menu hiện tại |

## Chạy trên máy

Ứng dụng dùng React 18, TypeScript, Tailwind CSS và Vite. Cài Node.js tương thích với Vite 6 và npm, sau đó chạy trong thư mục gốc của dự án.

```sh
npm ci
npm run dev
```

Kiểm tra TypeScript, tạo và xem bản dựng.

```sh
npm run build
npm run preview
```

## Cập nhật nội dung

1. Sửa [thông tin liên hệ](src/data/profileConfig.ts), [nội dung song ngữ](src/data/i18n.ts) và [CV](src/components/ResumeModal.tsx) khi thay đổi hồ sơ.
2. Trong **Dev Launcher → Quản lý dự án**, chỉnh mô tả, đường dẫn và danh sách dự án tiêu biểu. Các thay đổi này được lưu cục bộ trong trình duyệt. Khi cập nhật phiên bản, ứng dụng giữ các trường đã chỉnh và nhận dữ liệu mặc định mới cho các trường còn lại.
3. Để đưa nội dung đã chỉnh vào mã nguồn, xuất JSON, đối chiếu với [cấu hình dự án](src/data/projectsConfig.json), cập nhật bản dịch và chạy `npm run build`. Trước khi triển khai, kiểm tra ở trình duyệt chưa có chỉnh sửa cục bộ.
4. Ảnh chia sẻ mạng xã hội dùng [og-preview.png](public/og-preview.png). Nếu đổi tên miền, cập nhật các URL trong [index.html](index.html).

## Hình minh họa

Ảnh chân dung dùng [tệp gốc](public/avatar-huan.jpg). Bốn hình minh họa được tạo bằng ImageGen tích hợp và nén sang WebP bằng Sharp. Ảnh xem trước giao diện được kết xuất từ các thành phần React và CSS của bản dựng.

<details>
<summary>Câu lệnh tạo ảnh nền và ba ảnh bìa</summary>

**[Hồ Gươm lúc chạng vạng](public/hanoi-twilight.webp)**

Ultra-wide cinematic digital painting for a software engineer’s portfolio hero, an atmospheric panoramic view of Hanoi’s Hoàn Kiếm Lake at blue hour. On the right third, at x=75%, a finely detailed and instantly recognizable Tháp Rùa turtle tower, small weathered three-storey Vietnamese stone pavilion with arched openings and tiny curved eaves on its green islet, softly lit in warm gold, golden reflections across rippling cobalt water. Distant tree line, softened Hanoi skyline with a few slender apartment towers and quiet windows, a few birds, thin crescent moon, luminous streaks of peach and lavender fading into indigo twilight clouds. Painterly fine grain, graphic cinematic landscape, nuanced natural colors. Edge to edge wide panoramic composition about 3:1, horizon at 58% height, top of tower at 33%; all landmarks and light concentrated in right half. Left 48% stays dark midnight navy with very low detail, a shadowed overhanging canopy against dark water, open for future website text. Subtle dark leaves at far upper right for framing. No letters, no text, no signage, no border, no people, no logos or UI.

**Phần đầu chung của mỗi câu lệnh tạo ảnh bìa**

Wide landscape 2.35:1 editorial artwork, individual project cover for a Vietnamese developer's portfolio. Premium tactile stylized 3D illustration, cinematic soft lighting, sophisticated studio render. Main object in the middle half of the image with generous horizontal space, full bleed, uncluttered dark setting. No labels, no titles, no logos, no watermark, no text.

**[GPA-Huan](public/cover-gpa.webp)**

A luminous blue glass graduation cap with a golden tassel floating just over two ultramarine hardcover textbooks. A branching curriculum graph with thin blue lines and small round glowing cyan nodes spreads outward from the books across the indigo blueprint background. Three-quarter isometric view, very readable silhouette, luminous highlights, fine texture, dark cobalt blue and icy cyan.

**[SemEval](public/cover-semeval.webp)**

An open antique Swedish dictionary, cream and lavender paper, seen at a three-quarter angle from a little above. From its center a delicate, floating three-dimensional network of bright lilac and magenta points connected by very fine violet lines, like semantic word embeddings emerging from the paper. A few floating translucent runic abstract fragments. Background midnight purple with lavender light and deep shadow. No legible writing.

**[Hanoi Explorer AI](public/cover-hanoi.webp)**

A beautifully crafted small scale isometric city map of Hanoi with tiny Vietnamese shop houses, trees, and jade lake with the red arched The Huc bridge, and a single emerald teal 3D map location pin hovering above it. Top-down three-quarter angle. Bright mint, deep teal and touches of warm amber window light. Dark teal background.

</details>
