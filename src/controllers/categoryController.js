const db = require('../config/db.js');
const Category = db.Category;

//Tạo danh mục mới
exports.createCategory = async (req,res) =>{
    try{
        const {name,image_url,parent_id} = req.body;
        const newCategory = await Category.create({
            name,
            image_url,
            parent_id:parent_id||null//nếu kh có cha thì sẽ là cấp 1
        });
        res.status(201).json({
            message:'Tạo danh mục thành công!',
            category:newCategory
        });
    }catch(error){
        res.status(500).json({message:'Lỗi Server',error:error.message});
    }
};
//Lấy tất cả danh mục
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
//Sửa danh mục
exports.updateCategory = async (req,res)=>{
    try{
        const {id} = req.params;
        const {name,image_url,parent_id} = req.body;

        const category = await Category.findByPk({id});
        if(!category){
            return res.status(404).json({message:'Không tim thấy danh mục!'});
        }
        category.name = name||category.name;
        category.image_url = image_url||category.image_url;
        category.parent_id = parent_id!==undefined ? parent_id:category.parent_id;
        await Category.save();
        res.status(200).json({message:'Cập nhật thành công!',Category});


    }catch(error){
        res.status(500).json({message:'Lỗi server!',error:error.message});
    }
};
//Xóa danh mục
exports.deleteCategory = async(req,res)=>{
    try{
        const{id}=req.params;
        const category = await Category.findByPk({id})
        if(!category){
            return res.status(404).json({message:'Không tìm thấy danh mục'});
        }
        await category.destroy();
        res.status(200).json({message:'Xóa danh mục thành công'});
    }catch(error){
        res.status(500).json({message:'Lỗi sever',error:error.message});
    }
}