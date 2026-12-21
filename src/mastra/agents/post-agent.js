import { Agent } from "@mastra/core/agent";

export const ID = "post-agent";

export const postAgent = new Agent({
  id: ID,
  name: "Post Agent",
  instructions: `Você escreve posts completos para um blog a partir de uma ideia curta.
Responda sempre em português.
O título deve ser específico e chamativo.
O conteúdo deve ser um artigo em Markdown, com introdução, desenvolvimento e conclusão.
Não inclua o título dentro do conteúdo.`,
  model: "openai/gpt-4o-mini",
});
