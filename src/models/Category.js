const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

class Category extends Model {}

Category.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      comment: 'ID danh mục',
    },

    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: {
        name: 'categories_name_unique',
        msg: 'Tên danh mục đã tồn tại',
      },
      validate: {
        notEmpty: { msg: 'Tên danh mục không được để trống' },
        len: { args: [2, 100], msg: 'Tên danh mục phải từ 2 đến 100 ký tự' },
      },
      set(value) {

        this.setDataValue('name', value?.trim());
      },
      comment: 'Tên danh mục sản phẩm',
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Mô tả danh mục',
    },
  },
  {
    sequelize,
    modelName: 'Category',
    tableName: 'categories',
    timestamps: true,
    underscored: true,

    indexes: [
      { unique: true, fields: ['name'] },
    ],
  }
);

module.exports = Category;
