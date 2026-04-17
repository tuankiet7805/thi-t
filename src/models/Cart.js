const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

class Cart extends Model {}

Cart.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      comment: 'ID cart item',
    },

    user_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      comment: 'ID khách hàng (FK → users.id)',
      references: { model: 'users', key: 'id' },
    },

    product_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      comment: 'ID sản phẩm (FK → products.id)',
      references: { model: 'products', key: 'id' },
    },

    quantity: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 1,
      validate: {
        min: { args: [1], msg: 'Số lượng phải ít nhất là 1' },
        max: { args: [999], msg: 'Số lượng tối đa là 999' },
      },
      comment: 'Số lượng sản phẩm trong giỏ',
    },
  },
  {
    sequelize,
    modelName: 'Cart',
    tableName: 'carts',
    timestamps: true,
    underscored: true,

    indexes: [

      { unique: true, name: 'carts_user_product_unique', fields: ['user_id', 'product_id'] },
      { fields: ['user_id'] },
    ],
  }
);

module.exports = Cart;
