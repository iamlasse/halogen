// @Coder10's isolated frame over the live checkout: own cacheDir so it never
// writes into the shared node_modules/.vite (the gate recipe's shape).
import { mergeConfig } from 'vite';
import base from './vite.preview.config';

export default mergeConfig(base, { cacheDir: '/tmp/halogen-c10-cache' });
