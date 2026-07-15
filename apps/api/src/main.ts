// Entry point — boots the Nest HTTP server. Runs on Node (not the edge); Supabase
// data access needs a real Node runtime, unlike apps/web's Clerk middleware.
import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { initSentry } from "./sentry";
import { AppModule } from "./app.module";

initSentry();

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors(); // tighten to specific origins (apps/web, apps/mobile) before production
  await app.listen(process.env.PORT ?? 4000);
}

bootstrap();
