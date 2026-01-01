module.exports = (sequelize,DataTypes)=>{
    const Category = sequelize.define('Category',{
        category_id:{
            type:DataTypes.INTEGER,
            primaryKey:true,
            autoIncrement:true,
        },
        name:{
            type:DataTypes.STRING(100),
            allowNull:false,
        },
        image_url:{
            type:DataTypes.TEXT
        },
        parent_id:{
            type:DataTypes.INTEGER,
            defaultValue:null
        }
    },{
        tableName:'Categories',
        timestamps:false,
    });
    return Category;
}