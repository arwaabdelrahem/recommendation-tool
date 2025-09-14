"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.openai_gpt4o = exports.openai_embedding = exports.pc = void 0;
const pinecone_1 = require("@pinecone-database/pinecone");
const dotenv_1 = __importDefault(require("dotenv"));
const express_1 = __importDefault(require("express"));
const openai_1 = require("openai");
const path_1 = __importDefault(require("path"));
const career_recommendation_1 = require("./career-recommendation");
dotenv_1.default.config();
exports.pc = new pinecone_1.Pinecone({
    apiKey: process.env.PINECONE_KEY,
});
exports.openai_embedding = new openai_1.AzureOpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    endpoint: process.env.OPENAI_API_EMBEDDING_ENDPOINT,
    apiVersion: process.env.OPENAI_API_EMBEDDING_VERSION,
    deployment: process.env.OPENAI_EMBEDDING_DEPLOYMENT,
});
exports.openai_gpt4o = new openai_1.AzureOpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    endpoint: process.env.OPENAI_GPT_ENDPOINT,
    apiVersion: process.env.OPENAI_GPT_VERSION,
    deployment: process.env.OPENAI_GPT_DEPLOYMENT,
});
const app = (0, express_1.default)();
app.set("view engine", "ejs");
app.set("views", path_1.default.join(__dirname, "views"));
app.use(express_1.default.urlencoded({ extended: true, limit: "2mb" }));
app.use(express_1.default.json());
app.use(express_1.default.static(path_1.default.join(__dirname, "public")));
app.get("/", (req, res) => {
    res.render("index");
});
app.post("/recommend", async (req, res) => {
    try {
        const employeeProfile = JSON.parse(req.body.employeeJson);
        const recommendations = await (0, career_recommendation_1.runRecommender)(employeeProfile);
        console.log("🚀 ~ recommendations:", recommendations);
        res.render("results", { recommendations });
    }
    catch (err) {
        console.error("Error:", err);
        res.status(500).send("Failed to generate recommendations.");
    }
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
