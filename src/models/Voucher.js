module.exports = (sequelize, DataTypes) => {
    const Voucher = sequelize.define('Voucher', {
        voucher_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        code: {
            type: DataTypes.STRING(50),
            unique: true,
            allowNull: false
        },
        // Đã XÓA discount_type
        discount_value: {
            type: DataTypes.DECIMAL(18, 2),
            allowNull: false,
        },
        min_order_value: {
            type: DataTypes.DECIMAL(18, 2),
            defaultValue: 0
        },
        start_date: {
            type: DataTypes.DATE,
        },
        end_date: {
            type: DataTypes.DATE,
        },
        usage_limit: {
            type: DataTypes.INTEGER,
            defaultValue: 100,
        },
    }, {
        tableName: 'Vouchers',
        timestamps: false,
    });
    return Voucher;
}