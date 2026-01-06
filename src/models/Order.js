module.exports = (sequelize, DataTypes) => {
    const Order = sequelize.define('Order', {
        order_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        user_id: {
            type: DataTypes.INTEGER,
            references: {
                model: 'Users',
                key: 'user_id',
            }
        },
        // Mới thêm voucher_id
        voucher_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'Vouchers',
                key: 'voucher_id'
            }
        },
        order_date: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        },
        status: {
            type: DataTypes.STRING(20),
            defaultValue: 'pending'
        },
        // Thêm payment_method
        payment_method: {
            type: DataTypes.STRING(50),
        },
        payment_status: {
            type: DataTypes.STRING(20),
            defaultValue: 'unpaid'
        },
        payment_date: {
            type: DataTypes.DATE,
        },
        // Đã XÓA payment_transaction_id
        shipping_address: {
            type: DataTypes.TEXT
        },
        total_amount: {
            type: DataTypes.DECIMAL(18, 2)
        },
        shipping_fee: {
            type: DataTypes.DECIMAL(18, 2),
            allowNull: false
        },
        voucher_code: {
            type: DataTypes.STRING(50)
        },
        discount_amount: {
            type: DataTypes.DECIMAL(18, 2),
            defaultValue: 0
        },
        final_amount: {
            type: DataTypes.DECIMAL(18, 2),
        },
        note: {
            type: DataTypes.TEXT
        }
    }, {
        tableName: 'Orders',
        timestamps: false,
    });
    return Order;
}