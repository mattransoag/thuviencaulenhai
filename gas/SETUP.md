# Thiết lập dữ liệu và thống kê riêng — MTTQ An Giang

## 1. Quản trị một mình chủ sở hữu
Quản trị không dùng mật khẩu hardcode trên GitHub. Trước khi có GAS, chủ tài khoản GitHub có quyền ghi repository chỉnh data/prompts.json; khách chỉ đọc. Kiểm tra Settings > Collaborators và quyền ghi của ứng dụng đã cài. Không cấp quyền ghi cho người khác nếu muốn chỉ mình anh quản trị. Sau khi có GAS, quản trị qua Google Sheets riêng tư, tuyệt đối không chia sẻ quyền chỉnh sửa. Trang web công khai chỉ đọc câu lệnh đã BẬT và gửi sự kiện thống kê ẩn danh. Không có API thêm/sửa/xóa công khai.

## 2. Cài GAS
1. Tạo Google Sheets mới, ví dụ Thư viện AI MTTQ An Giang. Giữ quyền chia sẻ Restricted.
2. Mở Extensions > Apps Script. Dán toàn bộ gas/Code.gs vào Code.gs.
3. Chọn setupOwner rồi Run; cấp quyền cho chính tài khoản của anh. Tạo ba sheet Prompts, Usage, PromptUsage.
4. Deploy > New deployment > Web app. Execute as Me, Who has access Anyone (nếu chính sách tài khoản cho phép). Sao chép URL /exec. Nếu tổ chức không cho phép công khai, không thể thống kê toàn bộ khách qua GAS này.
5. Mở config.js trên GitHub, điền gasUrl bằng URL /exec vừa nhận. adminSheetUrl có thể để trống để không công khai liên kết sheet; nếu điền thì vẫn phải giữ sheet Restricted. Commit. Thống kê tập trung bắt đầu thu thập khi khách tải phiên bản đã cấu hình.

## 3. Kho câu lệnh riêng
Mặc định website đọc data/prompts.json trên GitHub, không gọi GAS của tác giả gốc. Có 12 mẫu mới độc lập. Tác giả gốc được dẫn liên kết riêng; dữ liệu của họ chưa được nhập.
Muốn quản trị qua Sheets: tải data/prompts.csv, nhập dữ liệu vào tab Prompts (đúng cột, không lặp dòng tiêu đề). Chỉ nhập dữ liệu được quyền sử dụng. Mỗi id phải duy nhất; trạng thái BẬT mới xuất hiện; ẨN để ngừng công khai. Bật useSheetLibrary: true trong config.js khi đã kiểm tra Prompts. Nếu GAS lỗi khi đã bật kho Sheets, trang báo lỗi thay vì tự tải lại JSON, để tránh hiển thị câu lệnh đã ẩn. JSON trong repository công khai vẫn có thể được đọc trực tiếp; hãy loại bỏ nội dung không còn muốn công khai khỏi JSON (và lưu ý lịch sử Git) trước khi xuất bản.
Không đưa thông tin mật, dữ liệu cá nhân hoặc nội dung nội bộ vào JSON hoặc các hàng BẬT. Mọi nội dung JSON trên repository công khai đều đọc được, kể cả hàng ẨN.

## 4. Đọc thống kê
Usage: tổng lượt mở trang theo phiên tab, mở câu lệnh, sao chép thành công, tải TXT (khởi tạo tải), tạo câu lệnh (bấm nút), mở liên kết AI. PromptUsage: lượt mở/sao chép/tải theo mã mẫu. Dữ liệu là sự kiện ước lượng, không phải số người duy nhất; endpoint công khai có thể bị spam và chịu hạn mức GAS. Không ghi nội dung câu lệnh tùy chỉnh, tên, email, IP hoặc dữ liệu cá nhân trong sheet thống kê. Cache chống lặp eventId chỉ mang tính best-effort. Trước khi cấu hình GAS, giao diện chỉ hiển thị số đếm trên trình duyệt, không phải số toàn hệ thống.
Sau khi triển khai, kiểm thử từ trình duyệt ẩn danh và kiểm tra Usage tăng tương ứng; không coi cấu hình hoàn tất nếu chưa thử. Chủ sở hữu tự sao lưu Sheets và GitHub định kỳ.
