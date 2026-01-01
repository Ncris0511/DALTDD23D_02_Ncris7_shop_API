const db = require("../config/db.js");
const Banner = db.Banner;
const Voucher = db.Voucher;

//PHẦN BANNER

//Lấy danh sách Banner (Cho trang chủ)
exports.getBanners = async (req, res) => {
  try {
    const banners = await Banner.findAll({
      where: { is_active: true }, // Chỉ lấy cái đang bật
    });
    res.status(200).json({ banners });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

//Thêm Banner mới (Admin)
exports.createBanner = async (req, res) => {
  try {
    const { image_url, title } = req.body;
    const newBanner = await Banner.create({ image_url, title });
    res
      .status(201)
      .json({ message: "Thêm banner thành công!", banner: newBanner });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

//PHẦN VOUCHER

//Tạo Voucher mới (Admin)
exports.createVoucher = async (req, res) => {
  try {
    const {
      code,
      discount_amount,
      discount_value,
      min_order_value,
      expiration_date,
      usage_limit,
    } = req.body;

    const newVoucher = await Voucher.create({
      code: code.toUpperCase(), // Tự động viết hoa
      discount_amount,
      discount_value,
      min_order_value,
      expiration_date,
      usage_limit,
    });

    res
      .status(201)
      .json({ message: "Tạo mã giảm giá thành công!", voucher: newVoucher });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

//Kiểm tra Voucher (Dùng lúc khách nhập mã ở màn hình Thanh toán)
exports.checkVoucher = async (req, res) => {
  try {
    const { code, order_total } = req.body; // order_total: Tổng tiền đơn hàng hiện tại

    const voucher = await Voucher.findOne({
      where: { code: code.toUpperCase() },
    });

    // Các bước kiểm tra hợp lệ
    if (!voucher) {
      return res.status(404).json({ message: "Mã giảm giá không tồn tại!" });
    }
    if (new Date() > new Date(voucher.expiration_date)) {
      return res.status(400).json({ message: "Mã giảm giá đã hết hạn!" });
    }
    if (voucher.used_count >= voucher.usage_limit) {
      return res.status(400).json({ message: "Mã giảm giá đã hết lượt dùng!" });
    }
    if (order_total < voucher.min_order_value) {
      return res.status(400).json({
        message: `Đơn hàng phải tối thiểu ${voucher.min_order_value}đ mới được dùng mã này!`,
      });
    }

    // Nếu OK hết -> Trả về số tiền được giảm
    res.status(200).json({
      message: "Áp dụng mã thành công!",
      discount_amount: voucher.discount_amount,
    });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};
