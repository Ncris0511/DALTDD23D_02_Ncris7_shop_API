module.exports = (sequelize, DataTypes) => {
    const User = sequelize.define('User', {
        user_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        full_name: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        email: {
            type: DataTypes.STRING(100),
            unique: true,
            allowNull: false, // Bắt buộc có email
            validate: {
                isEmail: true
            }
        },
        phone_number: {
            type: DataTypes.STRING(15),
            unique: true,
            allowNull: true,
            validate: {
                isNumeric: true,
            }
        },
        password_hash: {
            type: DataTypes.STRING(255),
            allowNull: false // Bắt buộc có mật khẩu
        },
        avatar_url: {
            type: DataTypes.TEXT,
            defaultValue: 'https://via.placeholder.com/150' 
        },
        // Đã xóa auth_provider và social_id
        role: {
            type: DataTypes.STRING(10),
            defaultValue: 'customer',
        },
        created_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        },
    }, {
        tableName: 'Users',
        timestamps: false,
    });
    return User;
}