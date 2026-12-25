import express from 'express';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { corsOptions } from './config/corsOption';
import configureRoute from './routes';
import errorHandler from './middleware/errorHandler';
import { appConfig } from './config/appConfig';

const app = express();
app.set('trust proxy', 1);

if (appConfig.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Parse incoming JSON and URL-encoded requests
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());
app.use(cors(corsOptions));

// Health check
app.get('/health', (_req, res) => {
  res.send({ success: 'true' });
});

configureRoute(app);
app.use(errorHandler);

app.use('*', (_req, res) => {
  res.status(404).json({ msg: 'Not Found' });
});

export { app };
