module.exports = (sequelize,DataTypes) => {
    const User = sequelize.define('User',{
        user_id :{
            type: DataTypes.INTEGER,
            primaryKey:true,
            autoIncrement:true
        },
        full_name:{
            type:DataTypes.STRING(100),
            allowNull:false,
        },
        email:{
            type:DataTypes.STRING(100),
            unique:true,
            allowNull:true,
            validate:{
                isEmail:true
            }
        },
        phone_number:{
            type:DataTypes.STRING(15),
            unique:true,
            allowNull:true,
            validate:{
                isNumeric:true,
            }
        },
        password_hash:{
            type:DataTypes.STRING(255),
            allowNull:true
        },
        avatar_url:{
            type:DataTypes.TEXT
        },
        auth_provider:{
            type:DataTypes.STRING(20),
            defaultValue:'local'
        },
        social_id:{
            type:DataTypes.STRING(100),
        },
        role:{
            type:DataTypes.STRING(10),
            defaultValue:'customer',
        },
        created_at:{
            type:DataTypes.DATE,
            defaultValue:DataTypes.NOW
        },
    },{
        tableName:'Users',//Khớp chính xác tên bảng trong SQL Server
        timestamps:false,//Tắt tự động tạo 
    });
    return User;
}