import { MediaController } from './media.controller.js';
import 'reflect-metadata';
import { Controller, Get, Module } from '@nestjs/common';
import { APP_GUARD, NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { isHosted, serveHostedSite } from './hosted.js';
import { Database } from './database.js';
import { AuthService } from './auth.service.js';
import { Mailer } from './mailer.js';
import { AuthController } from './auth.controller.js';
import { GoogleController } from './google.controller.js';
import { AdminController } from './admin.controller.js';
import { AuthRateGuard, OriginGuard, SessionGuard } from './security.js';
import { getConfig } from './config.js';
import { ProfileController } from './profile.controller.js';
import { LearningController } from './learning.controller.js';
import { ReviewController } from './review.controller.js';
import { ContentController } from './content.controller.js';
import { AnalyticsController } from './analytics.controller.js';
import { LevelCardController, SharedCardController } from './level-card.controller.js';
import { StudyTimeController } from './study-time.controller.js';
import { ReminderService } from './reminder.service.js';
import { TutorController } from './tutor.controller.js';
import { TutorService } from './tutor.service.js';
import { QuizChecks } from './quiz-checks.js';
import { TUTOR_PROVIDER } from './tutor-provider.js';
import { createTutorProvider } from './tutor-openai.js';
import { createPhotoCheck, PHOTO_CHECK } from './photo-check.js';

@Controller('health')
class HealthController {
  @Get() health() { return { status: 'ok' }; }
}

@Module({
  controllers: [TutorController, StudyTimeController, AnalyticsController, LevelCardController, SharedCardController, MediaController, AuthController, GoogleController, AdminController, HealthController, ProfileController, LearningController, ReviewController, ContentController],
  providers: [QuizChecks, TutorService, { provide: TUTOR_PROVIDER, useFactory: createTutorProvider, inject: [Database] }, { provide: PHOTO_CHECK, useFactory: createPhotoCheck, inject: [Database] }, Database, AuthService, Mailer, ReminderService, SessionGuard, AuthRateGuard, { provide: APP_GUARD, useClass: OriginGuard }],
})
class AppModule {}

export async function createApp() {
  getConfig();
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { logger: ['error', 'warn'], rawBody: false });
  app.setGlobalPrefix('api');
  if (isHosted()) serveHostedSite(app); else app.use(helmet());
  app.use(cookieParser());
  app.use((_req: unknown, res: { setHeader: (name: string, value: string) => void }, next: () => void) => {
    res.setHeader('Cache-Control', 'no-store'); next();
  });
  app.enableShutdownHooks();
  await app.init();
  return app;
}
