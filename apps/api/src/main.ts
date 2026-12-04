import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';

let cachedServer: any;

async function bootstrapServer() {
  if (!cachedServer) {
    const app = await NestFactory.create(AppModule);
    app.use(helmet());
    app.enableCors({ origin: true, credentials: true });
    app.setGlobalPrefix('api/v1');

    const config = new DocumentBuilder()
      .setTitle('M-Store API')
      .setVersion('1.0')
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);

    await app.init();
    cachedServer = app.getHttpAdapter().getInstance();
  }
  return cachedServer;
}

if (!process.env.VERCEL) {
  (async () => {
    const app = await NestFactory.create(AppModule);
    app.use(helmet());
    app.enableCors({ origin: true, credentials: true });
    app.setGlobalPrefix('api/v1');
    const port = process.env.PORT || 4000;
    await app.listen(port);
    console.log(`M-Store API running on http://localhost:${port}/api/v1`);
  })();
}

export default async function handler(req: any, res: any) {
  const server = await bootstrapServer();
  return server(req, res);
}
