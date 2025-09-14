import { openai_embedding, openai_gpt4o, pc } from "./app";

function getPcIndex() {
  return pc.index("cool-index");
}

export async function runRecommender(employeeProfile: any) {
  console.log("🚀 ~ runRecommender ~ runRecommender:");
  const employeeSummary = summarizeEmployee(employeeProfile);
  await storeEmbeddings(employeeSummary, employeeProfile.id);

  const question = `Based on ${employeeProfile.name}'s skills and experience, what are the best learning resources, certifications, and projects he/she should focus on to grow in his/her role?`;
  const result = await queryEmbeddings(question, employeeProfile.id);

  const relevantInfo = result.matches[0]?.metadata?.info;
  if (relevantInfo) {
    return await askOpenAI(question, relevantInfo as string);
  }

  return "No recommendations could be generated at this time.";
}

function summarizeEmployee(employee: any) {
  const topSkills = [];
  const skillCounts = {};
  const skillRatings: { [key: string]: number } = {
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

  topSkills.sort((a, b) => b.rating - a.rating || a.name.localeCompare(b.name));
  const skills = topSkills
    .filter((s) => s.rating > 0)
    .map((s) => `${s.name} (${s.ratingName})`);

  const exp = employee.totalExperience
    ? `${employee.totalExperience.years} yrs ${employee.totalExperience.months} mos`
    : "N/A";
  const title = employee.jobTitle || "N/A";
  const name = employee.name || "Employee";
  const hasCerts = employee.hasNoCertificates ? "No" : "Yes";

  const summary = `${name} — ${title}. Experience: ${exp}. Has certifications? ${hasCerts}. Top skills: ${skills.join(
    ", "
  )}.`;
  return summary;
}

async function storeEmbeddings(employeeSummary: any, employeeId: any) {
  const embeddingResult = await openai_embedding.embeddings.create({
    model: process.env.OPENAI_DEPLOYMENT!,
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

async function queryEmbeddings(question: string, employeeId: any) {
  const questionEmbeddingResult = await openai_embedding.embeddings.create({
    model: process.env.OPENAI_DEPLOYMENT!,
    input: question,
  });
  const questionEmbedding = questionEmbeddingResult.data[0].embedding;

  const pcIndex = getPcIndex();
  const queryResult = await pcIndex.query({
    id: `id-${employeeId}`,
    topK: 1,
    includeMetadata: true,
    includeValues: true,
  });

  return queryResult;
}

async function askOpenAI(question: string, employeeSummary: string) {
  const response = await openai_gpt4o.chat.completions.create({
    model: process.env.OPENAI_GPT_DEPLOYMENT!,
    temperature: 0,
    messages: [
      {
        role: "system",
        content: `You are a helpful career-path recommender. 
        Your role is to analyze the employee's skill summary provided: ${employeeSummary}
        and recommend 4-5 courses, certifications, mentors, or hands-on projects to accelerate their growth.
        and Show "why recommended".Recommendations must be practical, personalized, and achievable within 3–6 months,
        returning the response in a friendly format like you are talking to the employee.`,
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
