const db = require("../config/db.js");
const { Op } = require("sequelize");

const Order = db.Order;
const OrderItem = db.OrderItem;
const CartItem = db.CartItem;
const Product = db.Product;
const ProductVariant = db.ProductVariant;
const UserAddress = db.UserAddress;
const Voucher = db.Voucher;

const SHIPPING_FEE_DEFAULT = 30000;

exports.createOrder = async (req, res) => {
  try {
    const user_id = req.user.user_id;
    const { address_id, payment_method, note, voucher_code, cart_item_ids } =
      req.body;

    if (
      !cart_item_ids ||
      !Array.isArray(cart_item_ids) ||
      cart_item_ids.length === 0
    ) {
      return res
        .status(400)
        .json({ message: "Vui lòng chọn ít nhất 1 sản phẩm để thanh toán!" });
    }

    // 1. LẤY SẢN PHẨM
    const cartItems = await CartItem.findAll({
      where: {
        user_id,
        cart_item_id: { [Op.in]: cart_item_ids },
      },
      include: [
        {
          model: ProductVariant,
          as: "variant",
          include: [{ model: Product, as: "product" }],
        },
      ],
    });

    if (!cartItems || cartItems.length === 0) {
      return res
        .status(400)
        .json({ message: "Sản phẩm chọn không hợp lệ hoặc đã bị xóa!" });
    }

    const address = await UserAddress.findByPk(address_id);
    if (!address)
      return res.status(404).json({ message: "Địa chỉ không hợp lệ!" });

    const fullAddress = `${address.recipient_name}, ${address.phone_number}, ${address.address_line}, ${address.city}`;

    // 2. TÍNH TIỀN
    let total_amount = 0;
    for (const item of cartItems) {
      if (!item.variant || !item.variant.product) continue;
      if (item.variant.stock_quantity < item.quantity) {
        return res
          .status(400)
          .json({ message: `Hết hàng món: ${item.variant.product.name}` });
      }
      let productInfo = item.variant.product;
      let price = productInfo.sale_price || productInfo.price;
      total_amount += Number(price) * item.quantity;
    }

    // 3. VOUCHER
    let voucher_id = null;
    let discount_amount = 0;
    if (voucher_code) {
      const voucher = await Voucher.findOne({ where: { code: voucher_code } });
      if (!voucher)
        return res.status(400).json({ message: "Mã giảm giá sai!" });

      const now = new Date();
      if (voucher.start_date && now < new Date(voucher.start_date))
        return res.status(400).json({ message: "Mã chưa có hiệu lực!" });
      if (voucher.end_date && now > new Date(voucher.end_date))
        return res.status(400).json({ message: "Mã đã hết hạn!" });
      if (voucher.usage_limit <= 0)
        return res.status(400).json({ message: "Mã đã hết lượt dùng!" });
      if (total_amount < Number(voucher.min_order_value))
        return res.status(400).json({ message: "Chưa đủ giá trị tối thiểu!" });

      discount_amount = Number(voucher.discount_value);
      if (discount_amount > total_amount) discount_amount = total_amount;
      voucher_id = voucher.voucher_id;
    }

    const final_amount = Math.max(
      0,
      total_amount + SHIPPING_FEE_DEFAULT - discount_amount
    );

    // 4. TẠO ORDER
    const isMomo = payment_method === "MOMO";

    // Fix lỗi ngày tháng cho SQL Server khi tạo đơn
    const paymentDate = isMomo ? db.sequelize.literal("GETDATE()") : null;

    const newOrder = await Order.create({
      user_id,
      voucher_id,
      status: "pending",
      payment_method: payment_method || "COD",
      payment_status: isMomo ? "paid" : "unpaid",
      payment_date: paymentDate,
      shipping_address: fullAddress,
      total_amount,
      shipping_fee: SHIPPING_FEE_DEFAULT,
      voucher_code: voucher_id ? voucher_code : null,
      discount_amount,
      final_amount,
      note,
    });

    // 5. LƯU CHI TIẾT
    for (const item of cartItems) {
      if (!item.variant || !item.variant.product) continue;
      let productInfo = item.variant.product;
      let price = productInfo.sale_price || productInfo.price;

      await OrderItem.create({
        order_id: newOrder.order_id,
        variant_id: item.variant_id,
        product_name: productInfo.name,
        quantity: item.quantity,
        price_at_purchase: price,
      });

      const variant = item.variant;
      variant.stock_quantity -= item.quantity;
      await variant.save();
    }

    if (voucher_id) {
      const v = await Voucher.findByPk(voucher_id);
      if (v) {
        v.usage_limit -= 1;
        await v.save();
      }
    }

    await CartItem.destroy({
      where: { user_id, cart_item_id: { [Op.in]: cart_item_ids } },
    });

    res.status(201).json({
      message: "Đặt hàng thành công!",
      order_id: newOrder.order_id,
      final_amount: final_amount,
    });
  } catch (error) {
    console.error("CREATE ORDER ERROR:", error);
    res.status(500).json({ message: "Lỗi server: " + error.message });
  }
};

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

exports.getOrderDetail = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findOne({
      where: { order_id: id },
      include: [
        {
          model: OrderItem,
          as: "items",
          include: [
            {
              model: ProductVariant,
              as: "variant",
              attributes: ["size", "color", "image_url"],
              include: [
                {
                  model: Product,
                  as: "product",
                  attributes: ["product_id", "name", "thumbnail_url"],
                },
              ],
            },
          ],
        },
      ],
    });
    if (!order) return res.status(404).json({ message: "Không tìm thấy đơn!" });
    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

exports.cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.user_id;
    const order = await Order.findOne({
      where: { order_id: id, user_id },
      include: [{ model: OrderItem, as: "items" }],
    });

    if (!order) return res.status(404).json({ message: "Không tìm thấy đơn!" });
    if (order.status !== "pending")
      return res.status(400).json({ message: "Không thể hủy đơn này!" });

    for (const item of order.items) {
      const variant = await ProductVariant.findByPk(item.variant_id);
      if (variant) {
        variant.stock_quantity += item.quantity;
        await variant.save();
      }
    }
    order.status = "cancelled";
    await order.save();
    res.status(200).json({ message: "Đã hủy đơn hàng!" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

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

exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const order = await Order.findByPk(id, {
      include: [{ model: OrderItem, as: "items" }],
    });

    if (!order) return res.status(404).json({ message: "Không tìm thấy đơn!" });

    // Nếu admin hủy đơn -> Hoàn kho
    if (status === "cancelled" && order.status !== "cancelled") {
      for (const item of order.items) {
        const variant = await ProductVariant.findByPk(item.variant_id);
        if (variant) {
          variant.stock_quantity += item.quantity;
          await variant.save();
        }
      }
    }

    // --- SỬA LỖI TẠI ĐÂY ---
    if (status === "delivered") {
      order.payment_status = "paid";
      // Sử dụng hàm SQL để lấy ngày giờ, tránh lỗi Conversion failed
      order.payment_date = db.sequelize.literal("GETDATE()");
    }

    order.status = status;
    await order.save();

    res.status(200).json({ message: `Cập nhật trạng thái: ${status}`, order });
  } catch (error) {
    console.error("UPDATE STATUS ERROR:", error);
    res.status(500).json({ message: "Lỗi server: " + error.message });
  }
};
