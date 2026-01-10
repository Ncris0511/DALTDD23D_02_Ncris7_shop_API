const db = require("../config/db.js");
const Review = db.Review;
const Order = db.Order;
const OrderItem = db.OrderItem;
const ProductVariant = db.ProductVariant;
const User = db.User;

exports.addReview = async (req, res) => {
  try {
    const user_id = req.user.user_id;
    const { product_id, rating, comment, order_id, variant_id } = req.body;

    const order = await Order.findOne({
      where: { order_id, user_id },
    });

    if (!order) {
      return res.status(404).json({ message: "Không tìm thấy đơn hàng!" });
    }

    if (order.status !== "delivered" && order.status !== "completed") {
      return res
        .status(400)
        .json({ message: "Đơn hàng phải hoàn thành mới được đánh giá!" });
    }


    if (variant_id) {
      const orderItem = await OrderItem.findOne({
        where: {
          order_id: order_id,
          variant_id: variant_id,
        },
      });
      if (!orderItem) {
        return res
          .status(400)
          .json({
            message: "Bạn không mua phân loại hàng này trong đơn hàng!",
          });
      }
    }

    const whereClause = { order_id, product_id };
    if (variant_id) {
      whereClause.variant_id = variant_id;
    }

    const existingReview = await Review.findOne({
      where: whereClause,
    });

    if (existingReview) {
      return res
        .status(400)
        .json({ message: "Bạn đã đánh giá sản phẩm (màu/size) này rồi!" });
    }

    // 4. Tạo đánh giá (Lưu cả variant_id)
    const newReview = await Review.create({
      user_id,
      order_id,
      product_id,
      variant_id: variant_id || null, // Lưu biến thể vào DB
      rating,
      comment,
    });

    res
      .status(201)
      .json({ message: "Đánh giá thành công!", review: newReview });
  } catch (error) {
    console.error("Lỗi AddReview:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

exports.getReviewsByProduct = async (req, res) => {
  try {
    const { product_id } = req.params;

    const reviews = await Review.findAll({
      where: { product_id },
      include: [
        {
          model: User,
          as: "user",
          attributes: ["full_name", "avatar_url"],
        },
        {
          model: ProductVariant,
          as: "variant", // Đảm bảo trong index.js models đã có quan hệ này (Review belongsTo ProductVariant)
          attributes: ["color", "size"],
        },
      ],
      order: [["created_at", "DESC"]],
    });

    res.status(200).json({ reviews });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};
