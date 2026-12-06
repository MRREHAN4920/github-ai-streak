
import { GoogleGenAI } from "@google/genai";
import fs from "node:fs";
import path from "node:path";

async function generateDailyCode() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing.");
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    Generate one useful, original JavaScript utility function,
    algorithm solution, or React helper.

    Requirements:
    1. Write clean, working JavaScript.
    2. Include a short explanation as a comment.
    3. Include the complete code.
    4. Include a usage example as a comment.
    5. Return ONLY raw JavaScript.
    6. Do not use Markdown code fences.
    7. Avoid repeating common examples.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: prompt
  });

  const code = response.text?.trim();

  if (!code) {
    throw new Error("Gemini returned an empty response.");
  }

  // Get today's date in Indian Standard Time.
  const dateParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date());

  const date = Object.fromEntries(
    dateParts.map(part => [part.type, part.value])
  );

  const today = `${date.year}-${date.month}-${date.day}`;

  const directory = path.join(process.cwd(), "solutions");

  fs.mkdirSync(directory, { recursive: true });

  const filePath = path.join(directory, `${today}.js`);

  fs.writeFileSync(filePath, code + "\n", "utf8");

  console.log(`Successfully generated code for ${today}`);
  console.log(`Saved to: ${filePath}`);
}

generateDailyCode().catch(error => {
  console.error("AI Agent Error:", error.message);
  process.exitCode = 1;
});
