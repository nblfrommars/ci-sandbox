import { randomUUID } from 'node:crypto';
import { MongoClient } from 'mongodb';

const mongoUri = process.env.MONGODB_URI?.trim();
const database = process.env.MONGODB_DATABASE?.trim() || 'ci_sandbox';
const limit = 20;
const memoryNotes = [];
let mongoClient;

function notesCollection() {
  if (!mongoUri) return null;
  mongoClient ??= new MongoClient(mongoUri, { serverSelectionTimeoutMS: 5000, timeoutMS: 8000 });
  return mongoClient.db(database).collection('demo_notes');
}

function sendJson(response, status, payload) {
  response.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' });
  response.end(JSON.stringify(payload));
}

async function readNote(request) {
  const chunks = [];
  let bytes = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    bytes += chunk.length;
    if (bytes > 4096) {
      request.resume();
      return { status: 413, error: 'request_too_large' };
    }
    chunks.push(chunk);
  }

  try {
    const input = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    const text = typeof input?.text === 'string' ? input.text.trim() : '';
    if (text.length > 0 && text.length <= 120) return { text };
  } catch {
    return { status: 400, error: 'invalid_json' };
  }
  return { status: 400, error: 'invalid_note' };
}

export async function handleDemoNotes(request, response) {
  try {
    if (request.method === 'GET') {
      const collection = notesCollection();
      const notes = collection
        ? (await collection.find({}, { projection: { text: 1 } }).sort({ _id: -1 }).limit(limit).toArray())
            .map(({ _id, text }) => ({ id: _id.toHexString(), text }))
        : memoryNotes;
      sendJson(response, 200, notes);
      return;
    }

    if (request.method !== 'POST') {
      response.setHeader('Allow', 'GET, POST');
      sendJson(response, 405, { error: 'method_not_allowed' });
      return;
    }
    if (request.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      sendJson(response, 415, { error: 'expected_json' });
      return;
    }

    const input = await readNote(request);
    if (input.error) {
      sendJson(response, input.status, { error: input.error });
      return;
    }

    const collection = notesCollection();
    const text = input.text;
    let id;
    if (collection) {
      const result = await collection.insertOne({ text, createdAt: new Date() });
      id = result.insertedId.toHexString();
    } else {
      id = randomUUID();
      memoryNotes.unshift({ id, text });
      if (memoryNotes.length > limit) memoryNotes.pop();
    }
    sendJson(response, 201, { id, text });
  } catch {
    // These errors can contain connection parameters. Keep them out of app logs.
    if (!response.destroyed && !response.headersSent) {
      sendJson(response, 503, { error: 'notes_unavailable' });
    }
  }
}
