module.exports = (sequelize,DataTypes)=>{
    const Banner = sequelize.define('Banner',{
        banner_id:{
            type:DataTypes.INTEGER,
            primaryKey:true,
            autoIncrement:true
        },
        image_url:{
            type:DataTypes.TEXT,
            allowNull:false,
        },
        link_url:{
            type:DataTypes.TEXT,
        },
        title:{
            type:DataTypes.STRING(100),
        },
        display_order:{
            type:DataTypes.INTEGER,
        },
        is_active:{
            type:DataTypes.BOOLEAN,
            defaultValue:true,
        }
    },{
        tableName:'Banners',
        timestamps:false
    });
    return Banner;
}