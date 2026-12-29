import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

export interface EmailSendResult {
  delivered: boolean;
  mode: 'resend' | 'dev_console' | 'unconfigured';
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly resend: Resend | null;
  private readonly fromAddress: string;
  private readonly isProduction: boolean;
  private readonly webOrigin: string;

  constructor(private readonly config: ConfigService) {
    const apiKey = this.config.get<string>('EMAIL_PROVIDER_API_KEY');
    this.fromAddress = this.config.get<string>('EMAIL_FROM') || 'BodiFind <no-reply@bodifind.lk>';
    this.isProduction = this.config.get<string>('NODE_ENV') === 'production';
    this.webOrigin = (this.config.get<string>('WEB_ORIGIN') || 'http://localhost:3000')
      .split(',')[0]
      .trim()
      .replace(/\/+$/, '');
    this.resend = apiKey ? new Resend(apiKey) : null;
  }

  isConfigured(): boolean {
    return this.resend !== null;
  }

  async sendVerificationEmail(to: string, fullName: string, rawToken: string): Promise<EmailSendResult> {
    const verifyUrl = `${this.webOrigin}/verify-email?token=${encodeURIComponent(rawToken)}`;
    return this.send({
      to,
      subject: 'Verify your BodiFind email address',
      html: `
        <div style="font-family: system-ui, sans-serif; color: #0f172a; max-width: 520px; margin: 0 auto;">
          <h2 style="color: #047857;">Welcome to BodiFind, ${this.escapeHtml(fullName)}</h2>
          <p>Please verify your email address to activate your account.</p>
          <p style="margin: 24px 0;">
            <a href="${verifyUrl}" style="background:#059669;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600;">
              Verify Email Address
            </a>
          </p>
          <p style="font-size: 13px; color: #64748b;">This link expires in 24 hours. If you did not create a BodiFind account, you can ignore this email.</p>
        </div>
      `,
      devLabel: 'EMAIL_VERIFICATION',
      devUrl: verifyUrl,
    });
  }

  async sendPasswordResetEmail(to: string, fullName: string, rawToken: string): Promise<EmailSendResult> {
    const resetUrl = `${this.webOrigin}/reset-password?token=${encodeURIComponent(rawToken)}`;
    return this.send({
      to,
      subject: 'Reset your BodiFind password',
      html: `
        <div style="font-family: system-ui, sans-serif; color: #0f172a; max-width: 520px; margin: 0 auto;">
          <h2 style="color: #047857;">Password Reset Request</h2>
          <p>Hi ${this.escapeHtml(fullName)},</p>
          <p>We received a request to reset the password for your BodiFind account.</p>
          <p style="margin: 24px 0;">
            <a href="${resetUrl}" style="background:#059669;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600;">
              Reset Password
            </a>
          </p>
          <p style="font-size: 13px; color: #64748b;">This link expires in 1 hour. If you did not request a reset, you can safely ignore this message.</p>
        </div>
      `,
      devLabel: 'PASSWORD_RESET',
      devUrl: resetUrl,
    });
  }

  private async send(params: {
    to: string;
    subject: string;
    html: string;
    devLabel: string;
    devUrl: string;
  }): Promise<EmailSendResult> {
    if (this.resend) {
      const result = await this.resend.emails.send({
        from: this.fromAddress,
        to: params.to,
        subject: params.subject,
        html: params.html,
      });
      if (result.error) {
        this.logger.error(`Email send failed via Resend: ${result.error.message}`);
        return { delivered: false, mode: 'resend' };
      }
      return { delivered: true, mode: 'resend' };
    }

    if (!this.isProduction) {
      this.logger.warn(
        `[DEV ONLY — EMAIL NOT SENT] ${params.devLabel} link generated for local testing: ${params.devUrl}`,
      );
      return { delivered: false, mode: 'dev_console' };
    }

    this.logger.error(
      `Email provider is NOT configured in production (EMAIL_PROVIDER_API_KEY missing). Cannot send ${params.devLabel}.`,
    );
    return { delivered: false, mode: 'unconfigured' };
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
