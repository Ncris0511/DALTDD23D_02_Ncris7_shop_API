
module.exports = (sequelize,DataTypes)=>{
    const UserAddress = sequelize.define('UserAddress',{
        address_id:{
            type:DataTypes.INTEGER,
            primaryKey:true,
            autoIncrement:true,
        },
        user_id:{
            type:DataTypes.INTEGER,
            allowNull:false,
            references:{    
                model:'Users',//Tên bảng cha trong database
                key:'user_id'
            }
        },
        recipient_name:{//Tên người nhận
            type:DataTypes.STRING(100),
            allowNull:false,
        },
        phone_number:{
            type:DataTypes.STRING(15),
            allowNull:false,
            validate:{
                isNumeric:true,
            }
        },
        address_line:{
            type:DataTypes.TEXT,
            allowNull:false,
        },
        city:{
            type:DataTypes.STRING(50),
            allowNull:false
        },
        district:{
            type:DataTypes.STRING(50),
            allowNull:false,
        },
        ward:{
            type:DataTypes.STRING(50),
            allowNull:false,
        },
        is_default:{
            type:DataTypes.BOOLEAN,
            defaultValue:false
        }

    },{
        tableName:'User_Addresses',
        timestamps:false
    });
    return UserAddress;
}