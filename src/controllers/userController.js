const db = require("../config/db.js");
const User = db.User;
const bcrypt = require("bcryptjs");

// Xem thông tin cá nhân
exports.getMyProfile = async (req, res) => {
  try {
    const user_id = req.user.user_id;
    // Tìm user nhưng không trả về mật khẩu
    const user = await User.findByPk(user_id, {
      attributes: { exclude: ["password_hash"] },
    });
    if (!user)
      return res.status(404).json({ message: "Không tìm thấy người dùng" });
    res.status(200).json({ user });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// Cập nhật thông tin
exports.updateProfile = async (req, res) => {
  try {
    const user_id = req.user.user_id;
    const { full_name, phone_number, avatar_url } = req.body;
    
    const user = await User.findByPk(user_id);
    if (!user) return res.status(404).json({ message: "User không tồn tại" });
    
    // Cập nhật những trường được gửi lên
    if (full_name) user.full_name = full_name;
    if (phone_number) user.phone_number = phone_number;
    if (avatar_url) user.avatar_url = avatar_url;
    
    await user.save();
    res.status(200).json({ message: "Cập nhật hồ sơ thành công!", user });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// Đổi mật khẩu
exports.changePassword = async (req, res) => {
  try {
    // [SỬA LỖI QUAN TRỌNG]: req.user chứ không phải req.use
    const user_id = req.user.user_id; 
    const { old_password, new_password } = req.body;

    // Bắt buộc phải gửi 2 trường
    if (!old_password || !new_password) {
      return res
        .status(400)
        .json({ message: "Vui lòng nhập mật khẩu cũ và mật khẩu mới" });
    }

    const user = await User.findByPk(user_id);
    // [THÊM]: Check lỡ may user bị xóa giữa chừng
    if (!user) {
        return res.status(404).json({ message: "User không tồn tại" });
    }

    // Kiểm tra mật khẩu cũ có đúng không
    const isMatch = await bcrypt.compare(old_password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ message: "Mật khẩu cũ không chính xác" });
    }

    // Mã hóa mật khẩu mới
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(new_password, salt);

    // Lưu vào db
    user.password_hash = hashedPassword;
    await user.save();
    res.status(200).json({ message: "Đổi mật khẩu thành công!" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};