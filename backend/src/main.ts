import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const allowedOrigins = new Set(
    [
      process.env.FRONTEND_ORIGIN,
      'http://localhost:3000',
      'http://localhost:3006',
    ].filter((origin): origin is string => Boolean(origin)),
  );

  app.enableCors({
    origin: Array.from(allowedOrigins),
    credentials: true,
  });
  await app.listen(process.env.PORT ?? 3001);
}
void bootstrap();
