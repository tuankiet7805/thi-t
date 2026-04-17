const { DataTypes, Model, Op } = require('sequelize');
const bcrypt = require('bcryptjs');
const { sequelize } = require('../config/database');

class RegistrationOtp extends Model {

  isValid() {
    return !this.is_used && new Date() < new Date(this.expires_at);
  }


  isExpired() {
    return new Date() >= new Date(this.expires_at);
  }


  async verifyOtp(candidateOtp) {
    return bcrypt.compare(String(candidateOtp), this.otp_hash);
  }


  static async findLatestPending(email, otpType = 'register') {
    return this.findOne({
      where: {
        email: email.toLowerCase().trim(),
        otp_type: otpType,
        is_used: false,
        expires_at: { [Op.gt]: new Date() }, 
      },
      order: [['created_at', 'DESC']], 
    });
  }


  static async findAnyPending(email, otpType = 'register') {
    return this.findOne({
      where: {
        email: email.toLowerCase().trim(),
        otp_type: otpType,
        is_used: false,
      },
      order: [['created_at', 'DESC']],
    });
  }


  static async invalidateAll(email, otpType = 'register') {
    const [count] = await this.update(
      { is_used: true, used_at: new Date() },
      {
        where: {
          email: email.toLowerCase().trim(),
          otp_type: otpType,
          is_used: false,
        },
      }
    );
    return count;
  }
}

RegistrationOtp.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      comment: 'ID của OTP record',
    },


    email: {
      type: DataTypes.STRING(150),
      allowNull: false,
      set(value) {
        this.setDataValue('email', value?.toLowerCase()?.trim());
      },
      comment: 'Email người đăng ký',
    },

    full_name: {
      type: DataTypes.STRING(100),
      allowNull: true, 
      comment: 'Họ tên người dùng (chỉ có khi register)',
    },

    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
      comment: 'Số điện thoại người dùng (chỉ có khi register)',
    },

    password_hash: {
      type: DataTypes.STRING(255),
      allowNull: true, 
      comment: 'Mật khẩu đã hash tạm thời (chỉ có khi register)',
    },


    otp_hash: {
      type: DataTypes.STRING(255),
      allowNull: false,
      comment: 'OTP đã được hash bằng bcrypt (bảo mật hơn plain text)',
    },

    otp_type: {
      type: DataTypes.ENUM('register', 'forgot_password'),
      allowNull: false,
      defaultValue: 'register',
      comment: 'Mục đích: đăng ký mới hoặc quên mật khẩu',
    },

    expires_at: {
      type: DataTypes.DATE,
      allowNull: false,
      comment: 'Thời điểm OTP hết hạn',
    },

    is_used: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      comment: 'Đã sử dụng hay chưa',
    },

    used_at: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: 'Thời điểm OTP được sử dụng',
    },

    attempts: {
      type: DataTypes.TINYINT.UNSIGNED,
      allowNull: false,
      defaultValue: 0,
      comment: 'Số lần nhập OTP sai (chống brute force, tối đa 5)',
    },
  },
  {
    sequelize,
    modelName: 'RegistrationOtp',
    tableName: 'registration_otps',
    timestamps: true,
    underscored: true,
    updatedAt: 'updated_at', 

    indexes: [
      { fields: ['email'] },
      { fields: ['email', 'otp_type', 'is_used'] }, 
      { fields: ['expires_at'] },                    
    ],
  }
);

module.exports = RegistrationOtp;
