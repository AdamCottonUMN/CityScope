import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import citiesRouter from './routes/cities.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT ?? 3001;

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:4173'] }));
app.use(express.json());

app.use('/api/cities', citiesRouter);

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`CityScope server running on http://localhost:${PORT}`);
});
