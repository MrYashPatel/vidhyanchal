import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { MongoClient } from 'mongodb';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const port = Number(process.env.PORT || 3001);
const host = process.env.HOST || '0.0.0.0';
const mongoUri = process.env.MONGODB_URI;
const databaseName = process.env.MONGODB_DB_NAME || 'vrm';
const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const clientBuildDirectory = path.resolve(currentDirectory, '../dist');

if (!mongoUri) {
  throw new Error('MONGODB_URI is missing. Add it to .env before starting the API.');
}

const mongoClient = new MongoClient(mongoUri);
const defaultReviews = [
  {
    seedKey: 'rajesh-kumar-professional-resume',
    name: 'Rajesh Kumar',
    service: 'Professional Resume',
    rating: 5,
    review: 'Outstanding service! My resume was completely transformed and I landed 3 interviews within a week. The ATS optimization really works!',
    date: 'December 2024',
  },
  {
    seedKey: 'priya-sharma-executive-resume',
    name: 'Priya Sharma',
    service: 'Executive Resume',
    rating: 5,
    review: 'Excellent work on my executive resume. The team understood my requirements perfectly and delivered a polished, professional document that helped me secure a senior management position.',
    date: 'November 2024',
  },
  {
    seedKey: 'amit-patel-ats-resume',
    name: 'Amit Patel',
    service: 'ATS Optimized Resume',
    rating: 5,
    review: "Highly recommended! The ATS optimization made a huge difference. My resume now passes through applicant tracking systems and I'm getting more callbacks than ever before.",
    date: 'December 2024',
  },
  {
    seedKey: 'sneha-reddy-linkedin',
    name: 'Sneha Reddy',
    service: 'LinkedIn Profile Optimization',
    rating: 5,
    review: "My LinkedIn profile looks amazing now! Professional, engaging, and optimized for recruiters. I've noticed a significant increase in profile views and connection requests.",
    date: 'November 2024',
  },
  {
    seedKey: 'vikram-singh-entry-level',
    name: 'Vikram Singh',
    service: 'Entry Level Resume',
    rating: 5,
    review: 'As a fresh graduate, I was struggling to create an impressive resume. The team helped me highlight my skills and projects beautifully. Got my first job within 2 weeks!',
    date: 'October 2024',
  },
  {
    seedKey: 'ananya-iyer-cover-letter',
    name: 'Ananya Iyer',
    service: 'Cover Letter',
    rating: 5,
    review: 'The cover letter was perfectly crafted and tailored to my target role. It complemented my resume wonderfully and helped me stand out from other applicants.',
    date: 'December 2024',
  },
];

app.use(cors());
app.use(express.json());

// In production, Express serves the Vite build from the same container as the API.
app.use(express.static(clientBuildDirectory));

let reviewsCollection;

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/reviews', async (_req, res) => {
  try {
    const reviews = await reviewsCollection.find({}).sort({ createdAt: -1 }).toArray();
    res.json(reviews);
  } catch (error) {
    console.error('Unable to fetch reviews:', error);
    res.status(500).json({ error: 'Unable to fetch reviews.' });
  }
});

app.post('/api/reviews', async (req, res) => {
  const { name, service, rating, review } = req.body;
  const numericRating = Number(rating);

  if (!name?.trim() || !service?.trim() || numericRating < 1 || numericRating > 5) {
    return res.status(400).json({ error: 'Name, service, and a rating from 1 to 5 are required.' });
  }

  try {
    const newReview = {
      name: name.trim(),
      service: service.trim(),
      rating: numericRating,
      review: review?.trim() || '',
      date: new Date().toISOString(),
      createdAt: new Date(),
    };
    const result = await reviewsCollection.insertOne(newReview);
    res.status(201).json({ ...newReview, _id: result.insertedId });
  } catch (error) {
    console.error('Unable to save review:', error);
    res.status(500).json({ error: 'Unable to save review.' });
  }
});

// Let client-side routes such as /customerreviewform work after a page refresh.
app.get(/^(?!\/api(?:\/|$)).*/, (_req, res) => {
  res.sendFile(path.join(clientBuildDirectory, 'index.html'));
});

const start = async () => {
  await mongoClient.connect();
  const database = mongoClient.db(databaseName);
  reviewsCollection = database.collection('reviews');
  await reviewsCollection.createIndex({ createdAt: -1 });

  for (const review of defaultReviews) {
    const { seedKey, ...reviewData } = review;
    await reviewsCollection.updateOne(
      { seedKey },
      { $setOnInsert: { ...reviewData, seedKey, createdAt: new Date('2024-12-01') } },
      { upsert: true },
    );
  }

  app.listen(port, host, () => {
    console.log(`Review API running on http://${host}:${port}`);
  });
};

start().catch((error) => {
  console.error('Unable to start review API:', error);
  process.exit(1);
});
