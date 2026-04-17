const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

class Product extends Model {

  hasEnoughStock(quantity) {
    return this.stock >= quantity;
  }


  async decreaseStock(quantity) {
    if (!this.hasEnoughStock(quantity)) {
      throw new Error(`Sản phẩm "${this.name}" không đủ tồn kho`);
    }
    this.stock -= quantity;
    return this.save();
  }


  async increaseStock(quantity) {
    this.stock += quantity;
    return this.save();
  }
}

Product.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      comment: 'ID sản phẩm',
    },

    name: {
      type: DataTypes.STRING(200),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Tên sản phẩm không được để trống' },
        len: { args: [2, 200], msg: 'Tên sản phẩm phải từ 2 đến 200 ký tự' },
      },
      set(value) {
        this.setDataValue('name', value?.trim());
      },
      comment: 'Tên sản phẩm',
    },

    image_url: {
      type: DataTypes.STRING(500),
      allowNull: true,
      comment: 'URL ảnh đại diện sản phẩm (lưu đường dẫn file sau khi upload)',
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Mô tả chi tiết sản phẩm',
    },

    price: {
      type: DataTypes.DECIMAL(12, 2),      
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: { args: [0], msg: 'Giá sản phẩm không được âm' },
        isDecimal: { msg: 'Giá sản phẩm phải là số' },
      },
      comment: 'Giá bán (VNĐ)',
    },

    stock: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: { args: [0], msg: 'Số lượng tồn kho không được âm' },
      },
      comment: 'Số lượng tồn kho',
    },

    seller_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      comment: 'ID người bán (FK → users.id)',
      references: {
        model: 'users',
        key: 'id',
      },
    },

    category_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      comment: 'ID danh mục (FK → categories.id)',
      references: {
        model: 'categories',
        key: 'id',
      },
    },

    is_approved: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      comment: 'Đã được admin duyệt hay chưa',
    },
  },
  {
    sequelize,
    modelName: 'Product',
    tableName: 'products',
    timestamps: true,
    underscored: true,

    indexes: [
      { fields: ['seller_id'] },
      { fields: ['category_id'] },
      { fields: ['is_approved'] },
      { fields: ['price'] },

      { type: 'FULLTEXT', name: 'products_name_fulltext', fields: ['name'] },
    ],
  }
);

module.exports = Product;
