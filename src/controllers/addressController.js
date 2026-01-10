const db = require("../config/db.js");
const User = require("../models/User.js");
const UserAddress = db.UserAddress;

//Lấy danh sách địa chỉ của tôi
exports.getMyAddress = async (req, res) => {
  try {
    const user_id = req.user.user_id;
    const addresses = await UserAddress.findAll({
      where: { user_id },
      order: [["is_default", "DESC"]], //Đưa địa chỉ mặc định lên đầu
    });
    res.status(200).json({ addresses });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};
//Thêm địa chỉ mới
exports.addAddress = async (req, res) => {
  try {
    const user_id = req.user.user_id;
    const {
      recipient_name,
      phone_number,
      address_line,
      city,
      district,
      ward,
      is_default,
    } = req.body;
    //nếu user chọn đây là mặc định thì sẽ bỏ mặc định của địa chỉ cũ đi
    if (is_default) {
      await UserAddress.update({ is_default: false }, { where: { user_id } });
    }
    const newAddress = await UserAddress.create({
      user_id,
      recipient_name,
      phone_number,
      address_line,
      city,
      district,
      ward,
      is_default: is_default || false,
    });
    res.status(200).json({ message: "Thêm địa chỉ thành công", newAddress });
  } catch (error) {
    res.status(500).json({ message: "Lỗi Sever", error: error.message });
  }
};
//Sửa địa chỉ
exports.updateAddress = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.user_id;
    const {
      recipient_name,
      phone_number,
      address_line,
      city,
      district,
      ward,
      is_default,
    } = req.body;
    const address = await UserAddress.findOne({
      where: { address_id: id, user_id: user_id },
    });
    if (!address) {
      return res.status(404).json({ message: "Không tìm thấy địa chỉ" });
    }

    //Nếu sửa thành mặc định thì sẽ bỏ mặc định các cái khác
    if (is_default) {
      await UserAddress.update({ is_default: false }, { where: { user_id } });
    }
    address.recipient_name = recipient_name;
    address.phone_number = phone_number;
    address.address_line = address_line;
    address.city = city;
    address.district = district;
    address.ward = ward;
    address.is_default = is_default;
    await address.save();
    res.status(200).json({ message: "Cập nhật thành công!", address });
  } catch (error) {
    res.status(500).json({ message: "Lỗi Server", error: error.message });
  }
};
//Xóa địa chỉ
exports.deleteAddress = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.user_id;
    await UserAddress.destroy({ where: { address_id: id, user_id: user_id } });
    res.status(200).json({ message: "Xóa địa chỉ thành công" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi Server", error: error.message });
  }
};
