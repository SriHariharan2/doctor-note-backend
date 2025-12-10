require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;
const ORIGIN = process.env.ORIGIN || '*';

app.use(express.json());
app.use(cors({ origin: ORIGIN }));

// connect to MongoDB
mongoose.connect(MONGODB_URI)
  .then(()=> console.log('MongoDB connected'))
  .catch(err => { console.error(err); process.exit(1); });

// schema & model
const patientSchema = new mongoose.Schema({
  Tokennumber: { type: String, required: true, unique: true },
  PatientName: { type: String, required: true },
  PatientAge: { type: String, required: true },
  Purposeofvisit: { type: String, required: true },
  dateofvisit: { type: String, required: true }
}, { timestamps: true });

const Patient = mongoose.model('Patient', patientSchema);

// routes
app.get('/api/patients', async (req, res) => {
  const patients = await Patient.find().sort({ Tokennumber: 1 });
  res.json(patients);
});

app.get('/api/patients/:token', async (req, res) => {
  const p = await Patient.findOne({ Tokennumber: req.params.token });
  if (!p) return res.status(404).json({ error: 'Not found' });
  res.json(p);
});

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
    if (err.code === 11000) return res.status(409).json({ error: 'Token exists' });
    res.status(500).json({ error: 'Server error' });
  }
});

app.delete('/api/patients/:token', async (req, res) => {
  const deleted = await Patient.findOneAndDelete({ Tokennumber: req.params.token });
  if (!deleted) return res.status(404).json({ error: 'Not found' });
  res.json({ message: 'Deleted' });
});

app.listen(PORT, () => console.log(`API running on ${PORT}`));
