

module.exports = (sequelize,DataTypes)=>{
    const CartItem = sequelize.define('CartItem',{
        cart_item_id:{
            type:DataTypes.INTEGER,
            primaryKey:true,
            autoIncrement:true
        },
        user_id:{
            type:DataTypes.INTEGER,
            references:{
                model:'Users',
                key:'user_id'
            }
        },
        product_id:{
            type:DataTypes.INTEGER,
            references:{
                model:'Products',
                key:'product_id'
            }
        },
        variant_id:{
            type:DataTypes.INTEGER,
            references:{
                model:'Product_Variants',
                key:'variant_id'
            }
        },
        quantity:{
            type:DataTypes.INTEGER,
            defaultValue:1
        },
        created_at:{
            type:DataTypes.DATE,
            defaultValue:sequelize.literal('GETDATE()')
        }
    },{
        tableName:'Cart_Items',
        timestamps:false,
    });
    return CartItem;
}