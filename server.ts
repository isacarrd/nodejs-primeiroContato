import { fastifySwagger } from "@fastify/swagger";
import fastify from "fastify";
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from "fastify-type-provider-zod";
import { createCourseRoute } from "./src/routes/create-couse.ts";
import { getCourseByIdRoute } from "./src/routes/get-course-by-id.ts";
import { getCoursesRoute } from "./src/routes/get-courses.ts";
import scalarAPIReference from '@scalar/fastify-api-reference' 

const server = fastify({
  logger: {
    transport: {
      target: "pino-pretty",
      options: {
        translateTime: "HH:MM:ss Z",
        ignore: "pid,hostname",
      },
    },
  },
}).withTypeProvider<ZodTypeProvider>();

// --- 1. CONFIGURAÇÃO BASE ---

server.setValidatorCompiler(validatorCompiler);
server.setSerializerCompiler(serializerCompiler);

if (process.env.NODE_ENV === "development") {
  server.register(fastifySwagger, {
    openapi: {
      info: {
        title: "Desafio Node.js",
        version: "1.0.0",
      },
    },
    transform: jsonSchemaTransform,
  });

  server.register(scalarAPIReference, {
    routePrefix: "/docs",
  });
}

// --- 3. REGISTRO DAS ROTAS DA APLICAÇÃO ---

server.register(createCourseRoute);
server.register(getCoursesRoute);
server.register(getCourseByIdRoute);

// --- 4. INICIALIZAÇÃO ---

// Definimos o host: "0.0.0.0" para garantir que a conexão funcione
server
  .listen({ port: 3333, host: "0.0.0.0" })
  .then(() => {
    console.log("HTTP server running!");
    console.log(
      `Rotas: http://localhost:3333/courses e http://localhost:3333/docs`
    );
  })
  .catch((err) => {
    console.error("Erro fatal ao iniciar o servidor:", err);
    process.exit(1);
  });
