import cors from "@fastify/cors";
import Fastify from "fastify";
import { planRoutes } from "./routes/plan";

const app = Fastify({
  logger: true,
});

// REGISTRE APENAS UMA VEZ E REMOVA O "AWAIT" DUPLICADO
await app.register(cors, {
  origin: "*",
  methods: ["GET", "POST"],
});

// O trecho abaixo que estava repetido FOI REMOVIDO

app.get("/teste", (req, res) => {
  res.send("Hello World");
});

app.register(planRoutes);

app
  .listen({ port: Number(process.env.PORT) || 3333, host: "0.0.0.0" })
  .then(() => {
    console.log("Server is running on port 3333");
  })
  .catch((err) => {
    app.log.error(err);
    process.exit(1);
  });