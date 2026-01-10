const db = require("../config/db.js");
const Category = db.Category;
const Product = db.Product;
const ProductVariant = db.ProductVariant;
const { Op } = require("sequelize");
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

exports.getRelatedProducts = async (req, res) => {
  try {
    const { id } = req.params; // ID sản phẩm đang xem
    
    // 1. Lấy thông tin sản phẩm hiện tại để biết category_id
    const currentProduct = await Product.findByPk(id);
    if (!currentProduct) {
        return res.status(404).json({ message: "Sản phẩm không tồn tại" });
    }

    // 2. Tìm các sản phẩm khác cùng category_id, trừ sản phẩm hiện tại ra
    const relatedProducts = await Product.findAll({
      where: {
        category_id: currentProduct.category_id,
        product_id: { [Op.ne]: id } // Op.ne có nghĩa là "Not Equal" (Khác)
      },
      limit: 6, // Chỉ lấy 6 sản phẩm gợi ý
      order: [["sold_count", "DESC"]], // Ưu tiên sản phẩm bán chạy
    });

    res.status(200).json({ products: relatedProducts });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};
