const db = require("../config/db.js");
const Category = db.Category;
const Product = db.Product;
const ProductVariant = db.ProductVariant;
const { Op } = require("sequelize");
//lấy danh sách sản phẩm
// API hỗ trợ: /api/products?keyword=nike&min_price=1000000&max_price=5000000&category_id=1
exports.getAllProducts = async (req, res) => {
  try {
    const { category_id, keyword, min_prcie, max_price } = req.query; //Lấy bộ lọc từ link
    let whereClause = {};

    //Nếu có chọn danh mục thì lọc, không thì lấy hết
    if (category_id) {
      whereClause.category_id = category_id;
    }
    //Tìm kiếm theo tên
    if (keyword) {
      whereClause.name = { [Op.like]: `%${keyword}%` };
      //Kết quả sẽ gần đúng ví dụ nếu tìm nike sẽ ra giày nike
    }
    //lọc theo khoảng giá
    if (min_prcie && max_price) {
      whereClause.price = { [Op.between]: [min_prcie, max_price] };
    } else if (min_prcie) {
      whereClause.price = { [Op.gte]: min_prcie }; //lớn hơn hoặc bằng
    } else if (max_price) {
      whereClause.price = { [Op.lte]: max_price }; //nhỏ hơn hoặc bằng
    }
    const products = await Product.findAll({
      where: whereClause,
      include: [
        { model: Category, as: "category", attributes: ["name"] }, //Lấy tên danh mục
        { model: ProductVariant, as: "variants" }, //lấy danh sách size đang có
      ],
      order: [["created_at", "DESC"]], //Sản phẩm mới nhất lên đầu
    });
    res.status(200).json({ products });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};
//Xem chi tiết 1 sản phẩm
exports.getDetailProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByPk(id, {
      include: [
        { model: Category, as: "category" },
        { model: ProductVariant, as: "variants" },
      ],
    });
    if (!product) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm!" });
    }
    res.status(200).json({ product });
  } catch (error) {
    res.status(500).json({ message: "Lỗi Server", error: error.message });
  }
};
//Phần cho admin
//Tạo sản phẩm chung
exports.createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      sale_price,
      thumbnail_url,
      category_id,
      is_new,
      is_featured,
    } = req.body;
    const newProduct = await Product.create({
      name,
      description,
      price,
      sale_price,
      thumbnail_url,
      category_id,
      //Nếu client kh gửi lên thì mặc định sẽ là 1 và 0
      is_new: is_new !== undefined ? is_new : 1,
      is_featured: is_featured !== undefined ? is_featured : 0,
      sold_count: 0,
    });
    res.status(201).json({
      message: "Tạo sản phẩm thành công",
      Product: newProduct,
    });
  } catch (error) {
    res.status(500).json({ message: "Lỗi Server", error: error.message });
  }
};
//nhập size và số lượng cho giày
exports.addProductVariant = async (req, res) => {
  try {
    const { product_id } = req.params;
    const { size, color, stock_quantity } = req.body;
    const newVariant = await ProductVariant.create({
      product_id,
      size,
      color,
      stock_quantity,
    });
    res.status(201).json({
      message: "Đã thêm size màu thành công",
      variant: newVariant,
    });
  } catch (error) {
    res.status(500).json({ message: "Lỗi Server", error: error.message });
  }
};
//Xóa sản phẩm
exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    await Product.destroy({ where: { product_id: id } });
    res.status(200).json({ message: "Đã xóa sản phẩm!" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi Server", error: error.message });
  }
};
