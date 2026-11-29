import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { RecaptchaBridgeController } from './recaptcha-bridge.controller';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { DoctorsModule } from './doctors/doctors.module';
import { PatientsModule } from './patients/patients.module';
import { PatientClinicalHistoryModule } from './patient-clinical-history/patient-clinical-history.module';
import { AnalysesModule } from './analyses/analyses.module';
import { AnalisisPiel360Module } from './youcam/youcam.module';
import { FitzpatrickModule } from './fitzpatrick/fitzpatrick.module';
import { AnalisisDermaPiel360Module } from './skiniver/skiniver.module';
import { EncyclopediaModule } from './encyclopedia/encyclopedia.module';
import { SubscriptionsModule } from './subscriptions/subscriptions.module';
import { PaymentsModule } from './payments/payments.module';
import { BillingModule } from './billing/billing.module';
import { PlansModule } from './plans/plans.module';
import { StorageModule } from './storage/storage.module';
import { AdminModule } from './admin/admin.module';
import { RolesModule } from './roles/roles.module';
import { HealthModule } from './health/health.module';
import { LeadsModule } from './leads/leads.module';
import { SupportModule } from './support/support.module';
import { LegalModule } from './legal/legal.module';
import { ReferralReportModule } from './referral-report/referral-report.module';
import { MailModule } from './mail/mail.module';
import { SmsModule } from './sms/sms.module';
import { CommonModule } from './common/common.module';
import { MessagesModule } from './messages/messages.module';
import { NotificationsModule } from './notifications/notifications.module';
import { ProductsModule } from './products/products.module';
import { RoutinesModule } from './routines/routines.module';
import { TreatmentsModule } from './treatments/treatments.module';
import { SkinAgeRulesModule } from './skin-age-rules/skin-age-rules.module';
import { FitzpatrickRulesModule } from './fitzpatrick-rules/fitzpatrick-rules.module';
import { DoctorReportsModule } from './doctor-reports/doctor-reports.module';
import { EmailTemplatesModule } from './email-templates/email-templates.module';
import { ReportsModule } from './reports/reports.module';
import { ParametersModule } from './parameters/parameters.module';
import { AgendaModule } from './agenda/agenda.module';
import { AnalysisConditionsModule } from './analysis-conditions/analysis-conditions.module';
import { AppConfigModule } from './app-config/app-config.module';
import { OrganizationsModule } from './organizations/organizations.module';
import { ReferralReportModule } from './referral-report/referral-report.module';
import { SpecialtyAccessModule } from './specialty-access/specialty-access.module';
import { ModeratorsModule } from './moderators/moderators.module';
import { SpecialtiesModule } from './specialties/specialties.module';
import { LaborTechnicianProfilesModule } from './labor-technician-profiles/labor-technician-profiles.module';
import { BrandingModule } from './branding/branding.module';
import { SupportModule } from './support/support.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    ScheduleModule.forRoot(),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: {
          url: config.getOrThrow<string>('REDIS_URL'),
          // Sin tope, ioredis reintenta para siempre con backoff creciente —
          // en local/CI sin Redis eso deja timers de reconexión colgando
          // entre tests. Tras 5 intentos se rinde (BullMQ seguirá encolando
          // en memoria y lo reintentará cuando Redis vuelva a estar arriba).
          retryStrategy: (times: number) =>
            times > 5 ? null : Math.min(times * 200, 2000),
        },
      }),
    }),
    PrismaModule,
    SpecialtyAccessModule,
    CommonModule,
    MailModule,
    SmsModule,
    AuthModule,
    UsersModule,
    DoctorsModule,
    PatientsModule,
    PatientClinicalHistoryModule,
    MessagesModule,
    NotificationsModule,
    AnalysesModule,
    AnalisisPiel360Module,
    FitzpatrickModule,
    AnalisisDermaPiel360Module,
    EncyclopediaModule,
    SubscriptionsModule,
    PaymentsModule,
    BillingModule,
    PlansModule,
    StorageModule,
    AdminModule,
    RolesModule,
    HealthModule,
    LeadsModule,
    SupportModule,
    LegalModule,
    ReferralReportModule,
    ProductsModule,
    RoutinesModule,
    TreatmentsModule,
    SkinAgeRulesModule,
    FitzpatrickRulesModule,
    DoctorReportsModule,
    EmailTemplatesModule,
    ReportsModule,
    ParametersModule,
    AgendaModule,
    AnalysisConditionsModule,
    AppConfigModule,
    OrganizationsModule,
    ReferralReportModule,
    ModeratorsModule,
    SpecialtiesModule,
    LaborTechnicianProfilesModule,
    BrandingModule,
    SupportModule,
  ],
  controllers: [AppController, RecaptchaBridgeController],
  providers: [AppService, { provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
