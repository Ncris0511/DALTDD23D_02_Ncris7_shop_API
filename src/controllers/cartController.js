const db = require("../config/db.js");
const CartItem = db.CartItem;
const Product = db.Product;
const ProductVariant = db.ProductVariant;

// 1. Thêm vào giỏ hàng
exports.addToCart = async (req, res) => {
  try {
    const user_id = req.user.user_id;
    const { product_id, variant_id, quantity } = req.body;

    // BƯỚC 1: Kiểm tra xem size/màu có tồn tại không
    // (Lưu ý: findByPk chỉ truyền ID, không truyền object)
    const variant = await ProductVariant.findByPk(variant_id);
    if (!variant) {
      return res.status(404).json({ message: "Sản phẩm / Size không tồn tại!" });
    }

    // BƯỚC 2: Kiểm tra xem sản phẩm đã có trong giỏ của User này chưa
    // (Tìm trực tiếp theo user_id)
    let cartItem = await CartItem.findOne({
      where: { 
        user_id: user_id, 
        product_id: product_id, 
        variant_id: variant_id 
      },
    });

    if (cartItem) {
      // Nếu có rồi -> Cộng dồn số lượng
      cartItem.quantity = parseInt(cartItem.quantity) + parseInt(quantity);
      await cartItem.save();
    } else {
      // Nếu chưa có -> Tạo mới
      // LƯU Ý QUAN TRỌNG: Phải dùng CartItem (Model) viết hoa chữ cái đầu
      // Code cũ bạn viết cartItem.create (viết thường) nên bị lỗi "is not a function"
      cartItem = await CartItem.create({
        user_id: user_id,
        product_id: product_id,
        variant_id: variant_id,
        quantity: quantity,
      });
    }

    res.status(200).json({ message: "Đã thêm vào giỏ hàng thành công!", cartItem });

  } catch (error) {
    console.error("Lỗi AddToCart:", error);
    res.status(500).json({ message: "Lỗi Server", error: error.message });
  }
};

// 2. Xem giỏ hàng
exports.getCart = async (req, res) => {
  try {
    const user_id = req.user.user_id;

    // Lấy tất cả item theo user_id
    const cartItems = await CartItem.findAll({
      where: { user_id: user_id },
      include: [
        {
          model: Product,
          as: "product", // Đảm bảo bên model CartItem bạn đã khai báo alias này
          attributes: ["name", "thumbnail_url", "price", "sale_price"],
        },
        {
          model: ProductVariant,
          as: "variant", // Đảm bảo bên model CartItem bạn đã khai báo alias này
          attributes: ["size", "color", "stock_quantity"],
        },
      ],
    });

    res.status(200).json({ cartItem: cartItems });
  } catch (error) {
    console.error("Lỗi GetCart:", error);
    res.status(500).json({ message: "Lỗi Server", error: error.message });
  }
};

// 3. Cập nhật số lượng (Code này giữ nguyên vì logic ok)
exports.updateCartItem = async (req, res) => {
  try {
    const { id } = req.params; // ID của dòng trong bảng CartItem
    const { quantity } = req.body;

    const item = await CartItem.findByPk(id);
    
    if (!item) {
      return res.status(404).json({ message: "Không tìm thấy item" });
    }

    // Kiểm tra xem item này có đúng là của user đang đăng nhập không (bảo mật)
    if (item.user_id !== req.user.user_id) {
         return res.status(403).json({ message: "Bạn không có quyền sửa giỏ hàng người khác" });
    }

    if (quantity <= 0) {
      await item.destroy();
    } else {
      item.quantity = quantity;
      await item.save();
    }
    res.status(200).json({ message: "Đã cập nhật giỏ hàng!", item });
  } catch (error) {
    res.status(500).json({ message: "Lỗi Server", error: error.message });
  }
};

// 4. Xóa khỏi giỏ hàng
exports.deleteCartItem = async (req, res) => {
  try {
    const { id } = req.params;
    
    const item = await CartItem.findByPk(id);
    if (!item) {
        return res.status(404).json({ message: "Item không tồn tại" });
    }

    if (item.user_id !== req.user.user_id) {
        return res.status(403).json({ message: "Bạn không có quyền xóa item này" });
   }

    await item.destroy();
    res.status(200).json({ message: "Xóa khỏi giỏ hàng thành công" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi Server", error: error.message });
  }
};