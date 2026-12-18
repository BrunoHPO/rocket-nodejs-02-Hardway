import { nanoid } from "nanoid"
import { z } from "zod"
import { mastra } from "../mastra/index.js"
import { ID } from "../mastra/agents/post-agent.js"

const postDraftSchema = z.object({
  title: z.string().describe("Título curto e claro do post"),
  content: z.string().describe("Conteúdo completo do post em Markdown"),
})

export async function createPostDraft(ideia) {
  const agent = mastra.getAgentById(ID)
  const response = await agent.generate(
    `Crie um post completo a partir desta ideia: ${ideia}`,
    {
      structuredOutput: {
        schema: postDraftSchema,
      },
    },
  )

  return {
    id: nanoid(),
    title: response.object.title,
    content: response.object.content,
    published_at: null,
    created_at: new Date().toISOString(),
    approved_at: null,
    rejected_at: null,
  }
}
