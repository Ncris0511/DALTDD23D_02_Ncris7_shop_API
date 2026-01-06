const db = require("../config/db.js");
const Banner = db.Banner;
const Voucher = db.Voucher;
// 1. PHẦN BANNER (Chỉ lấy ra xem)
exports.getBanners = async (req, res) => {
  try {
    const banners = await Banner.findAll({
      where: { is_active: true }, // Chỉ lấy cái đang bật
      order: [["display_order", "ASC"]], // Sắp xếp theo thứ tự ưu tiên
    });
    res.status(200).json({ banners });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};
// 2. PHẦN VOUCHER 

exports.checkVoucher = async (req, res) => {
  try {
    const { code, order_total } = req.body; 

    // 1. Tìm voucher
    const voucher = await Voucher.findOne({
      where: { code: code },
    });

    if (!voucher) {
      return res.status(404).json({ message: "Mã giảm giá không tồn tại!" });
    }

    const now = new Date();
    
    // 2. Check hạn sử dụng
    if (voucher.start_date && now < new Date(voucher.start_date)) {
        return res.status(400).json({ message: "Mã này chưa đến đợt sử dụng!" });
    }
    if (voucher.end_date && now > new Date(voucher.end_date)) {
        return res.status(400).json({ message: "Mã giảm giá đã hết hạn!" });
    }

    // 3. Check lượt dùng
    if (voucher.usage_limit <= 0) {
      return res.status(400).json({ message: "Mã giảm giá đã hết lượt dùng!" });
    }

    // 4. Check giá trị tối thiểu
    if (Number(order_total) < Number(voucher.min_order_value)) {
      return res.status(400).json({
        message: `Đơn hàng phải tối thiểu ${Number(voucher.min_order_value).toLocaleString()}đ mới được dùng mã này!`,
      });
    }

    // 5. Tính toán tiền giảm (CHỈ CÒN TIỀN MẶT)
    // Lấy thẳng giá trị discount_value làm tiền giảm luôn
    let discount_amount = Number(voucher.discount_value);
    
    // Chặn: Nếu tiền giảm lớn hơn tiền đơn hàng thì chỉ giảm bằng tiền đơn hàng (để không bị âm)
    if (discount_amount > Number(order_total)) {
        discount_amount = Number(order_total);
    }


    // Trả về kết quả
    res.status(200).json({
      message: "Áp dụng mã thành công!",
      voucher_id: voucher.voucher_id,
      code: voucher.code,
      discount_amount: discount_amount, // Số tiền được giảm
      discount_value: voucher.discount_value // Giá trị gốc trong DB
    });

  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};