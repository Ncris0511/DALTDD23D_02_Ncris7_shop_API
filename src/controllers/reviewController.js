const db = require("../config/db.js");
const Review = db.Review;
const Order = db.Order;
const User = db.User;

// ==================================================
// 1. VIẾT ĐÁNH GIÁ CHO ĐƠN HÀNG
// ==================================================
exports.addReview = async (req, res) => {
  try {
    const user_id = req.user.user_id;
    // Bây giờ chỉ nhận order_id, không cần product_id nữa
    const { order_id, rating, comment } = req.body;

    // 1. Kiểm tra đơn hàng có tồn tại và đúng chủ không
    const order = await Order.findOne({
      where: { order_id, user_id },
    });

    if (!order) {
      return res.status(404).json({ message: "Không tìm thấy đơn hàng của bạn!" });
    }

    // 2. Kiểm tra trạng thái (Phải giao xong mới được đánh giá)
    if (order.status !== "delivered" && order.status !== "completed") {
      return res.status(400).json({ message: "Đơn hàng phải hoàn thành mới được đánh giá!" });
    }

    // 3. Kiểm tra xem đơn này đã được đánh giá chưa (Tránh spam)
    const existingReview = await Review.findOne({
      where: { order_id }, // Tìm theo order_id là đủ vì database đã set UNIQUE
    });

    if (existingReview) {
      return res.status(400).json({ message: "Bạn đã đánh giá đơn hàng này rồi!" });
    }

    // 4. Tạo đánh giá
    const newReview = await Review.create({
      user_id,
      order_id,
      rating,
      comment,
    });

    res.status(201).json({ message: "Cảm ơn bạn đã đánh giá dịch vụ!", review: newReview });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// ==================================================
// 2. XEM ĐÁNH GIÁ CỦA 1 ĐƠN HÀNG (Để hiển thị lại)
// ==================================================
exports.getReviewByOrder = async (req, res) => {
  try {
    const { order_id } = req.params;
    const user_id = req.user.user_id;

    // Tìm review dựa trên order_id
    const review = await Review.findOne({
      where: { order_id },
      include: [
        {
            model: User,
            as: "user",
            attributes: ["full_name", "avatar_url"]
        }
      ]
    });

    if (!review) {
      return res.status(404).json({ message: "Đơn hàng này chưa có đánh giá." });
    }

    // Bảo mật: Nếu không phải Admin và không phải chủ review thì không cho xem
    // (Tùy logic bạn, nếu muốn public thì bỏ dòng check này)
    if (req.user.role !== 'admin' && review.user_id !== user_id) {
         return res.status(403).json({ message: "Bạn không có quyền xem đánh giá này" });
    }

    res.status(200).json({ review });

  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};