const express = require("express");
const { MongoClient } = require("mongodb");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const backupJobs = new Map();

app.post("/api/backup", async (req, res) => {
  const { sourceUrl, destinationUrl } = req.body;

  if (!sourceUrl || !destinationUrl) {
    return res
      .status(400)
      .json({ error: "Both source and destination URLs are required" });
  }

  const jobId = Date.now().toString();
  backupJobs.set(jobId, {
    status: "in-progress",
    progress: 0,
    currentCollection: "",
    totalCollections: 0,
    documentsCopied: 0,
    totalDocuments: 0,
    collectionsProcessed: [],
    error: null,
  });

  res.json({ jobId });

  processBackup(jobId, sourceUrl, destinationUrl);
});

async function processBackup(jobId, sourceUrl, destinationUrl) {
  const job = backupJobs.get(jobId);
  let sourceClient, destClient;

  try {
    sourceClient = await MongoClient.connect(sourceUrl);
    destClient = await MongoClient.connect(destinationUrl);

    const sourceDb = sourceClient.db();
    const destDb = destClient.db();

    destDb.dropDatabase();

    const collections = await sourceDb.listCollections().toArray();
    job.totalCollections = collections.length;

    let totalDocs = 0;
    for (const coll of collections) {
      const count = await sourceDb
        .collection(coll.name)
        .estimatedDocumentCount();
      totalDocs += count;
    }
    job.totalDocuments = totalDocs;

    for (const coll of collections) {
      job.currentCollection = coll.name;

      const sourceColl = sourceDb.collection(coll.name);
      const destColl = destDb.collection(coll.name);

      const count = await sourceColl.countDocuments();
      const batchSize = 1000;
      let skip = 0;
      let docsCopied = 0;

      while (skip < count) {
        const documents = await sourceColl
          .find()
          .skip(skip)
          .limit(batchSize)
          .toArray();

        if (documents.length > 0) {
          await destColl.insertMany(documents, { ordered: false });
          docsCopied += documents.length;
          job.documentsCopied += documents.length;
          job.progress = Math.round(
            (job.documentsCopied / job.totalDocuments) * 100
          );
        }

        skip += batchSize;
      }

      job.collectionsProcessed.push({
        name: coll.name,
        documentCount: count,
      });
    }

    job.status = "completed";
    job.progress = 100;
  } catch (error) {
    job.status = "error";
    job.error = error.message;
  } finally {
    if (sourceClient) await sourceClient.close();
    if (destClient) await destClient.close();
  }
}

app.get("/api/status/:jobId", (req, res) => {
  const { jobId } = req.params;
  const job = backupJobs.get(jobId);

  if (!job) {
    return res.status(404).json({ error: "Job not found" });
  }

  res.json(job);
});

app.get("/api/progress/:jobId", (req, res) => {
  const { jobId } = req.params;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const sendProgress = () => {
    const job = backupJobs.get(jobId);

    if (!job) {
      res.write(`data: ${JSON.stringify({ error: "Job not found" })}\n\n`);
      return;
    }

    res.write(`data: ${JSON.stringify(job)}\n\n`);

    if (job.status === "completed" || job.status === "error") {
      clearInterval(intervalId);
      res.end();
    }
  };

  const intervalId = setInterval(sendProgress, 1000);
  sendProgress();

  req.on("close", () => {
    clearInterval(intervalId);
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
