# L’Amour Cruise | Vịnh Hạ Long

Mở index.html để đặt thử. Mở admin.html trên cùng trình duyệt để xem và xử lý đơn. Có thể chạy python -m http.server 8080 --bind 127.0.0.1 và vào http://127.0.0.1:8080/ để dùng chung dữ liệu. Khi API trống, chỉ dùng dữ liệu giả. Đơn lưu trong trình duyệt, không gửi Telegram.

## Kết nối hệ thống thật

1. Tạo Google Sheet riêng tư, chọn Tiện ích mở rộng → Apps Script. Dán cả core.js và Server.gs vào Code.gs. Không chia sẻ quyền sửa bảng với khách. Trang Lamour được tạo tự động, không chỉnh tay hoặc sắp xếp lại các dòng.
2. Tạo bot qua @BotFather bằng /newbot. Nhắn /start cho bot từ tài khoản nhận thông báo hoặc thêm bot vào nhóm nội bộ và gửi lệnh /start. Lấy message.chat.id qua phương thức getUpdates của Telegram Bot API trong môi trường riêng tư.
3. Trong Apps Script → Cài đặt dự án → Thuộc tính tập lệnh, thêm ADMIN_KEY (mật khẩu ngẫu nhiên dài tối thiểu 24 ký tự), BOT_TOKEN và CHAT_ID. Không đưa bí mật vào GitHub. Chạy testBot và cấp quyền để kiểm tra tin TEST trong đúng nhóm.
4. Triển khai → Bản triển khai mới → Ứng dụng web. Chạy với tư cách chủ sở hữu, quyền truy cập Anyone. Sao chép URL kết thúc bằng /exec vào giữa hai dấu nháy trong config.js. Chỉ URL này được đưa lên web.
5. GitHub → Settings → Pages → Deploy from a branch → main → / (root) → Save nếu gói tài khoản hỗ trợ. Trang khách là đường dẫn gốc, quản lý là /admin.html. Giữ kho riêng tư nếu tài khoản chưa hỗ trợ Pages cho kho riêng.
6. Đăng nhập quản lý, sửa toàn bộ giá, giờ và sức chứa mẫu trước khi chia sẻ. Đặt đơn giả, kiểm tra Telegram, xác nhận rồi hủy và kiểm tra số chỗ. Nếu Telegram lỗi, đơn vẫn lưu trong bảng, kiểm tra nhật ký Apps Script. Thông báo gồm tên, điện thoại và thông tin đơn. Chỉ dùng nhóm nội bộ được phép nhận dữ liệu.

## Phạm vi

Mỗi sản phẩm có một giờ khởi hành mỗi ngày. Phòng tính một đêm. Đơn chờ giữ chỗ đến khi hủy. Chưa thu tiền hay phát hành vé lên tàu. Trước khi mở bán rộng rãi cần bổ sung chống spam, giới hạn đăng nhập, quy trình xử lý đơn quá hạn và thông báo quyền riêng tư. Kiểm thử nghiệp vụ bằng node test.cjs.
