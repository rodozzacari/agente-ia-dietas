import type { FastifyInstance } from "fastify";
import { generateDietPlan } from "../agent";
import { DietPlanRequestSchema } from "../types";

export async function planRoutes(app: FastifyInstance) {
  app.post("/plan", async (request, reply) => {
    
    // 1. PRIMEIRO VALIDA OS DADOS
    const parse = DietPlanRequestSchema.safeParse(request.body);
    
    if (!parse.success) {
      // Se cair aqui, ele envia JSON normal. O erro 500 para de acontecer.
      return reply.status(400).send({
        error: "ValidationError",
        details: parse.error.flatten((issue) => issue.message),
      });
    }

    // 2. SE PASSOU NA VALIDAÇÃO, AÍ SIM CONFIGURA O STREAM
    reply.raw.setHeader("Access-Control-Allow-Origin", "*");
    reply.raw.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    reply.raw.setHeader("Cache-Control", "no-cache");
    reply.raw.setHeader("Connection", "keep-alive");

    try {
      for await (const delta of generateDietPlan(parse.data)) {
        reply.raw.write(delta);
      }
      reply.raw.end();
    } catch (err: any) {
      request.log.error(err);

      const isQuotaError =
        err?.status === 429 || err?.statusCode === 429 ||
        (err?.response?.status === 429);

      const errorMessage = isQuotaError
        ? "Quota OpenAI excedida (429). Verifique plano/billing e tente novamente." 
        : err?.message || "Erro interno ao gerar plano de dieta.";

      reply.raw.write(`event: error\ndata: ${JSON.stringify(errorMessage)}\n\n`);
      reply.raw.end();
    }

    // Apenas return, sem o "reply"
    return;
  });
}