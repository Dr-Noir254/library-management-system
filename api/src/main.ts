import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable global DTO validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  // Enable Cross-Origin Resource Sharing
  app.enableCors({
    origin: [
      "http://localhost:5173",
      process.env.CLIENT_URL,
    ].filter((origin): origin is string => Boolean(origin)),
    credentials: true,
  });

  await app.listen(process.env.PORT ?? 3000);
}

bootstrap();