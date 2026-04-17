const { DataTypes, Model } = require('sequelize');
const bcrypt = require('bcryptjs');
const { sequelize } = require('../config/database');

class User extends Model {

  async comparePassword(candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password_hash);
  }


  toSafeJSON() {
    const values = this.toJSON();
    delete values.password_hash;
    return values;
  }
}

User.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      comment: 'ID người dùng',
    },

    full_name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Họ tên không được để trống' },
        len: { args: [2, 100], msg: 'Họ tên phải từ 2 đến 100 ký tự' },
      },
      comment: 'Họ và tên đầy đủ',
    },

    email: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: {
        name: 'users_email_unique',
        msg: 'Email này đã được đăng ký',
      },
      validate: {
        isEmail: { msg: 'Email không đúng định dạng' },
        notEmpty: { msg: 'Email không được để trống' },
      },
      set(value) {

        this.setDataValue('email', value?.toLowerCase()?.trim());
      },
      comment: 'Địa chỉ email (dùng để đăng nhập)',
    },

    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
      unique: {
        name: 'users_phone_unique',
        msg: 'Số điện thoại này đã được đăng ký',
      },
      comment: 'Số điện thoại liên hệ',
    },

    password_hash: {
      type: DataTypes.STRING(255),
      allowNull: false,
      comment: 'Mật khẩu đã được hash bằng bcrypt (hash được thực hiện ở service layer)',
    },

    role: {
      type: DataTypes.ENUM('customer', 'seller', 'shipper', 'admin'),
      allowNull: false,
      defaultValue: 'customer',
      comment: 'Vai trò người dùng trong hệ thống',
    },

    avatar_url: {
      type: DataTypes.STRING(500),
      allowNull: true,
      comment: 'URL ảnh đại diện',
    },

    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      comment: 'Trạng thái tài khoản (false = bị khóa)',
    },

    is_email_verified: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      comment: 'Email đã xác thực qua OTP chưa',
    },

    address: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Địa chỉ giao hàng mặc định',
    },
  },
  {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    timestamps: true,      
    underscored: true,     

    indexes: [
      { unique: true, fields: ['email'] },
      { unique: true, fields: ['phone'] },
      { fields: ['role'] },
      { fields: ['is_active'] },
    ],




  }
);

module.exports = User;
