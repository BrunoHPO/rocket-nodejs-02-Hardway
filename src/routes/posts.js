import {
  approvePostById,
  insertPost,
  findAllPosts,
  findPostById,
  findAllApprovedPosts,
  rejectPostById,
} from "../repositories/post-repository.js";
import { createPostDraft } from "../service/create-post-draft.js";
import { readJsonBody } from "../http/read-json-body.js";
import { hasValidApiKey } from "../http/verify-api-key.js";

export function registerPostRoutes(
  router,
  { createPostDraft: generatePostDraft = createPostDraft } = {},
) {
  router.get("/posts", async (req, res) => {
    const includeAll = new URL(req.url, "http://localhost").searchParams.get("include") === "all";

    if (includeAll && !hasValidApiKey(req)) {
      res.writeHead(403, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "Forbidden" }));
      return;
    }

    const posts = includeAll ? await findAllPosts() : await findAllApprovedPosts();

    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ data: posts }));
  });

  router.get("/posts/:id", async (req, res) => {
    const post = await findPostById(req.params.id);

    if (!post) {
      res.writeHead(404, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "Post not found" }));
      return;
    }

    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ data: post }));
  });

  router.patch("/posts/:id/approve", async (req, res) => {
    const post = await approvePostById(req.params.id);

    if (!post) {
      res.writeHead(404, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "Post not found" }));
      return;
    }

    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ data: post }));
  });

  router.delete("/posts/:id/reject", async (req, res) => {
    const post = await rejectPostById(req.params.id);

    if (!post) {
      res.writeHead(404, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "Post not found" }));
      return;
    }

    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ data: post }));
  });

  router.post("/posts/draft", async (req, res) => {
    try {
      const body = await readJsonBody(req);
      const draft = await generatePostDraft(body.idea);
      const post = await insertPost(draft);

      res.writeHead(201, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ data: post }));
    } catch (error) {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: error.message }));
    }
  });
}
