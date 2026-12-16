import { createServer } from "node:http";

const server = createServer((req, res) => {

  const {url, headers, method} = req
  const path = url.split("?")[0]
  const params = url.split("?")[1]?.split("&").map(item => item.split("=")) || []

  console.log("Method: ", method)
  console.log("Path: ", path)
  console.log("Params: ", params)
  console.log("Headers: ", headers)

  if (path == "/products" && method == "GET") {
    res.writeHead(200, { "Content-Type": "application/json" })
    return res.end(JSON.stringify({ message: "Products"}))
  }

  if (path == "/products" && method == "POST") {
    const bodyBuffer = []
    let body = null

    req.on("data", (chunk) => bodyBuffer.push(chunk))

    req.on("end", () => {
      const bodyString = Buffer.concat(bodyBuffer).toString()
      body = JSON.parse(bodyString)

      res.writeHead(201, { "Content-Type": "application/json" })
      return res.end(JSON.stringify({ message: "Products created", body}))
    })
    return
  }
  
  res.writeHead(404, { "Content-Type": "application/json" })
  return res.end(JSON.stringify({ message: "Not found" }))
})

server.listen(8080, () => {
  console.log("Server running at http://localhost:8080")
})
