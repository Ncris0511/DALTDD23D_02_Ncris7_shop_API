//import các công cụ
//Thư viện nodemon là thư viện sẽ tự động restart server môi khi lưu file
//lệnh tải:npm install -g nodemon nếu kh được thì phải dùng quyền admin
//sudo npm install -g nodemon

const express = require("express");
const cors = require("cors");
require("dotenv").config(); //Để đọc fiel .env
//import file kết nối db
const { sequelize } = require("./config/db.js");

//import các file routes
const authRoutes = require("./routes/authRoutes.js");
const categoryRoutes = require("./routes/categoryRoutes.js");
const productRoutes = require("./routes/productRoutes.js");
const cartRoutes = require("./routes/cartRoutes.js");
const addressRoutes = require("./routes/addressRoutes.js");
const orderRoutes = require("./routes/orderRoutes.js");
const userRoutes = require("./routes/userRoutes.js");
const wishlistRoutes = require("./routes/wishlistRoutes.js");
const marketingRoutes = require("./routes/marketingRoutes.js");
const reviewRoutes = require("./routes/reviewRoutes.js");
//Khởi tạo ứng dụng express
const app = express();
const port = process.env.PORT;

//Cài đặt trung gian
app.use(cors()); //cho phép flutter gọi API
app.use(express.json()); //Giúp server hiểu đc dữ liệu json

//kết nối các routes với app
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/carts", cartRoutes);
app.use("/api/addresses", addressRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/users", userRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/marketing", marketingRoutes);
app.use("/api/reviews", reviewRoutes);

//API gốc để ktra server
app.get("/", (req, res) => {
  res.send("CHÀO MỪNG ĐẾN VỚI API MÁY CHỦ NCRIS7 SHOP!");
});

//Hàm kiểm tra kết nối với database
async function testDatabaseConnection() {
  try {
    //Kiểm tra kết nối
    await sequelize.authenticate();
    console.log("KẾT NỐI DATABASE THÀNH CÔNG");
    //Đồng bộ model
    await sequelize.sync({ force: false });
    console.log("ĐÃ ĐỒNG BỘ BẲNG TRONG DATABASE");
  } catch (error) {
    console.error("KHÔNG THỂ KẾT NỐI DATABASE:", error.message);
  }
}
//Khởi động máy chủ
app.listen(port, () => {
  console.log(`Server đang chạy tại http://localhost:${port}`);
  testDatabaseConnection();
});
