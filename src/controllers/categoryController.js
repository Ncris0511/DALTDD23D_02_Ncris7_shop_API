const db = require('../config/db.js');
const Category = db.Category;
exports.getAllCategories = async(req,res)=>{
    try{
        const categories = await Category.findAll({
            where:{parent_id:null},//chỉ lấy danh mục cha
            include:[{
                model:Category,
                as:'children'//lấy kèm danh mục con (Do mk định nghĩa trong db.js)
            }]
        });
        res.status(200).json({categories});

    }catch(error){
        res.status(500).json({message:'Lỗi Server',error:error.message});
    }
};
