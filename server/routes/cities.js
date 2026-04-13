import express from 'express';
import { fetchCityData } from '../services/censusService.js';
import { fetchLifeExpectancy } from '../services/lifeExpectancyService.js';
import { computeScore, generateInsights } from '../services/scoreService.js';

const router = express.Router();

async function buildCityProfile(city, state) {
  const [censusData, lifeExp] = await Promise.all([
    fetchCityData(city, state),
    fetchLifeExpectancy(city, state),
  ]);

  const metrics = {
    ...censusData.metrics,
    lifeExpectancy: lifeExp?.value ?? null,
  };

  return {
    ...censusData,
    county: lifeExp?.county ?? null,
    metrics,
    score: computeScore(metrics),
  };
}

router.get('/data', async (req, res) => {
  const { city, state } = req.query;
  if (!city || !state) {
    return res.status(400).json({ error: 'Query params "city" and "state" are required.' });
  }

  try {
    const profile = await buildCityProfile(city.trim(), state.trim());
    res.json(profile);
  } catch (err) {
    const status = err.message.startsWith('No city') || err.message.startsWith('Insufficient') ? 404 : 502;
    res.status(status).json({ error: err.message });
  }
});

router.post('/compare', async (req, res) => {
  const { city1, city2 } = req.body ?? {};
  if (!city1?.city || !city1?.state || !city2?.city || !city2?.state) {
    return res.status(400).json({ error: 'Request body must include city1 and city2 with city/state fields.' });
  }

  try {
    const [result1, result2] = await Promise.all([
      buildCityProfile(city1.city.trim(), city1.state.trim()),
      buildCityProfile(city2.city.trim(), city2.state.trim()),
    ]);

    const insights = generateInsights(result1, result2);
    res.json({ city1: result1, city2: result2, insights });
  } catch (err) {
    const status = err.message.startsWith('No city') || err.message.startsWith('Insufficient') ? 404 : 502;
    res.status(status).json({ error: err.message });
  }
});

export default router;
