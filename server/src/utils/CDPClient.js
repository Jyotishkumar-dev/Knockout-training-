import http from 'http';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import dotenv from 'dotenv';
dotenv.config();

const ARTIFACT_DIR = '/Users/jyotishkumar/.gemini/antigravity/brain/e93e6bc1-05e0-4085-b970-e3b89fb73cd8';

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.ws = null;
    this.id = 1;
    this.callbacks = new Map();
  }

  async connect() {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.wsUrl);
      this.ws.onopen = () => resolve();
      this.ws.onerror = (err) => reject(err);
      this.ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);
        if (msg.id && this.callbacks.has(msg.id)) {
          const { resolve, reject, method, params } = this.callbacks.get(msg.id);
          this.callbacks.delete(msg.id);
          if (msg.error) {
            console.error(`[CDP Error] Method: ${method}, Error:`, msg.error, 'Params:', params);
            reject(new Error(msg.error.message || JSON.stringify(msg.error)));
          } else {
            resolve(msg.result);
          }
        }
      };
    });
  }

  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = this.id++;
      this.callbacks.set(id, { resolve, reject, method, params });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expression) {
    const expr = typeof expression === 'function' ? `(${expression.toString()})()` : expression;
    const res = await this.send('Runtime.evaluate', {
      expression: expr,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      console.error('[CDP Eval Exception]', JSON.stringify(res.exceptionDetails, null, 2));
      throw new Error(res.exceptionDetails.text || JSON.stringify(res.exceptionDetails));
    }
    return res.result?.value;
  }

  async wait(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  async waitForFunction(fnStr, timeoutMs = 10000, pollIntervalMs = 250) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      try {
        const res = await this.eval(`(${fnStr})()`);
        if (res) return res;
      } catch (e) {
        // ignore and retry
      }
      await this.wait(pollIntervalMs);
    }
    throw new Error(`Timed out after ${timeoutMs}ms waiting for condition: ${fnStr}`);
  }

  async captureScreenshot(filename) {
    const res = await this.send('Page.captureScreenshot', { format: 'png' });
    const filePath = path.join(ARTIFACT_DIR, filename);
    fs.writeFileSync(filePath, Buffer.from(res.data, 'base64'));
    console.log(`[Screenshot Captured] Saved: ${filePath}`);
    return filePath;
  }

  close() {
    if (this.ws) {
      this.ws.close();
    }
  }
}

export { CDPClient };
