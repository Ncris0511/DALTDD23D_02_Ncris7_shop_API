const db = require("../config/db.js");
const Review = db.Review;
const Order = db.Order;
const OrderItem = db.OrderItem;
const User = db.User;

//Viết đánh giá (Mục 28: Chỉ cho phép khi đơn đã hoàn thành)
exports.addReview = async (req, res) => {
  try {
    const user_id = req.user.user_id;
    const { product_id, order_id, rating, comment } = req.body;

    //Kiểm tra đơn hàng có tồn tại và đúng là của người này không
    const order = await Order.findOne({
      where: { order_id, user_id },
    });

    if (!order) {
      return res
        .status(404)
        .json({ message: "Không tìm thấy đơn hàng của bạn!" });
    }

    //Kiểm tra trạng thái đơn (Phải là 'delivered' mới được đánh giá)
    if (order.status !== "delivered" && order.status !== "completed") {
      return res
        .status(400)
        .json({ message: "Bạn chỉ được đánh giá khi đã nhận được hàng!" });
    }

    //Kiểm tra xem trong đơn hàng đó có sản phẩm này không
    const isProductInOrder = await OrderItem.findOne({
      where: { order_id, product_id },
    });

    if (!isProductInOrder) {
      return res
        .status(400)
        .json({ message: "Sản phẩm này không có trong đơn hàng của bạn!" });
    }

    //Kiểm tra xem đã đánh giá chưa (Tránh spam)
    const existingReview = await Review.findOne({
      where: { order_id, product_id },
    });

    if (existingReview) {
      return res
        .status(400)
        .json({ message: "Bạn đã đánh giá sản phẩm này rồi!" });
    }

    //Tạo đánh giá
    const newReview = await Review.create({
      user_id,
      product_id,
      order_id,
      rating,
      comment,
    });

    res
      .status(201)
      .json({ message: "Cảm ơn bạn đã đánh giá!", review: newReview });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

//Xem đánh giá của 1 sản phẩm (Mục 12)
exports.getProductReviews = async (req, res) => {
  try {
    const { product_id } = req.params;

    const reviews = await Review.findAll({
      where: { product_id },
      include: [
        {
          model: User,
          as: "user",
          attributes: ["full_name", "avatar_url"], // Lấy tên và ảnh người review
        },
      ],
      order: [["created_at", "DESC"]], // Review mới nhất lên đầu
    });

    res.status(200).json({ reviews });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};
