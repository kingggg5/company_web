const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const uri = "mongodb+srv://king:110341@cluster0.hw2qkqj.mongodb.net/orgChartDB?appName=Cluster0";

mongoose.connect(uri)
  .then(() => console.log('MongoDB Atlas Connected'))
  .catch(err => console.error('MongoDB Connection Error:', err));

const PositionSchema = new mongoose.Schema({
  name: String,
  nameThai: String,
  nameChinese: String, 
  nameVietnam: String,
  section: String,
  salaryType: String
});
const Position = mongoose.model('Position', PositionSchema);

const OrgChartSchema = new mongoose.Schema({
  levels: Array
});
const OrgChart = mongoose.model('OrgChart', OrgChartSchema);

app.get('/api/positions', async (req, res) => {
  try {
    const positions = await Position.find();
    res.json(positions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/positions', async (req, res) => {
  try {
    const newPos = new Position(req.body);
    await newPos.save();
    res.json(newPos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/positions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await Position.findByIdAndDelete(id);
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/org-chart', async (req, res) => {
  try {
    await OrgChart.deleteMany({});
    const chart = new OrgChart({ levels: req.body.levels });
    await chart.save();
    res.json({ message: 'Saved' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/org-chart', async (req, res) => {
  try {
    const chart = await OrgChart.findOne();
    res.json(chart ? chart.levels : []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/positions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updatedPos = await Position.findByIdAndUpdate(id, req.body, { new: true });
    res.json(updatedPos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => console.log('Server running on port 3000'));