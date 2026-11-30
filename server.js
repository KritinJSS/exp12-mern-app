require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

// Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err.message));

// Note model
const Note = mongoose.model(
  "Note",
  new mongoose.Schema({ title: String, text: String }, { timestamps: true })
);

// Catch errors from async routes
const wrap = (fn) => (req, res) =>
  fn(req, res).catch((err) => res.status(500).json({ message: err.message }));

// READ all notes
app.get("/api/notes", wrap(async (req, res) => {
  res.json(await Note.find().sort({ createdAt: 1 }));
}));

// CREATE a note
app.post("/api/notes", wrap(async (req, res) => {
  const note = await Note.create({ title: req.body.title, text: req.body.text });
  res.status(201).json(note);
}));

// UPDATE a note
app.put("/api/notes/:id", wrap(async (req, res) => {
  const note = await Note.findByIdAndUpdate(
    req.params.id,
    { title: req.body.title, text: req.body.text },
    { new: true }
  );
  res.json(note);
}));

// DELETE a note
app.delete("/api/notes/:id", wrap(async (req, res) => {
  await Note.findByIdAndDelete(req.params.id);
  res.json({ message: "Note deleted" });
}));

// Serve the React build
app.use(express.static(path.join(__dirname, "client", "dist")));
app.use((req, res) => {
  res.sendFile(path.join(__dirname, "client", "dist", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});