const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

const ORDER_STATUSES = ['pending', 'processing', 'shipping', 'delivered', 'cancelled'];

const PAYMENT_METHODS = ['cod', 'bank_transfer', 'momo', 'vnpay'];

const STATUS_TRANSITIONS = {
  pending: {
    customer: ['cancelled'],
    seller:   ['processing', 'cancelled'],
    admin:    ['processing', 'cancelled'],
    shipper:  [],
  },
  processing: {
    customer: [],
    seller:   ['shipping'],
    admin:    ['shipping', 'cancelled'],
    shipper:  [],
  },
  shipping: {
    customer: [],
    seller:   [],
    admin:    ['delivered'],
    shipper:  ['delivered'],
  },
  delivered: {
    customer: [],
    seller:   [],
    admin:    [],
    shipper:  [],
  },
  cancelled: {
    customer: [],
    seller:   [],
    admin:    [],
    shipper:  [],
  },
};

class Order extends Model {

  canTransitionTo(newStatus, role) {
    const allowed = STATUS_TRANSITIONS[this.status]?.[role] || [];
    return allowed.includes(newStatus);
  }


  get grandTotal() {
    return parseFloat(this.total_amount) + parseFloat(this.shipping_fee || 0);
  }
}

Order.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      comment: 'ID đơn hàng',
    },

    user_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      comment: 'ID khách hàng đặt hàng (FK → users.id)',
      references: { model: 'users', key: 'id' },
    },

    seller_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      comment: 'ID seller của đơn hàng (FK → users.id)',
      references: { model: 'users', key: 'id' },
    },

    total_amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: { args: [0], msg: 'Tổng tiền không được âm' },
      },
      comment: 'Tổng tiền hàng (không gồm phí ship)',
    },

    shipping_fee: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: { args: [0], msg: 'Phí vận chuyển không được âm' },
      },
      comment: 'Phí vận chuyển',
    },

    payment_method: {
      type: DataTypes.ENUM(...PAYMENT_METHODS),
      allowNull: false,
      defaultValue: 'cod',
      comment: 'Phương thức thanh toán',
    },

    shipping_address: {
      type: DataTypes.TEXT,
      allowNull: false,
      comment: 'Địa chỉ giao hàng',
    },

    shipping_phone: {
      type: DataTypes.STRING(20),
      allowNull: false,
      comment: 'Số điện thoại nhận hàng',
    },

    note: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Ghi chú của khách hàng',
    },

    status: {
      type: DataTypes.ENUM(...ORDER_STATUSES),
      allowNull: false,
      defaultValue: 'pending',
      comment: 'Trạng thái đơn hàng: pending → processing → shipping → delivered | cancelled',
    },
  },
  {
    sequelize,
    modelName: 'Order',
    tableName: 'orders',
    timestamps: true,
    underscored: true,

    indexes: [
      { fields: ['user_id'] },
      { fields: ['seller_id'] },
      { fields: ['status'] },
      { fields: ['created_at'] },

      { fields: ['user_id', 'status'] },
      { fields: ['seller_id', 'status'] },
    ],
  }
);

module.exports = { Order, ORDER_STATUSES, PAYMENT_METHODS, STATUS_TRANSITIONS };
