
module.exports = (sequelize,DataTypes)=>{
    const ProductVariant = sequelize.define('ProductVariant',{
        variant_id:{
            type:DataTypes.INTEGER,
            primaryKey:true,
            autoIncrement:true
        },
        product_id:{
            type:DataTypes.INTEGER,
            references:{
                model:'Products',
                key:'product_id'
            }
        },
        color:{
            type:DataTypes.STRING(50),
        },
        size:{
            type:DataTypes.STRING(20),
        },
        stock_quantity:{
            type:DataTypes.INTEGER,
            defaultValue:0
        },
        image_url:{
            type:DataTypes.TEXT
        },
    },{
        tableName:'Product_Variants',
        timestamps:false
    });
    return ProductVariant;
}