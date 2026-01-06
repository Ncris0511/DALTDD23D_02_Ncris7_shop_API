//Cài đặt thư viện bảo mật
//1.bcryptjs:Để mã hóa mật khẩu
//2.jsonwebtoken(JWT):Để tạo thẻ thông hành(token) sau khi đăng nhập thành công
//Lệnh tải trên terminal:npm install bcryptjs jsonwebtoken
const db = require("../config/db.js");
const bcryptjs = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = db.User;

//Đăng ký
exports.register = async (req, res) => {
  try {
    const { full_name, email, password, phone_number } = req.body;

    // Kiểm tra email
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: "Email này đã được sử dụng!" });
    }

    // Mã hóa pass
    const salt = await bcryptjs.genSalt(10);
    const hashedPassword = await bcryptjs.hash(password, salt);

    // Tạo user (Không cần auth_provider nữa)
    const newUser = await User.create({
      full_name,
      email,
      password_hash: hashedPassword,
      phone_number,
      role: "customer",
    });

    res.status(201).json({ message: "Đăng ký thành công!", user_id: newUser.user_id });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};
//Đăng nhập
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    //Tìm User theo email
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({ message: "Email không tồn tại!" });
    }

    //Kiểm tra mật khẩu (So sánh pass nhập và pass mã hóa trong db)
    const isMatch = await bcryptjs.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ message: "Mật khẩu sai!" });
    }

    //Tạo token
    const token = jwt.sign(
      { user_id: user.user_id, role: user.role }, //thông tin gói trong token
      process.env.JWT_SECRET,
      { expiresIn: "1d" } //hết hạn sau 1 ngày
    );

    res.status(200).json({
      message: "Đăng nhập thành công!",
      token: token,
      user: {
        id: user.user_id,
        name: user.full_name,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server!", error: error.message });
  }
};
//Lấy thông tin cá nhân (cần token)
exports.getProfile = async (req, res) => {
  try {
    //req.user.user_id đã được lấy từ middleware ở trên
    const user = await User.findByPk(req.user.user_id, {
      attributes: { exclude: ["password_hash"] }, //tuyệt đối kh trả về mật khẩu
    });
    if (!user) {
      return res
        .status(404)
        .json({ message: "không tìm thấy người dùng này!" });
    }
    res
      .status(200)
      .json({ message: "Lấy thông tin profile thành công!", user: user });
  } catch (error) {
    res.status(500).json({ message: "Lỗi Server!", error: error.message });
  }
};
//Đăng xuất (Logout)
exports.logout = async (req, res) => {
  try {
    // Ghi log để biết user nào vừa đăng xuất (Dành cho Admin theo dõi sau này)
    // req.user đã có nhờ middleware verifyToken
    if (req.user) {
      console.log(
        `User ID ${req.user.user_id} (${req.user.email}) đang thực hiện đăng xuất.`
      );
    }
    return res.status(200).json({
      message: "Đăng xuất thành công! Vui lòng xóa token phía client.",
      timestamp: new Date(),
    });
  } catch (error) {
    console.error("Lỗi đăng xuất:", error);
    return res
      .status(500)
      .json({ message: "Lỗi Server", error: error.message });  
  }
};
