const db = require("../config/db.js");
const Order = db.Order;
const OrderItem = db.OrderItem;
const CartItem = db.CartItem;
const Product = db.Product;
const ProductVariant = db.ProductVariant;
const UserAddress = db.UserAddress;

const SHIPPING_FEE_DEFAULT = 30000;

//TẠO ĐƠN HÀNG (Mua Ngay & Mua từ Giỏ)
exports.createOrder = async (req, res) => {
  try {
    const user_id = req.user.user_id;
    const { address_id, payment_method, note, items, voucher_code } = req.body;

    //Snapshot Địa chỉ
    const address = await UserAddress.findByPk(address_id);
    if (!address) {
      return res.status(404).json({ message: "Địa chỉ không tồn tại!" });
    }
    const shipping_address_snapshot = `${address.recipient_name}, ${address.phone_number}, ${address.address_line}, ${address.ward}, ${address.district}, ${address.city}`;

    //Chuẩn bị hàng
    let orderItems = [];
    let isBuyNow = false;

    if (items && items.length > 0) {
      // MUA NGAY
      isBuyNow = true;
      for (const item of items) {
        const product = await Product.findByPk(item.product_id);
        const variant = await ProductVariant.findByPk(item.variant_id);

        if (!product || !variant)
          return res.status(404).json({ message: "Sản phẩm lỗi!" });
        if (variant.stock_quantity < item.quantity)
          return res.status(400).json({ message: `Hết hàng: ${product.name} (Size: ${variant.size})` });

        orderItems.push({
          product_id: item.product_id,
          variant_id: item.variant_id,
          quantity: item.quantity,
          price: product.sale_price || product.price,
          variant_record: variant,
        });
      }
    } else {
      // MUA TỪ GIỎ
      const cartItems = await CartItem.findAll({
        where: { user_id },
        include: [
          { model: Product, as: "product" },
          { model: ProductVariant, as: "variant" },
        ],
      });
      if (cartItems.length === 0)
        return res.status(400).json({ message: "Giỏ hàng trống!" });

      for (const item of cartItems) {
        if (item.variant.stock_quantity < item.quantity)
          return res.status(400).json({ message: `Hết hàng: ${item.product.name}` });

        orderItems.push({
          product_id: item.product_id,
          variant_id: item.variant_id,
          quantity: item.quantity,
          price: item.product.sale_price || item.product.price,
          variant_record: item.variant,
        });
      }
    }

    //Tính tiền
    let total_amount = 0;
    for (const item of orderItems) {
      total_amount += Number(item.price) * item.quantity;
    }

    const shipping_fee = SHIPPING_FEE_DEFAULT;
    const discount_amount = 0; 
    const final_amount = total_amount + shipping_fee - discount_amount;

    //Tạo Order
    const newOrder = await Order.create({
      user_id,
      status: "pending",
      payment_method: payment_method || "COD",
      payment_status: (payment_method === "VNPAY" || payment_method === "MOMO") ? "paid" : "unpaid",
      payment_date: (payment_method === "VNPAY" || payment_method === "MOMO") ? new Date() : null,
      shipping_address: shipping_address_snapshot,
      total_amount,
      shipping_fee,
      voucher_code: voucher_code || null,
      discount_amount,
      final_amount,
      note,
    });

    //Tạo OrderItem và TRỪ KHO
    for (const item of orderItems) {
      await OrderItem.create({
        order_id: newOrder.order_id,
        product_id: item.product_id,
        variant_id: item.variant_id,
        quantity: item.quantity,
        price: item.price,
      });

      // Trừ kho
      const variant = item.variant_record;
      variant.stock_quantity -= item.quantity;
      await variant.save();
    }

    // Xóa giỏ hàng sau khi mua
    if (!isBuyNow) {
      await CartItem.destroy({ where: { user_id } });
    }

    res.status(201).json({ message: "Đặt hàng thành công!", order_id: newOrder.order_id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

//LẤY LỊCH SỬ ĐƠN HÀNG (Của tôi)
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

//CHI TIẾT ĐƠN HÀNG (Dùng chung cho cả User và Admin)

exports.getOrderDetail = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Tìm đơn hàng kèm chi tiết
    const order = await Order.findOne({
      where: { order_id: id }, 
      include: [
        {
          model: OrderItem,
          as: "items",
          include: [
            { model: Product, as: "product", attributes: ["name", "thumbnail_url"] },
            { model: ProductVariant, as: "variant", attributes: ["size", "color"] },
          ],
        },
      ],
    });

    if (!order) return res.status(404).json({ message: "Không tìm thấy đơn hàng!" });

    // BẢO MẬT: Nếu không phải Admin VÀ không phải chủ đơn hàng -> Chặn
    // (Giả sử req.user.role có giá trị 'admin')
    if (req.user.role !== 'admin' && req.user.user_id !== order.user_id) {
        return res.status(403).json({ message: "Bạn không có quyền xem đơn này" });
    }

    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

//HỦY ĐƠN HÀNG (Khách tự hủy)
exports.cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.user_id;

    // Lấy đơn hàng kèm items để biết đường mà trả kho
    const order = await Order.findOne({ 
        where: { order_id: id, user_id },
        include: [{ model: OrderItem, as: 'items' }] 
    });

    if (!order) return res.status(404).json({ message: "Không tìm thấy đơn!" });
    if (order.status !== "pending")
      return res.status(400).json({ message: "Không thể hủy đơn đang giao!" });

    // HOÀN KHO (Trả lại số lượng)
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

// PHẦN ADMIN 

//Admin xem danh sách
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

// Admin cập nhật trạng thái
exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const order = await Order.findByPk(id, {
      include: [{ model: OrderItem, as: "items" }],
    });

    if (!order) return res.status(404).json({ message: "Không tìm thấy đơn!" });

    //hoàn kho nếu Admin hủy đơn
    if (status === "cancelled" && order.status !== "cancelled") {
      for (const item of order.items) {
        const variant = await ProductVariant.findByPk(item.variant_id);
        if (variant) {
          variant.stock_quantity += item.quantity;
          await variant.save();
        }
      }
    }

    //thanh toán nếu giao thành công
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