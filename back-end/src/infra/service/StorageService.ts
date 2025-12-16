import { env } from '@/env';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  CreateBucketCommand,
  HeadBucketCommand,
  PutBucketPolicyCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Injectable } from '@nestjs/common';

@Injectable()
export class StorageService {
  private readonly s3Client: S3Client;
  private readonly bucketName = 'user-photos';

  constructor() {
    this.s3Client = new S3Client({
      endpoint: env.S3_ENDPOINT,
      region: env.S3_REGION,
      credentials: {
        accessKeyId: env.S3_ACCESS_KEY,
        secretAccessKey: env.S3_SECRET_KEY,
      },
      forcePathStyle: true, // Required for MinIO
    });
    this.ensureBucketExists();
  }

  private async ensureBucketExists() {
    try {
      // Verificar se bucket existe
      await this.s3Client.send(
        new HeadBucketCommand({ Bucket: this.bucketName }),
      );
      console.log(`✅ Bucket '${this.bucketName}' já existe`);
    } catch (error: any) {
      if (
        error.name === 'NotFound' ||
        error.$metadata?.httpStatusCode === 404
      ) {
        try {
          // Criar bucket
          await this.s3Client.send(
            new CreateBucketCommand({ Bucket: this.bucketName }),
          );
          console.log(`✅ Bucket '${this.bucketName}' criado com sucesso`);

          // Tornar bucket público para leitura
          const policy = {
            Version: '2012-10-17',
            Statement: [
              {
                Effect: 'Allow',
                Principal: '*',
                Action: ['s3:GetObject'],
                Resource: [`arn:aws:s3:::${this.bucketName}/*`],
              },
            ],
          };

          await this.s3Client.send(
            new PutBucketPolicyCommand({
              Bucket: this.bucketName,
              Policy: JSON.stringify(policy),
            }),
          );
          console.log(
            `✅ Bucket '${this.bucketName}' configurado como público`,
          );
        } catch (createError) {
          console.error('❌ Erro ao criar bucket:', createError);
          throw new Error(
            'Falha ao criar bucket. Em produção, certifique-se de que o bucket foi criado via IaC.',
          );
        }
      } else {
        console.error('❌ Erro ao verificar bucket:', error);
      }
    }
  }

  async uploadFile(
    file: Express.Multer.File,
    folder: string = 'users',
  ): Promise<string> {
    const fileName = `${folder}/${Date.now()}-${Math.round(Math.random() * 1e9)}-${file.originalname}`;

    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: fileName,
      Body: file.buffer,
      ContentType: file.mimetype,
    });

    await this.s3Client.send(command);
    return fileName;
  }

  async getFileUrl(
    fileName: string,
    expiresIn: number = 3600,
  ): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.bucketName,
      Key: fileName,
    });

    return await getSignedUrl(this.s3Client, command, { expiresIn });
  }

  getPublicUrl(fileName: string): string {
    const endpoint = env.S3_ENDPOINT;
    return `${endpoint}/${this.bucketName}/${fileName}`;
  }
}
