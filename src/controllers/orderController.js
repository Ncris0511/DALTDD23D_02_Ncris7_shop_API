const db = require("../config/db.js");
const Order = db.Order;
const OrderItem = db.OrderItem;
const CartItem = db.CartItem;
const Product = db.Product;
const ProductVariant = db.ProductVariant;
const UserAddress = db.UserAddress;
const Voucher = db.Voucher; // Đừng quên import Voucher

const SHIPPING_FEE_DEFAULT = 30000;

// ==========================================
// 1. TẠO ĐƠN HÀNG (Mua từ Giỏ hàng)
// ==========================================
exports.createOrder = async (req, res) => {
  try {
    const user_id = req.user.user_id;
    const { address_id, payment_method, note, voucher_code } = req.body;

    // --- BƯỚC 1: LẤY GIỎ HÀNG & ĐỊA CHỈ ---
    const cartItems = await CartItem.findAll({
      where: { user_id },
      include: [
        { model: Product, as: "product" },
        { model: ProductVariant, as: "variant" },
      ],
    });

    if (!cartItems || cartItems.length === 0) {
      return res.status(400).json({ message: "Giỏ hàng đang trống!" });
    }

    const address = await UserAddress.findByPk(address_id);
    if (!address) return res.status(404).json({ message: "Địa chỉ không hợp lệ!" });
    
    const fullAddress = `${address.recipient_name}, ${address.phone_number}, ${address.address_line}, ${address.city}`;

    // --- BƯỚC 2: TÍNH TỔNG TIỀN HÀNG (Tạm tính) ---
    let total_amount = 0;
    
    for (const item of cartItems) {
        if (item.variant.stock_quantity < item.quantity) {
             return res.status(400).json({ message: `Hết hàng món: ${item.product.name}` });
        }
        let price = item.product.sale_price || item.product.price;
        total_amount += Number(price) * item.quantity;
    }

    // --- BƯỚC 3: CHECK VOUCHER ---
    let voucher_id = null;
    let discount_amount = 0;

    if (voucher_code) {
        const voucher = await Voucher.findOne({ where: { code: voucher_code } });
        
        if (!voucher) {
            return res.status(400).json({ message: "Mã giảm giá không tồn tại!" });
        }

        const now = new Date();
        // Check hạn sử dụng
        if (now < new Date(voucher.start_date)) {
            return res.status(400).json({ message: "Mã giảm giá chưa đến đợt sử dụng!" });
        }
        if (now > new Date(voucher.end_date)) {
            return res.status(400).json({ message: "Mã giảm giá đã hết hạn!" });
        }
        // Check lượt dùng
        if (voucher.usage_limit <= 0) {
            return res.status(400).json({ message: "Mã giảm giá đã hết lượt dùng!" });
        }
        // Check giá trị tối thiểu
        if (total_amount < Number(voucher.min_order_value)) {
            return res.status(400).json({ message: `Đơn hàng phải tối thiểu ${Number(voucher.min_order_value).toLocaleString()}đ để dùng mã này!` });
        }

        // Tính tiền giảm
        if (voucher.discount_type === 'percent') {
            discount_amount = total_amount * (Number(voucher.discount_value) / 100);
        } else {
            discount_amount = Number(voucher.discount_value);
        }

        if (discount_amount > total_amount) discount_amount = total_amount; // Không giảm quá tiền hàng
        voucher_id = voucher.voucher_id;
    }

    // --- BƯỚC 4: TẠO ORDER ---
    const final_amount = Math.max(0, total_amount + SHIPPING_FEE_DEFAULT - discount_amount);

    const newOrder = await Order.create({
      user_id,
      voucher_id, 
      status: "pending",
      payment_method: payment_method || "COD",
      payment_status: (payment_method === "VNPAY" || payment_method === "MOMO") ? "paid" : "unpaid",
      payment_date: (payment_method === "VNPAY" || payment_method === "MOMO") ? new Date() : null,
      shipping_address: fullAddress,
      total_amount,
      shipping_fee: SHIPPING_FEE_DEFAULT,
      voucher_code: voucher_id ? voucher_code : null,
      discount_amount,
      final_amount,
      note
    });

    // --- BƯỚC 5: LƯU CHI TIẾT & TRỪ KHO ---
    for (const item of cartItems) {
      let price = item.product.sale_price || item.product.price;
      await OrderItem.create({
        order_id: newOrder.order_id,
        variant_id: item.variant_id, 
        product_name: item.product.name,
        quantity: item.quantity,
        price_at_purchase: price,
      });

      // Trừ kho
      const variant = item.variant;
      variant.stock_quantity -= item.quantity;
      await variant.save(); 
    }

    // Trừ lượt dùng Voucher
    if (voucher_id) {
        const voucherToUpdate = await Voucher.findByPk(voucher_id);
        if (voucherToUpdate) {
            voucherToUpdate.usage_limit -= 1;
            await voucherToUpdate.save();
        }
    }

    // --- BƯỚC 6: XÓA GIỎ HÀNG ---
    await CartItem.destroy({ where: { user_id } });

    res.status(201).json({ 
        message: "Đặt hàng thành công!", 
        order_id: newOrder.order_id,
        final_amount: final_amount 
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// ==========================================
// 2. LẤY LỊCH SỬ ĐƠN HÀNG
// ==========================================
exports.getMyOrders = async (req, res) => {
  try {
    const user_id = req.user.user_id;
    const orders = await Order.findAll({
      where: { user_id },
      order: [["order_date", "DESC"]],
    });
    res.status(200).json({ orders });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// ==========================================
// 3. CHI TIẾT ĐƠN HÀNG (Đã sửa logic Include)
// ==========================================
exports.getOrderDetail = async (req, res) => {
  try {
    const { id } = req.params;
    
    const order = await Order.findOne({
      where: { order_id: id }, 
      include: [
        {
          model: OrderItem,
          as: "items",
          // QUAN TRỌNG: Include bắc cầu (OrderItem -> Variant -> Product)
          include: [
            { 
                model: ProductVariant, 
                as: "variant", 
                attributes: ["size", "color", "image_url"],
                include: [
                    { 
                        model: Product, 
                        as: "product", 
                        attributes: ["name", "thumbnail_url"] 
                    }
                ]
            }
          ],
        },
      ],
    });

    if (!order) return res.status(404).json({ message: "Không tìm thấy đơn hàng!" });

    // Check quyền
    if (req.user.role !== 'admin' && req.user.user_id !== order.user_id) {
        return res.status(403).json({ message: "Bạn không có quyền xem đơn này" });
    }

    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// ==========================================
// 4. HỦY ĐƠN HÀNG
// ==========================================
exports.cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.user_id;

    const order = await Order.findOne({ 
        where: { order_id: id, user_id },
        include: [{ model: OrderItem, as: 'items' }] 
    });

    if (!order) return res.status(404).json({ message: "Không tìm thấy đơn!" });
    if (order.status !== "pending")
      return res.status(400).json({ message: "Không thể hủy đơn đang giao!" });

    // Hoàn kho
    for (const item of order.items) {
        const variant = await ProductVariant.findByPk(item.variant_id);
        if (variant) {
            variant.stock_quantity += item.quantity;
            await variant.save();
        }
    }

    order.status = "cancelled";
    await order.save();
    res.status(200).json({ message: "Đã hủy đơn hàng và hoàn kho!" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// ==========================================
// 5. ADMIN: XEM TẤT CẢ ĐƠN
// ==========================================
exports.getAllOrders = async (req, res) => {
  try {
    const { status } = req.query;
    let whereClause = {};
    if (status) whereClause.status = status;

    const orders = await Order.findAll({
      where: whereClause,
      include: [
        { model: db.User, as: "user", attributes: ["full_name", "email"] },
      ],
      order: [["order_date", "DESC"]],
    });

    res.status(200).json({ orders });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// ==========================================
// 6. ADMIN: CẬP NHẬT TRẠNG THÁI
// ==========================================
exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const order = await Order.findByPk(id, {
      include: [{ model: OrderItem, as: "items" }],
    });

    if (!order) return res.status(404).json({ message: "Không tìm thấy đơn!" });

    // Hoàn kho nếu hủy
    if (status === "cancelled" && order.status !== "cancelled") {
      for (const item of order.items) {
        const variant = await ProductVariant.findByPk(item.variant_id);
        if (variant) {
          variant.stock_quantity += item.quantity;
          await variant.save();
        }
      }
    }

    // Xác nhận thanh toán nếu giao thành công
    if (status === "delivered") {
      order.payment_status = "paid";
      order.payment_date = new Date();
    }

    order.status = status;
    await order.save();

    res.status(200).json({ message: `Cập nhật trạng thái: ${status}`, order });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};