

module.exports = (sequelize,DataTypes)=>{
    const Product = sequelize.define('Product',{
        product_id:{
            type:DataTypes.INTEGER,
            primaryKey:true,
            autoIncrement:true,
        },
        category_id:{
            type:DataTypes.INTEGER,
            references:{
                model:'Categories',
                key:'category_id'
            }
        },
        name:{
            type:DataTypes.STRING(200),
            allowNull:false
        },
        description:{
            type:DataTypes.TEXT
        },
        price:{
            type:DataTypes.DECIMAL(18,2),
            allowNull:false
        },
        sale_price:{
            type:DataTypes.DECIMAL(18,2),
        },
        thumbnail_url:{
            type:DataTypes.TEXT
        },
        is_new:{
            type:DataTypes.BOOLEAN,
            defaultValue:true
        },
        is_featured:{
            type:DataTypes.BOOLEAN,
            defaultValue:false
        },
        sold_count:{
            type:DataTypes.INTEGER,
            defaultValue:0
        },
        created_at:{
            type:DataTypes.DATE,
             defaultValue:sequelize.literal('GETDATE()')
        }
    },{
        tableName:'Products',
        timestamps:false
    });
    return Product;
}