const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

class OrderItem extends Model {

  get subtotal() {
    return parseFloat(this.unit_price) * this.quantity;
  }
}

OrderItem.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      comment: 'ID của order item',
    },

    order_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      comment: 'Đơn hàng chứa item này (FK → orders.id)',
      references: { model: 'orders', key: 'id' },
    },

    product_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      comment: 'Sản phẩm (FK → products.id)',
      references: { model: 'products', key: 'id' },
    },

    quantity: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      validate: {
        min: { args: [1], msg: 'Số lượng phải ít nhất là 1' },
      },
      comment: 'Số lượng đã đặt',
    },

    unit_price: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      validate: {
        min: { args: [0], msg: 'Đơn giá không được âm' },
      },
      comment: 'Đơn giá TẠI THỜI ĐIỂM đặt hàng (snapshot, không thay đổi theo giá hiện tại)',
    },
  },
  {
    sequelize,
    modelName: 'OrderItem',
    tableName: 'order_items',
    timestamps: true,
    underscored: true,
    updatedAt: false, 

    indexes: [
      { fields: ['order_id'] },
      { fields: ['product_id'] },
    ],
  }
);

module.exports = OrderItem;
