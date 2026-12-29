import http from "node:http";
import { handleDemoNotes } from "./demo-notes.mjs";

const port = Number(process.env.BACKEND_PORT ?? 3000);
const startupFailure = process.env.BACKEND_STARTUP_FAILURE === "true";

if (startupFailure) {
  throw new Error(
    "Configured backend startup failure at app/backend/server.mjs:7",
  );
}

const workItems = [
  { id: "review-build", title: "Review the latest build" },
  { id: "check-staging", title: "Check staging health" },
  { id: "review-test", title: "Review Playwright results" },
];

const server = http.createServer((request, response) => {
  if (request.url === "/health" && request.method === "GET") {
    response.writeHead(200, { "content-type": "application/json" });
    response.end(
      JSON.stringify({ status: "healthy", service: "ci-sandbox-backend" }),
    );
    return;
  }

  if (request.url === "/work-items" && request.method === "GET") {
    response.writeHead(200, {
      "content-type": "application/json",
      "cache-control": "no-store",
    });
    response.end(JSON.stringify(workItems));
    return;
  }

  if (request.url === "/demo-notes") {
    void handleDemoNotes(request, response);
    return;
  }

  response.writeHead(404, { "content-type": "application/json" });
  response.end(JSON.stringify({ error: "not_found" }));
});

server.listen(port, "127.0.0.1", () => {
  console.log(`ci-sandbox backend listening on ${port}`);
});
