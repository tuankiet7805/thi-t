const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const config = require('../config');
const ApiError = require('../utils/ApiError');

const ensureDirExists = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

const createDiskStorage = (subDir = 'general') => {
  return multer.diskStorage({

    destination: (req, file, cb) => {
      const uploadPath = path.join(process.cwd(), config.upload.dir, subDir);
      ensureDirExists(uploadPath);
      cb(null, uploadPath);
    },


    filename: (req, file, cb) => {
      const uniqueName = `${uuidv4()}${path.extname(file.originalname).toLowerCase()}`;
      cb(null, uniqueName);
    },
  });
};

const imageFileFilter = (req, file, cb) => {
  const allowedTypes = config.upload.allowedImageTypes;

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true); 
  } else {
    cb(
      ApiError.badRequest(
        `Loại file không được phép. Chỉ chấp nhận: ${allowedTypes.join(', ')}`
      ),
      false
    );
  }
};

const uploadProductImage = multer({
  storage: createDiskStorage('products'),
  fileFilter: imageFileFilter,
  limits: {
    fileSize: config.upload.maxFileSize, 
  },
}).single('image'); 

const uploadAvatar = multer({
  storage: createDiskStorage('avatars'),
  fileFilter: imageFileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024, 
  },
}).single('avatar');

const handleUpload = (multerMiddleware) => (req, res, next) => {
  multerMiddleware(req, res, (err) => {
    if (err instanceof multer.MulterError) {

      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(
          ApiError.badRequest(
            `File quá lớn. Kích thước tối đa: ${config.upload.maxFileSizeMB}MB`
          )
        );
      }
      return next(ApiError.badRequest(`Lỗi upload: ${err.message}`));
    }

    if (err) {

      return next(err);
    }

    next(); 
  });
};

const getFileUrl = (filename, subDir = 'products') => {
  if (!filename) return null;

  return `/${config.upload.dir}/${subDir}/${filename}`;
};

const deleteFile = (fileUrl) => {
  if (!fileUrl) return;

  try {

    const relativePath = fileUrl.startsWith('/') ? fileUrl.slice(1) : fileUrl;
    const absolutePath = path.join(process.cwd(), relativePath);

    if (fs.existsSync(absolutePath)) {
      fs.unlinkSync(absolutePath);
    }
  } catch (err) {

    console.warn(`[Upload] Không thể xóa file: ${fileUrl}`, err.message);
  }
};

module.exports = {
  uploadProductImage: handleUpload(uploadProductImage),
  uploadAvatar: handleUpload(uploadAvatar),
  getFileUrl,
  deleteFile,
};
