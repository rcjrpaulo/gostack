import express from 'express';
import { helloWorld } from './routes';

const app = express();

app.get('/', helloWorld);

export default app;
