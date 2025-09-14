"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.runRecommender = runRecommender;
const app_1 = require("./app");
// Initialize the Pinecone index - moved inside functions to avoid initialization issues
function getPcIndex() {
    return app_1.pc.index("cool-index");
}
async function runRecommender(employeeProfile) {
    const employeeSummary = summarizeEmployee(employeeProfile);
    await storeEmbeddings(employeeSummary, employeeProfile.id);
    const question = "Based on my skills and experience, what are the best learning resources, certifications, and projects I should focus on to grow in my role?";
    const result = await queryEmbeddings(question);
    const relevantInfo = result.matches[0].metadata?.info;
    if (relevantInfo) {
        return await askOpenAI(question, relevantInfo);
    }
    return "No recommendations could be generated at this time.";
}
function summarizeEmployee(employee) {
    const topSkills = [];
    const skillCounts = {};
    const skillRatings = {
        "Not Acquired": 0,
        Beginner: 1,
        Intermediate: 2,
        Advanced: 3,
        Expert: 4,
    };
    for (const cat of employee.skills) {
        for (const s of cat.skills) {
            topSkills.push({
                name: s.skillName,
                ratingName: s.skillRatingName,
                rating: skillRatings[s.skillRatingName] ?? 0,
                category: cat.skillCategoryName,
            });
        }
    }
    // sort by rating desc then alphabetically and take top 12
    topSkills.sort((a, b) => b.rating - a.rating || a.name.localeCompare(b.name));
    const top12 = topSkills
        .filter((s) => s.rating > 0)
        .map((s) => `${s.name} (${s.ratingName})`);
    // .slice(0, 12)
    // .map((s) => `${s.name} (${s.ratingName})`);
    const exp = employee.totalExperience
        ? `${employee.totalExperience.years} yrs ${employee.totalExperience.months} mos`
        : "N/A";
    const title = employee.jobTitle || "N/A";
    const name = employee.name || "Employee";
    const hasCerts = employee.hasNoCertificates ? "No" : "Yes";
    const summary = `${name} — ${title}. Experience: ${exp}. Has certifications? ${hasCerts}. Top skills: ${top12.join(", ")}.`;
    console.log("🚀 ~ summarizeEmployee ~ summary:", summary);
    return summary;
}
async function storeEmbeddings(employeeSummary, employeeId) {
    const embeddingResult = await app_1.openai_embedding.embeddings.create({
        model: process.env.OPENAI_DEPLOYMENT,
        input: employeeSummary,
    });
    const embedding = embeddingResult.data[0].embedding;
    const pcIndex = getPcIndex();
    await pcIndex.upsert([
        {
            id: `id-${employeeId}`,
            values: embedding,
            metadata: { info: employeeSummary },
        },
    ]);
}
async function queryEmbeddings(question) {
    const questionEmbeddingResult = await app_1.openai_embedding.embeddings.create({
        model: process.env.OPENAI_DEPLOYMENT,
        input: question,
    });
    // console.log("🚀 ~ queryEmbeddings ~ questionEmbeddingResult:", questionEmbeddingResult)
    const questionEmbedding = questionEmbeddingResult.data[0].embedding;
    console.log("🚀 ~ queryEmbeddings ~ questionEmbedding:", questionEmbedding);
    const pcIndex = getPcIndex();
    const queryResult = await pcIndex.query({
        vector: questionEmbedding,
        topK: 1,
        includeMetadata: true,
        includeValues: true,
    });
    return queryResult;
}
async function askOpenAI(question, employeeSummary) {
    const response = await app_1.openai_gpt4o.chat.completions.create({
        model: process.env.OPENAI_GPT_DEPLOYMENT,
        temperature: 0,
        messages: [
            {
                role: "system",
                content: `You are a helpful career-path recommender. 
        Your role is to analyze the employee's skill summary provided: ${employeeSummary}
        and recommend 4-5 courses, certifications, mentors, or hands-on projects to accelerate their growth.
        and Show "why recommended".Recommendations must be practical, personalized, and achievable within 3–6 months`,
                // content: `Answer the next question using this information: ${relevantInfo}`, // context injection
            },
            {
                role: "user",
                content: question,
            },
        ],
    });
    const responseMessage = response.choices[0].message;
    return responseMessage.content;
}
