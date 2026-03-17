import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Enable CORS for frontend
  app.enableCors();
  
  // Enable validation with auto-transform
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, // Strip away properties that don't have decorators
    forbidNonWhitelisted: true, // Throw error if non-whitelisted properties are sent
    transform: true, // Automatically transform payloads to DTO instances
    transformOptions: {
      enableImplicitConversion: true, // Convert strings to numbers automatically
    },
  }));
  
  // Swagger configuration
  const config = new DocumentBuilder()
    .setTitle('Local Digital Economy Platform API')
    .setDescription('API for youth skills, jobs, businesses, and government programs')
    .setVersion('1.0')
    .addTag('auth', 'Authentication endpoints')
    .addTag('users', 'User management')
    .addTag('skills', 'Youth skill profiles')
    .addTag('jobs', 'Job posting and applications')
    .addTag('businesses', 'Business directory')
    .addTag('programs', 'Government programs')
    .addBearerAuth()
    .build();
    
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document);
  
  // Using port 8000
  const port = process.env.PORT || 8000;
  await app.listen(port);
  
  console.log(`✅ Application is running on: http://localhost:${port}`);
  console.log(`📚 Swagger documentation: http://localhost:${port}/api-docs`);
}
bootstrap();