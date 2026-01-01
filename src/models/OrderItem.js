module.exports = (sequelize,DataTypes)=>{
    const OrderItem = sequelize.define('OrderItem',{
        order_item_id :{
            type:DataTypes.INTEGER,
            primaryKey:true,
            autoIncrement:true
        },
        order_id:{
            type:DataTypes.INTEGER,
            references:{
                model:'Orders',
                key:'order_id'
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
        product_name:{
            type:DataTypes.STRING(200)
        },
        quantity:{
            type:DataTypes.INTEGER,
            allowNull:false
        },
        price_at_purchase:{
            type:DataTypes.DECIMAL(18,2)
        }
    },{
        tableName:'Order_Items',
        timestamps:false
    });
    return OrderItem; 
}