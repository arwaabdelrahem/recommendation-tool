import { Pinecone } from "@pinecone-database/pinecone";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import fs from "fs";
import { marked } from "marked";
import { AzureOpenAI } from "openai";
import path from "path";
import { runRecommender } from "./career-recommendation";
import { errorHandler } from "./middlewares/error-handler";

dotenv.config();

export const pc = new Pinecone({
  apiKey: process.env.PINECONE_KEY!,
});

export const openai_embedding = new AzureOpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
  endpoint: process.env.OPENAI_API_EMBEDDING_ENDPOINT!,
  apiVersion: process.env.OPENAI_API_EMBEDDING_VERSION!,
  deployment: process.env.OPENAI_EMBEDDING_DEPLOYMENT!,
});

export const openai_gpt4o = new AzureOpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
  endpoint: process.env.OPENAI_GPT_ENDPOINT!,
  apiVersion: process.env.OPENAI_GPT_VERSION!,
  deployment: process.env.OPENAI_GPT_DEPLOYMENT!,
});

const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json());

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.post("/recommend", async (req, res, next) => {
  try {
    const employee = req.body.data;
    employee.recommendations = await runRecommender(employee);
    // console.log("🚀 ~ recommendations:", employee.recommendations);

    const filePath = path.join(__dirname, "../../employee.json");
    fs.writeFileSync(filePath, JSON.stringify(employee, null, 2));

    return res.json({ status: "ok" });
  } catch (err) {
    console.error("Error recommender:", err);
    next(err);
  }
});

app.get("/", async (req, res, next) => {
  try {
    const filePath = path.join(__dirname, "../../employee.json");

    setTimeout(() => {
      const data = fs.readFileSync(filePath, "utf8");
      const employee = JSON.parse(data);
      const recommendationsHtml = marked.parse(employee.recommendations);

      res.render("index", {
        employeeId: employee.id,
        employeeName: employee.name,
        recommendationsHtml:
          recommendationsHtml ||
          "No recommendations could be generated at this time.",
      });
    }, 2000);
  } catch (error) {
    next(error);
  }
});

app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`🚀 Server running on http://localhost:${PORT}`)
);
