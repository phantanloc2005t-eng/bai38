CAREPLUS - GIAO DIỆN 1 + GIAO DIỆN 2

TỆP
- index.html: Giao diện bệnh nhân đặt lịch khám (giữ lại từ dự án CarePlus).
- script.js: Validation, sinh mã lịch hẹn, modal thành công và lưu localStorage.
- admin.html: Giao diện tra cứu/quản lý lịch hẹn mới.
- admin.js: Tìm kiếm theo mã/số điện thoại, đổi trạng thái, sắp xếp ngày, thống kê và đồng bộ storage.
- style.css: CSS giao diện CarePlus gốc + phần CSS bổ sung cho admin.

CÁCH CHẠY
1. Giải nén toàn bộ tệp vào cùng một thư mục.
2. Mở thư mục bằng VS Code.
3. Chạy index.html bằng Live Server.
4. Đặt lịch thử ở trang chủ.
5. Vào admin.html bằng cùng địa chỉ Live Server để xem và quản lý lịch hẹn.

LƯU Ý TÍCH HỢP
- Giao diện 1 và giao diện 2 cùng dùng localStorage key: careplus_appointments.
- Mỗi lịch có các trường tương thích: code, name, phone, email, department, visitDate, visitTime, symptoms, status, createdAt.
- Khi đổi trạng thái trên trang admin, mảng lịch hẹn được ghi lại vào localStorage.
- Sắp xếp dựa trên visitDate theo định dạng YYYY-MM-DD.
- Để đồng bộ giữa các tab, trình duyệt sẽ phát sự kiện storage sang tab còn lại. Nếu đang mở admin ở cùng tab thì nhấn Làm mới khi cần.
- Dữ liệu localStorage không được đồng bộ giữa các thiết bị/trình duyệt khác nhau. Đây là bài tập frontend, chưa có backend hoặc đăng nhập.
