// Import các gói cần thiết
const { Sequelize, DataTypes } = require("sequelize");
require("dotenv").config();

// Cấu hình kết nối database (sequelize)
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT),
    dialect: "mssql",
    dialectOptions: {
      options: {
        encrypt: false,
        trustServerCertificate: true,
      },
    },
    logging: false,
  }
);

// Tạo đối tượng 'db' để chứa mọi thứ
const db = {};
db.Sequelize = Sequelize;
db.sequelize = sequelize;

// Nạp các file model
db.User = require("../models/User.js")(sequelize, DataTypes);
db.UserAddress = require("../models/UserAddress.js")(sequelize, DataTypes);
db.Category = require("../models/Category.js")(sequelize, DataTypes);
db.Product = require("../models/Product.js")(sequelize, DataTypes);
db.ProductVariant = require("../models/ProductVariant.js")(sequelize, DataTypes);
db.Banner = require("../models/Banner.js")(sequelize, DataTypes);
db.Voucher = require("../models/Voucher.js")(sequelize, DataTypes);
db.Order = require("../models/Order.js")(sequelize, DataTypes);
db.OrderItem = require("../models/OrderItem.js")(sequelize, DataTypes);
db.CartItem = require("../models/CartItem.js")(sequelize, DataTypes);
db.Review = require("../models/Review.js")(sequelize, DataTypes);
db.Wishlist = require("../models/Wishlist.js")(sequelize, DataTypes);

// ==================================================
// ĐỊNH NGHĨA MỐI QUAN HỆ (RELATIONSHIPS)
// ==================================================

// 1. Users - UserAddresses
db.User.hasMany(db.UserAddress, {
  foreignKey: "user_id",
  as: "addresses",
});
db.UserAddress.belongsTo(db.User, {
  foreignKey: "user_id",
  as: "user",
});

// 2. Categories - Products
db.Category.hasMany(db.Product, {
  foreignKey: "category_id",
  as: "products",
});
db.Product.belongsTo(db.Category, {
  foreignKey: "category_id",
  as: "category",
});
// Đệ quy danh mục (Cha - Con)
db.Category.hasMany(db.Category, {
  foreignKey: "parent_id",
  as: "children",
});
db.Category.belongsTo(db.Category, {
  foreignKey: "parent_id",
  as: "parent",
});

// 3. Products - ProductVariants
db.Product.hasMany(db.ProductVariant, {
  foreignKey: "product_id",
  as: "variants",
});
db.ProductVariant.belongsTo(db.Product, {
  foreignKey: "product_id",
  as: "product",
});

// 4. Order - User & Voucher [MỚI CẬP NHẬT]
db.Order.belongsTo(db.User, {
  foreignKey: "user_id",
  as: "user",
});
db.User.hasMany(db.Order, {
  foreignKey: "user_id",
  as: "orders",
});
// Thêm quan hệ với Voucher
db.Order.belongsTo(db.Voucher, {
  foreignKey: "voucher_id",
  as: "voucher",
});
db.Voucher.hasMany(db.Order, {
  foreignKey: "voucher_id",
  as: "orders",
});

// 5. OrderItem [MỚI CẬP NHẬT]
db.OrderItem.belongsTo(db.Order, {
  foreignKey: "order_id",
  as: "order",
});
db.Order.hasMany(db.OrderItem, {
  foreignKey: "order_id",
  as: "items",
});

// QUAN TRỌNG: Đã xóa quan hệ OrderItem - Product vì trong bảng OrderItem không còn cột product_id
// Chỉ giữ lại quan hệ với Variant
db.OrderItem.belongsTo(db.ProductVariant, {
  foreignKey: "variant_id",
  as: "variant",
});
// (Không cần db.ProductVariant.hasMany OrderItem trừ khi cần thống kê ngược)

// 6. CartItem (Giỏ hàng vẫn giữ nguyên vì logic thêm vào giỏ vẫn cần Product)
db.CartItem.belongsTo(db.User, {
  foreignKey: "user_id",
  as: "user",
});
db.User.hasMany(db.CartItem, {
  foreignKey: "user_id",
  as: "cartitems",
});
db.CartItem.belongsTo(db.Product, {
  foreignKey: "product_id",
  as: "product",
});
db.CartItem.belongsTo(db.ProductVariant, {
  foreignKey: "variant_id",
  as: "variant",
});

// 7. Review [MỚI CẬP NHẬT - Đánh giá theo Đơn hàng]
db.Review.belongsTo(db.User, {
  foreignKey: "user_id",
  as: "user",
});
db.User.hasMany(db.Review, {
  foreignKey: "user_id",
  as: "reviews",
});

// Sửa: Review thuộc về Order (Không còn thuộc về Product nữa)
db.Review.belongsTo(db.Order, {
  foreignKey: "order_id",
  as: "order",
});
db.Order.hasOne(db.Review, { // Dùng hasOne vì mỗi đơn chỉ có 1 review
  foreignKey: "order_id",
  as: "review",
});

// 8. Wishlist
db.Wishlist.belongsTo(db.Product, { foreignKey: "product_id", as: "product" });
db.Product.hasMany(db.Wishlist, { foreignKey: "product_id" });

db.Wishlist.belongsTo(db.User, { foreignKey: "user_id", as: "user" });
db.User.hasMany(db.Wishlist, { foreignKey: "user_id" });

// Xuất tất cả ra ngoài
module.exports = db;