import { createServer } from "node:http";

const { API_PORT, API_HOST, API_PROTOCOL } = process.env

const posts = []

const server = createServer((req, res) => {
  const { url, method } = req
  console.log(url)
  const paths = url.split("?").filter(Boolean)
  const path = paths.at(0) || '/'
  

  if (path == "/posts" && method == "GET") {
    res.writeHead(200, { "Content-Type": "application/json" })
    return res.end(JSON.stringify({ data: posts}))
  }

  res.writeHead(404, { "Content-Type": "application/json" })
  return res.end(JSON.stringify({ message: "Not found" }))
})

server.listen(API_PORT, API_HOST, () => {
  console.log(`Server running at ${API_PROTOCOL}://${API_HOST}:${API_PORT}`)
  console.log("Press CTRL+C for closing it")
})
