import { Injectable } from '@nestjs/common';
import nodemailer from 'nodemailer';
import { getConfig } from './config.js';
import { reminderMessage } from './reminders.js';

@Injectable()
export class Mailer {
  private config = getConfig();
  private transport = nodemailer.createTransport({
    host: this.config.SMTP_HOST, port: this.config.SMTP_PORT,
    secure: this.config.SMTP_SECURE === 'true',
    requireTLS: this.config.NODE_ENV === 'production',
    auth: this.config.SMTP_USER ? { user: this.config.SMTP_USER, pass: this.config.SMTP_PASSWORD } : undefined,
    connectionTimeout: 5000, socketTimeout: 10000,
  });

  async sendReminder(email: string, language: string, deliveryId: string) {
    const message = reminderMessage(language, this.config.APP_ORIGIN);
    const result = await this.transport.sendMail({ from: this.config.MAIL_FROM, to: email, ...message, messageId: `<reminder-${deliveryId}@zhpath.local>` });
    if (!result.accepted.length) throw new Error('SMTP did not accept reminder');
  }

  async send(email: string, purpose: 'VERIFY_EMAIL' | 'RESET_PASSWORD', token: string, language = 'ru') {
    const page = purpose === 'VERIFY_EMAIL' ? 'verify-email' : 'reset-password';
    const link = `${this.config.APP_ORIGIN}/#/${page}?token=${token}`;
    await this.transport.sendMail({ from: this.config.MAIL_FROM, to: email, ...accountMessage(purpose, language, link) });
  }
}

const accountTexts = {
  ru: {
    VERIFY_EMAIL: { subject: 'Подтвердите email — ZhPath', intro: 'ZhPath — платформа для изучения китайского, японского и корейского языков шаг за шагом: уроки, повторение слов и ИИ-помощник.', action: 'Чтобы начать учиться, подтвердите адрес — откройте ссылку:', after: 'После подтверждения войдите в аккаунт с email и паролем, которые вы указали. Ссылка действует 24 часа.' },
    RESET_PASSWORD: { subject: 'Восстановление пароля — ZhPath', intro: 'Вы запросили восстановление доступа к ZhPath.', action: 'Чтобы задать новый пароль, откройте ссылку:', after: 'Ссылка действует 30 минут.' },
    hello: 'Здравствуйте!', ignore: 'Ссылка одноразовая. Если вы не запрашивали это письмо, просто проигнорируйте его.', team: 'Команда ZhPath',
  },
  kk: {
    VERIFY_EMAIL: { subject: 'Email-ді растаңыз — ZhPath', intro: 'ZhPath — қытай және жапон тілдерін қадам-қадаммен үйренуге арналған платформа: сабақтар, сөздерді қайталау және ЖИ-көмекші.', action: 'Оқуды бастау үшін мекенжайды растаңыз — сілтемені ашыңыз:', after: 'Растағаннан кейін көрсеткен email және құпиясөзбен аккаунтқа кіріңіз. Сілтеме 24 сағат жарамды.' },
    RESET_PASSWORD: { subject: 'Құпиясөзді қалпына келтіру — ZhPath', intro: 'Сіз ZhPath аккаунтына қолжетімділікті қалпына келтіруді сұрадыңыз.', action: 'Жаңа құпиясөз орнату үшін сілтемені ашыңыз:', after: 'Сілтеме 30 минут жарамды.' },
    hello: 'Сәлеметсіз бе!', ignore: 'Сілтеме бір рет қана жарамды. Егер бұл хатты сұрамаған болсаңыз, оны елемеңіз.', team: 'ZhPath командасы',
  },
  en: {
    VERIFY_EMAIL: { subject: 'Confirm your email — ZhPath', intro: 'ZhPath is a platform for learning Chinese and Japanese step by step: lessons, word review and an AI tutor.', action: 'To start learning, confirm your address by opening this link:', after: 'After confirming, sign in with the email and password you chose. The link is valid for 24 hours.' },
    RESET_PASSWORD: { subject: 'Reset your password — ZhPath', intro: 'You asked to restore access to ZhPath.', action: 'To set a new password, open this link:', after: 'The link is valid for 30 minutes.' },
    hello: 'Hello!', ignore: 'The link works once. If you did not request this email, just ignore it.', team: 'The ZhPath team',
  },
};

/** Account email text (verify / reset) in the learner's interface language; falls back to Russian. */
export function accountMessage(purpose: 'VERIFY_EMAIL' | 'RESET_PASSWORD', language: string, link: string) {
  const texts = accountTexts[language as keyof typeof accountTexts] ?? accountTexts.ru;
  const body = texts[purpose];
  return { subject: body.subject, text: [texts.hello, body.intro, `${body.action}\n${link}`, body.after, texts.ignore, texts.team].join('\n\n') };
}
