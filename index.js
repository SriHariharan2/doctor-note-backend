require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

// === MIDDLEWARE ===
app.use(express.json());

// ✅ Allow ALL origins while developing
app.use(cors());    

// === MONGODB CONNECTION ===
mongoose
  .connect(MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

// === SCHEMA & MODEL ===
const patientSchema = new mongoose.Schema(
  {
    Tokennumber: { type: String, required: true, unique: true },
    PatientName: { type: String, required: true },
    PatientAge: { type: String, required: true },
    Purposeofvisit: { type: String, required: true },
    dateofvisit: { type: String, required: true },
  },
  { timestamps: true }
);

const Patient = mongoose.model('Patient', patientSchema);

// === ROUTES ===

// GET all patients
app.get('/api/patients', async (req, res) => {
  try {
    const patients = await Patient.find().sort({ Tokennumber: 1 });
    res.json(patients);
  } catch (err) {
    console.error('GET /api/patients error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET single patient by token
app.get('/api/patients/:token', async (req, res) => {
  try {
    const p = await Patient.findOne({ Tokennumber: req.params.token });
    if (!p) return res.status(404).json({ error: 'Not found' });
    res.json(p);
  } catch (err) {
    console.error('GET /api/patients/:token error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST create patient
app.post('/api/patients', async (req, res) => {
  const { Tokennumber, PatientName, PatientAge, Purposeofvisit, dateofvisit } = req.body;

  if (!Tokennumber || !PatientName || !PatientAge || !Purposeofvisit || !dateofvisit) {
    return res.status(400).json({ error: 'Missing fields' });
  }

  try {
    const newP = new Patient({ Tokennumber, PatientName, PatientAge, Purposeofvisit, dateofvisit });
    await newP.save();
    res.status(201).json(newP);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'TokenNumber Already Exist' });
    }
    console.error('POST /api/patients error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE one patient by token
app.delete('/api/patients/:token', async (req, res) => {
  try {
    const deleted = await Patient.findOneAndDelete({ Tokennumber: req.params.token });
    if (!deleted) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error('DELETE /api/patients/:token error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE all patients
app.delete('/api/patients', async (req, res) => {
  try {
    await Patient.deleteMany({});
    res.json({ message: 'All patients deleted' });
  } catch (err) {
    console.error('DELETE /api/patients error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// === START SERVER ===
app.listen(PORT, () => {
  console.log(`API running on ${PORT}`);
});
