module.exports = (sequelize, DataTypes) => {
    const OrderItem = sequelize.define('OrderItem', {
        order_item_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        order_id: {
            type: DataTypes.INTEGER,
            references: {
                model: 'Orders',
                key: 'order_id'
            }
        },
        // Đã XÓA product_id theo yêu cầu
        
        variant_id: {
            type: DataTypes.INTEGER,
            references: {
                model: 'Product_Variants',
                key: 'variant_id'
            }
        },
        product_name: {
            type: DataTypes.STRING(200) // Vẫn giữ để hiển thị lịch sử nhanh
        },
        quantity: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        price_at_purchase: {
            type: DataTypes.DECIMAL(18, 2)
        }
    }, {
        tableName: 'Order_Items',
        timestamps: false
    });
    return OrderItem;
}