const { Category, Product } = require('../models');
const ApiError = require('../utils/ApiError');

const getAllCategories = async () => {
  const categories = await Category.findAll({
    order: [['name', 'ASC']], 

    attributes: {
      include: [
        [
          Category.sequelize.literal(
            '(SELECT COUNT(*) FROM products WHERE products.category_id = Category.id AND products.is_approved = true)'
          ),
          'product_count', 
        ],
      ],
    },
  });

  return categories;
};

const getCategoryById = async (id) => {
  const category = await Category.findByPk(id);

  if (!category) {
    throw ApiError.notFound(`Không tìm thấy danh mục với ID ${id}`);
  }

  return category;
};

const createCategory = async ({ name, description }) => {

  const existing = await Category.findOne({
    where: Category.sequelize.where(
      Category.sequelize.fn('LOWER', Category.sequelize.col('name')),
      name.toLowerCase().trim()
    ),
  });

  if (existing) {
    throw ApiError.conflict(`Danh mục "${name}" đã tồn tại`);
  }

  const category = await Category.create({ name: name.trim(), description });

  return category;
};

const updateCategory = async (id, { name, description }) => {
  const category = await Category.findByPk(id);

  if (!category) {
    throw ApiError.notFound(`Không tìm thấy danh mục với ID ${id}`);
  }


  if (name && name.trim() !== category.name) {
    const existing = await Category.findOne({
      where: Category.sequelize.where(
        Category.sequelize.fn('LOWER', Category.sequelize.col('name')),
        name.toLowerCase().trim()
      ),
    });

    if (existing && existing.id !== id) {
      throw ApiError.conflict(`Danh mục "${name}" đã tồn tại`);
    }
  }


  if (name !== undefined) category.name = name.trim();
  if (description !== undefined) category.description = description;

  await category.save();

  return category;
};

const deleteCategory = async (id) => {
  const category = await Category.findByPk(id);

  if (!category) {
    throw ApiError.notFound(`Không tìm thấy danh mục với ID ${id}`);
  }


  const productCount = await Product.count({ where: { category_id: id } });

  if (productCount > 0) {
    throw ApiError.conflict(
      `Không thể xóa danh mục này vì còn ${productCount} sản phẩm. Hãy chuyển hoặc xóa sản phẩm trước.`
    );
  }

  await category.destroy();
};

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
