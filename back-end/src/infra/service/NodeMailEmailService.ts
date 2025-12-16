import { EmailService } from '@/application/service/EmailService';
import { env } from '@/env';
import { Injectable } from '@nestjs/common';
import nodemailer from 'nodemailer';

@Injectable()
export class NodeMailerEmailService implements EmailService {
  email: string = env.EMAIL;
  password: string = env.PASSWORD;
  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: this.email,
      pass: this.password,
    },
  });

  async forgetPassword({
    email,
    token,
  }: {
    email: string;
    token: string;
  }): Promise<void> {
    const mailOptions = {
      from: this.email,
      to: email,
      subject: '🔐 Recuperação de Senha - Treasure Hunt AR',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #4F46E5;">Recuperação de Senha</h2>
          <p>Você solicitou a recuperação de senha da sua conta Treasure Hunt AR.</p>
          <p>Use o código abaixo para redefinir sua senha:</p>
          <div style="background-color: #F3F4F6; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px;">
            <h1 style="color: #4F46E5; font-size: 48px; margin: 0; letter-spacing: 8px;">${token}</h1>
          </div>
          <p style="color: #6B7280;">Este código expira em 15 minutos.</p>
          <p style="color: #6B7280; font-size: 12px;">Se você não solicitou esta recuperação, ignore este email.</p>
        </div>
      `,
    };

    await this.transporter.sendMail(mailOptions);
  }
}
