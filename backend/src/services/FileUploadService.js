const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;

class FileUploadService {
  constructor() {
    this.uploadDir = process.env.UPLOAD_DIR || './uploads/avatars';
    this.maxFileSize = 5 * 1024 * 1024; // 5MB
    this.allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    
    this.ensureUploadDir();
  }

  async ensureUploadDir() {
    try {
      await fs.access(this.uploadDir);
    } catch {
      await fs.mkdir(this.uploadDir, { recursive: true });
    }
  }

  getMulterConfig() {
    return multer({
      storage: multer.memoryStorage(),
      limits: { fileSize: this.maxFileSize },
      fileFilter: (req, file, cb) => {
        if (this.allowedTypes.includes(file.mimetype)) {
          cb(null, true);
        } else {
          cb(new Error('Invalid file type. Only JPEG, PNG, and WebP are allowed.'));
        }
      }
    });
  }

  async processAvatar(buffer, userId) {
    const filename = `avatar-${userId}-${Date.now()}.webp`;
    const filepath = path.join(this.uploadDir, filename);

    // Resize and optimize image
    await sharp(buffer)
      .resize(200, 200, { 
        fit: 'cover',
        position: 'center'
      })
      .webp({ quality: 85 })
      .toFile(filepath);

    return {
      filename,
      url: `/uploads/avatars/${filename}`,
      path: filepath
    };
  }

  async deleteAvatar(filename) {
    if (!filename) return;
    
    try {
      const filepath = path.join(this.uploadDir, filename);
      await fs.unlink(filepath);
    } catch (error) {
      console.warn('Failed to delete avatar file:', error.message);
    }
  }
}

module.exports = { FileUploadService };