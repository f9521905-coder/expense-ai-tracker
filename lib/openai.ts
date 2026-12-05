import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { z } from "zod";
import { CATEGORIES } from "@/models/Expense";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const MODEL = process.env.OPENAI_MODEL || "gpt-5-mini";

const AnalysisSchema = z.object({
  items: z.array(
    z.object({
      type: z.enum(["expense", "income"]),
      item: z.string().describe("品項或用途，簡短描述"),
      amount: z.number().describe("金額，正數"),
      currency: z.string().describe("ISO 幣別代碼，未提及時用 TWD"),
      category: z.enum(CATEGORIES),
      date: z.string().describe("YYYY-MM-DD，依今天日期推算「昨天」等相對日期，未提及時用今天"),
      note: z.string().describe("其他補充資訊，沒有就空字串"),
    })
  ),
  summary: z.string().describe("用一句繁體中文總結這段記帳內容"),
});

export type Analysis = z.infer<typeof AnalysisSchema>;

export async function analyzeText(text: string): Promise<Analysis> {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Taipei" }).format(new Date());

  const response = await openai.responses.parse({
    model: MODEL,
    input: [
      {
        role: "system",
        content:
          `你是記帳助理。從使用者的文字中找出所有收入與支出，每一筆拆成一個 item。` +
          `今天是 ${today}（台灣時間）。文字中沒有任何收支時，items 回傳空陣列。`,
      },
      { role: "user", content: text },
    ],
    text: { format: zodTextFormat(AnalysisSchema, "expense_analysis") },
  });

  if (!response.output_parsed) throw new Error("OpenAI 沒有回傳可解析的結果");
  return response.output_parsed;
}
