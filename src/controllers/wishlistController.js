const db = require("../config/db.js");
const Wishlist = db.Wishlist;
const Product = db.Product;

//Thêm / Xóa yêu thích
exports.toggleWishlist = async (req, res) => {
  try {
    const user_id = req.user.user_id; // Lấy ID người dùng
    const { product_id } = req.body; // Lấy ID sản phẩm muốn tim

    // Kiểm tra xem đã tim chưa?
    const existingItem = await Wishlist.findOne({
      where: { user_id, product_id },
    });

    if (existingItem) {
      // Nếu có rồi -> Xóa đi (Bỏ tim)
      await existingItem.destroy();
      return res
        .status(200)
        .json({ message: "Đã bỏ yêu thích!", is_liked: false });
    } else {
      // Nếu chưa có -> Thêm mới (Thả tim)
      await Wishlist.create({ user_id, product_id });
      return res
        .status(201)
        .json({ message: "Đã thêm vào yêu thích!", is_liked: true });
    }
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

//Xem danh sách yêu thích
exports.getMyWishlist = async (req, res) => {
  try {
    const user_id = req.user.user_id;

    const wishlist = await Wishlist.findAll({
      where: { user_id },
      include: [
        {
          model: Product,
          as: "product", // Phải khớp với alias trong db.js
          attributes: [
            "product_id",
            "name",
            "price",
            "sale_price",
            "thumbnail_url",
          ],
        },
      ],
      order: [["created_at", "DESC"]], // Món mới tim hiện lên đầu
    });

    res.status(200).json({ wishlist });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};
