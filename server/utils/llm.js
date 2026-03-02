import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

export async function generateAnswer(question, relevantDocs) {
  const llm = new ChatGoogleGenerativeAI({
    apiKey: process.env.GEMINI_API_KEY,
    model: "gemini-2.5-flash",
    temperature: 0.3,
    maxOutputTokens: 2048,
  });

  const context = relevantDocs
    .map((doc, i) => `[Source ${i + 1}: ${doc.metadata.source}]\n${doc.pageContent}`)
    .join("\n\n---\n\n");

  const messages = [
    new SystemMessage(`You are a helpful AI assistant that answers questions based on the provided context documents. 
Always base your answers on the context provided. If the answer is not in the context, say so clearly.
Be concise, accurate, and cite which sources you used.`),
    new HumanMessage(`Context:\n${context}\n\nQuestion: ${question}`),
  ];

  const response = await llm.invoke(messages);
  return response.content;
}
