//Import các gói cần thiết
const { Sequelize, DataTypes } = require("sequelize");
require("dotenv").config();
//Cấu hình kết nối database(sequelize)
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
        encrypt: false, // QUAN TRỌNG
        trustServerCertificate: true, // QUAN TRỌNG
      },
    },
    logging: false,
  }
);
//Import và khởi tạo model từ thư mục models
//tạo đối tượng 'db' để chứa mọi thứ
const db = {};
db.Sequelize = Sequelize; //Gói Sequelize
db.sequelize = sequelize; //Phiên bản kết nối (instance)
//Nạp các file model (Mỗi file là một hàm)
db.User = require("../models/User.js")(sequelize, DataTypes);
db.UserAddress = require("../models/UserAddress.js")(sequelize, DataTypes);
db.Category = require("../models/Category.js")(sequelize, DataTypes);
db.Product = require("../models/Product.js")(sequelize, DataTypes);
db.ProductVariant = require("../models/ProductVariant.js")(
  sequelize,
  DataTypes
);
db.Banner = require("../models/Banner.js")(sequelize, DataTypes);
db.Voucher = require("../models/Voucher.js")(sequelize, DataTypes);
db.Order = require("../models/Order.js")(sequelize, DataTypes);
db.OrderItem = require("../models/OrderItem.js")(sequelize, DataTypes);
db.CartItem = require("../models/CartItem.js")(sequelize, DataTypes);
db.Review = require("../models/Review.js")(sequelize, DataTypes);
db.Wishlist = require("../models/Wishlist.js")(sequelize, DataTypes);
//Định nghĩa mối quan hệ join
//Users - UserAdresses
db.User.hasMany(db.UserAddress, {
  foreignKey: "user_id",
  as: "addresses",
});
db.UserAddress.belongsTo(db.User, {
  foreignKey: "user_id",
  as: "user",
});
//Categories - Products
db.Category.hasMany(db.Product, {
  foreignKey: "category_id",
  as: "products",
});
db.Product.belongsTo(db.Category, {
  foreignKey: "category_id",
  as: "category",
});
db.Category.hasMany(db.Category, {
  foreignKey: "parent_id",
  as: "children", // Để lấy danh mục con
});
db.Category.belongsTo(db.Category, {
  foreignKey: "parent_id",
  as: "parent", // Để lấy danh mục cha
});
//Products-ProductVariants
db.Product.hasMany(db.ProductVariant, {
  foreignKey: "product_id",
  as: "variants",
});
db.ProductVariant.belongsTo(db.Product, {
  foreignKey: "product_id",
  as: "product",
});
//Order
db.Order.belongsTo(db.User, {
  foreignKey: "user_id",
  as: "user",
});
db.User.hasMany(db.Order, {
  foreignKey: "user_id",
  as: "orders",
});
//OrderItem
db.OrderItem.belongsTo(db.Order, {
  foreignKey: "order_id",
  as: "order",
});
db.Order.hasMany(db.OrderItem, {
  foreignKey: "order_id",
  as: "items",
});
db.OrderItem.belongsTo(db.Product, {
  foreignKey: "product_id",
  as: "product",
});
db.OrderItem.belongsTo(db.ProductVariant, {
  foreignKey: "variant_id",
  as: "variant",
});
//CartItem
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
//Review
db.Review.belongsTo(db.User, {
  foreignKey: "user_id",
  as: "user",
});
db.User.hasMany(db.Review, {
  foreignKey: "user_id",
  as: "reviews",
});
db.Review.belongsTo(db.Product, {
  foreignKey: "product_id",
  as: "product",
});
db.Product.hasMany(db.Review, {
  foreignKey: "product_id",
  as: "reviews",
});
//Thiết lập mối quan hệ (Để tí nữa lấy được ảnh, tên giày)
db.Wishlist.belongsTo(db.Product, { foreignKey: "product_id", as: "product" });
db.Product.hasMany(db.Wishlist, { foreignKey: "product_id" });

db.Wishlist.belongsTo(db.User, { foreignKey: "user_id", as: "user" });
db.User.hasMany(db.Wishlist, { foreignKey: "user_id" });

//Xuất tất cả ra ngoài
module.exports = db;
