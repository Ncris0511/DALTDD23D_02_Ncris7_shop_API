const jwt = require("jsonwebtoken");

const verifyIdToken = (req, res, next) => {
  //lấy token từ header gửi lên dạng (Bearer<token>)
  const authHeader = req.header("Authorization");
  const token = authHeader && authHeader.split(" ")[1];

  //Nếu kh có token thì đuổi về
  if (!token) {
    return res
      .status(401)
      .json({ message: "Bạn chưa đăng nhập(thiếu token)!" });
  }
  try {
    //Giả mã token xem có đúng của server kh
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    //Nếu đúng gắn thông tin user vào biến req để dùng ở bước sau
    req.user = decoded;
    next(); //cho phép đi tiếp vào controller
  } catch (error) {
    //Nếu token sai hoặc hết hạn thì chặn lại
    return res
      .status(403)
      .json({ message: "Toke không hợp lệ hoặc đã hết hạn!" });
  }
};
//Kiểm tra quyền admin
const verifyAdmin = (req, res, next) => {
  //verifyToken đã chạy trước nên ta có req.user
  if (req.user.role == "admin") {
    next();
  } else {
    return res
      .status(403)
      .json({ messgae: "Bạn không có quyền làm việc này!" });
  }
};
module.exports = { verifyIdToken, verifyAdmin };
