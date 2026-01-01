//Cài đặt thư viện bảo mật
//1.bcryptjs:Để mã hóa mật khẩu
//2.jsonwebtoken(JWT):Để tạo thẻ thông hành(token) sau khi đăng nhập thành công
//Lệnh tải trên terminal:npm install bcryptjs jsonwebtoken
const db = require("../config/db.js");
const bcryptjs = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const axios = require("axios");
const User = db.User;

//Đăng ký
exports.register = async (req, res) => {
  try {
    const { full_name, email, password, phone_number } = req.body;

    //Kiểm tra email đã tồn tại chưa
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: "Email này đã được sử dụng!" });
    }

    //Mã hóa mật khẩu
    const salt = await bcryptjs.genSalt(10);
    const hashedPassword = await bcryptjs.hash(password, salt);

    //Tạo user mới
    const newUser = await User.create({
      full_name,
      email,
      password_hash: hashedPassword, //Lưu mật khẩu đã mã hóa
      phone_number,
      role: "customer",
      auth_provider: "local",
    });
    res
      .status(201)
      .json({ message: "Đăng ký thành công!", user_id: newUser.user_id });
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

//Cài đặt thư viện xác thực token từ google và gọi api facebook
//npm install google-auth-library axois

//login bằng google
exports.loginGoogle = async (req, res) => {
  try {
    const { idToken } = req.body; //app gửi token lên
    const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

    //xác thực token với google
    const ticket = await client.verifyIdToken({
      idToken: idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();

    //Lấy thông tin từ google
    const { email, name, sub } = payload; //sub là id riêng của user

    //Tim user đã tồn tại chưa
    let user = await User.findOne({
      where: {
        [db.Sequelize.Op.or]: [{ social_id: sub }, { email: email }],
      },
    });

    if (!user) {
      user = await User.create({
        full_name: name,
        email: email,
        phone_number: "", //gg kh trả về sdt mặc định
        role: "customer",
        auth_provider: "google",
        social_id: sub,
      });
    } else {
      //nếu có rồi nhưng chưa có social_id,cập nhật lại
      if (!user.social_id) {
        user.social_id = sub;
        user.auth_provider = "google";
        await user.save();
      }
    }
    //Tạo token hệ thống
    const token = jwt.sign(
      { user_id: user.user_id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );
    res.status(200).json({
      message: "Đăng nhập Google thành công!",
      token,
      user: {
        id: user.user_id,
        name: user.full_name,
        role: user.role,
        avatar: user.avartar_url,
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(400).json({ message: "Token google không hợp lệ!" });
  }
};
//Đăng nhập bằng facebook
exports.loginFacebook = async (req, res) => {
  try {
    const { accessToken } = req.body; //app gửi accessToken lên

    //Gọi sang facebook để lấy thông tin user
    const url = `https://graph.facebook.com/me?fields=id,name,email&access_token=${accessToken}`;
    const response = await axios.get(url);
    const { id, email, name } = response.data;

    //Có trường hợp FB không trả về email vì user đăng ký bằng sdt
    //Nên dùng id để ktra user tồn tại chưa
    let user = await User.findOne({ where: { social_id: id } });
    if (!user && email) {
      //Nếu tìm id của facebook kh thấy thì tim theo email tránh tạo 2 acc
      user = await User.findOne({ where: { email } });
    }

    if (!user) {
      user = await User.create({
        full_name: name,
        email: email || `${id}@facebook.com`, //Nếu kh có email thì tạo email giả
        role: "customer",
        auth_provider: "facebook",
        social_id: id,
      });
    } else {
      //cập nhật lại id nếu trùng email cũ
      if (!user.social_id) {
        user.social_id = id;
        (user.auth_provider = "facebook"), await user.save();
      }
    }

    //Tạo token
    const token = jwt.sign(
      { user_id: user.user_id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );
    res.status(200).json({
      message: "Đăng nhập facebook thành công!",
      token,
      user: {
        id: user.user_id,
        name: user.full_name,
        role: user.role,
      },
    });
  } catch (error) {
    //Nếu lỗi do axios(gọi sang fb thất bại) nó sẽ có error.response
    if (error.response) {
      console.error("Lỗi từ facebook:", error.response.data);
    } else {
      console.error("Lỗi Server:", error.message);
    }
    res
      .status(400)
      .json({ message: "Đăng nhập Facebook thất bại", error: error.message });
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
