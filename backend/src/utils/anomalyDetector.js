import * as tf from '@tensorflow/tfjs';

const userModels = new Map();
const userThresholds = new Map();

export const WINDOW_SIZE = 5;
const NUM_FEATURES = 2;

const MIN_HR = 40;
const MAX_HR = 150;
const MIN_TEMP = 95;
const MAX_TEMP = 105;

function normalize(hr, temp) {
  return [
    (hr - MIN_HR) / (MAX_HR - MIN_HR),
    (temp - MIN_TEMP) / (MAX_TEMP - MIN_TEMP)
  ];
}

function createWindows(vitals, windowSize) {
  const X = [];
  for (let i = 0; i <= vitals.length - windowSize; i++) {
    const window = [];
    for (let j = 0; j < windowSize; j++) {
      window.push(normalize(vitals[i + j].heartRate.value, vitals[i + j].temperature.value));
    }
    X.push(window);
  }
  return X;
}

export async function trainAutoencoder(userId, vitalsHistory) {
  if (vitalsHistory.length < WINDOW_SIZE * 2) {
    return false; // Need more data to train a meaningful model
  }

  console.log(`[DL] Training LSTM Autoencoder for user ${userId} on ${vitalsHistory.length} readings...`);

  const X = createWindows(vitalsHistory, WINDOW_SIZE);
  const xTensor = tf.tensor3d(X, [X.length, WINDOW_SIZE, NUM_FEATURES]);

  const model = tf.sequential();
  
  // Encoder
  model.add(tf.layers.lstm({
    units: 16,
    inputShape: [WINDOW_SIZE, NUM_FEATURES],
    returnSequences: false
  }));
  
  // Repeat Vector
  model.add(tf.layers.repeatVector({ n: WINDOW_SIZE }));
  
  // Decoder
  model.add(tf.layers.lstm({
    units: 16,
    returnSequences: true
  }));
  
  model.add(tf.layers.timeDistributed({
    layer: tf.layers.dense({ units: NUM_FEATURES })
  }));

  model.compile({ optimizer: 'adam', loss: 'meanSquaredError' });

  await model.fit(xTensor, xTensor, {
    epochs: 25,
    batchSize: 8,
    shuffle: true,
    verbose: 0
  });

  const predictions = model.predict(xTensor);
  const diff = tf.sub(xTensor, predictions);
  const squaredDiff = tf.square(diff);
  const msePerSequence = tf.mean(squaredDiff, [1, 2]).arraySync();

  const mean = msePerSequence.reduce((a, b) => a + b, 0) / msePerSequence.length;
  const std = Math.sqrt(msePerSequence.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / msePerSequence.length);
  const threshold = mean + 2 * std;

  userModels.set(userId.toString(), model);
  userThresholds.set(userId.toString(), threshold);
  
  xTensor.dispose();
  predictions.dispose();
  diff.dispose();
  squaredDiff.dispose();

  console.log(`[DL] Model trained. Threshold set to ${threshold.toFixed(4)}`);
  return true;
}

export async function detectAnomaly(userId, currentWindow) {
  if (currentWindow.length !== WINDOW_SIZE) return null;

  const model = userModels.get(userId.toString());
  const threshold = userThresholds.get(userId.toString());

  if (!model || !threshold) return null;

  const X = [currentWindow.map(v => normalize(v.heartRate.value, v.temperature.value))];
  const xTensor = tf.tensor3d(X, [1, WINDOW_SIZE, NUM_FEATURES]);

  const prediction = model.predict(xTensor);
  const diff = tf.sub(xTensor, prediction);
  const squaredDiff = tf.square(diff);
  const mse = tf.mean(squaredDiff).dataSync()[0];

  xTensor.dispose();
  prediction.dispose();
  diff.dispose();
  squaredDiff.dispose();

  return {
    isAnomaly: mse > threshold,
    mse: mse,
    threshold: threshold
  };
}

export function isModelTrained(userId) {
  return userModels.has(userId.toString());
}
