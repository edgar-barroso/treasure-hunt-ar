import { FileInterceptor } from '@nestjs/platform-express';

export const PhotoUploadInterceptor = () =>
  FileInterceptor('photo', {
    fileFilter: (req, file, callback) => {
      if (!file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
        return callback(new Error('Apenas imagens são permitidas!'), false);
      }
      callback(null, true);
    },
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB
    },
  });
