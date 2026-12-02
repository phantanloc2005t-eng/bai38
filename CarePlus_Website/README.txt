CAREPLUS - WEBSITE ĐẶT LỊCH KHÁM BỆNH (HTML / CSS / JAVASCRIPT)

CÁC TỆP
- index.html : Giao diện bệnh nhân đặt lịch khám.
- admin.html : Giao diện bác sĩ/quản trị viên tra cứu và quản lý lịch hẹn.
- style.css  : Thiết kế responsive cho cả hai giao diện.
- script.js  : Kiểm tra dữ liệu, tạo mã lịch hẹn, lưu localStorage, modal thành công.
- admin.js   : Tìm kiếm/lọc, xem chi tiết, cập nhật trạng thái, xóa và xuất CSV.

CÁCH CHẠY
1. Giải nén thư mục.
2. Mở index.html bằng trình duyệt để sử dụng giao diện đặt lịch.
3. Mở admin.html bằng cùng trình duyệt để xem các lịch hẹn đã tạo.
4. Để thử: tạo một lịch hẹn ở index.html, sau đó mở admin.html.
5. Có thể chạy ổn định hơn bằng extension Live Server trong Visual Studio Code.

LƯU Ý
- Dữ liệu dùng localStorage, nên chỉ có sẵn trong cùng trình duyệt và cùng origin/địa chỉ website.
- Nếu mở hai trang trực tiếp bằng file:// thì hành vi lưu trữ có thể khác nhau tùy trình duyệt. Khuyến nghị dùng Live Server.
- Trang quản trị trong bài tập chưa có đăng nhập, phân quyền hoặc máy chủ cơ sở dữ liệu.
- Dữ liệu bệnh nhân là dữ liệu mô phỏng; không sử dụng cho hoạt động khám chữa bệnh thực tế.
- Không dùng alert() ở luồng đặt lịch; modal tùy chỉnh được sử dụng để thông báo thành công.
