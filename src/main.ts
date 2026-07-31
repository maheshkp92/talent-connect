import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Register cookie parser middleware
  app.use(cookieParser());
  // app.use(new ValidationPipe({ whitelist: true }));

  app.enableCors({
    origin: [
      'http://localhost:5173', // Vite / Vue
    ],
    methods: ['GET', 'POST', 'PATCH'],
    credentials: true, // Allow cookies and authorization headers
  });

  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
