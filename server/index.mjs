import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { Client } from '@gradio/client';

// Load local .env if present
const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq > 0) {
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed.slice(eq + 1).trim();
      if (!process.env[key]) process.env[key] = val;
    }
  }
}

const PORT = Number(process.env.PORT) || 3001;

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  });
  res.end(JSON.stringify(payload));
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

async function runReplicateIdmVton({ personImageDataUrl, garmentImageUrl, productName, garmentDescription }) {
  const token = process.env.REPLICATE_API_TOKEN;
  const createRes = await fetch('https://api.replicate.com/v1/predictions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      version: '0513734a452173b8173e907e3a59d19a36266e55b48528559432bd21c7d7e985',
      input: {
        human_img: personImageDataUrl,
        garm_img: garmentImageUrl,
        garment_des: garmentDescription || `MADVIRA ${productName} oversized graphic t-shirt`,
        category: 'upper_body',
        crop: true,
        steps: 40,
      },
    }),
  });

  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Replicate error ${createRes.status}: ${errText}`);
  }

  let prediction = await createRes.json();
  const pollUrl = prediction.urls?.get;
  let attempts = 0;
  while (
    pollUrl &&
    prediction.status !== 'succeeded' &&
    prediction.status !== 'failed' &&
    prediction.status !== 'canceled' &&
    attempts < 45
  ) {
    await new Promise((r) => setTimeout(r, 1500));
    const pollRes = await fetch(pollUrl, {
      headers: { Authorization: `Bearer ${token}` },
    });
    prediction = await pollRes.json();
    attempts += 1;
  }

  if (prediction.status !== 'succeeded') {
    throw new Error(prediction.error || `Prediction ended with status: ${prediction.status}`);
  }

  const outputUrl = Array.isArray(prediction.output) ? prediction.output[0] : prediction.output;
  return { resultUrl: outputUrl, provider: 'replicate-idm-vton', isSimulated: false };
}

async function fetchAsDataUrl(url, baseOrigin) {
  let fullUrl = url;
  if (fullUrl.startsWith('/')) {
    fullUrl = `${baseOrigin}${fullUrl}`;
  }
  const outRes = await fetch(fullUrl);
  if (!outRes.ok) return fullUrl;
  const contentType = outRes.headers.get('content-type') || 'image/webp';
  const outBuf = Buffer.from(await outRes.arrayBuffer());
  return `data:${contentType};base64,${outBuf.toString('base64')}`;
}

async function runHuggingFaceLeffaVton({ personBlob, garmBlob }) {
  const client = await Client.connect(
    'franciszzj/Leffa',
    process.env.HF_TOKEN ? { token: process.env.HF_TOKEN } : undefined
  );
  const result = await client.predict('/leffa_predict_vt', {
    src_image_path: personBlob,
    ref_image_path: garmBlob,
    ref_acceleration: false,
    step: 30,
    scale: 2.5,
    seed: 42,
    vt_model_type: 'viton_hd',
    vt_garment_type: 'upper_body',
    vt_repaint: false,
  });

  const firstOut = Array.isArray(result.data) ? result.data[0] : null;
  const outUrl = typeof firstOut === 'string' ? firstOut : firstOut?.url;
  if (!outUrl) {
    throw new Error('Leffa did not return an output image.');
  }

  return {
    resultUrl: await fetchAsDataUrl(outUrl, 'https://franciszzj-leffa.hf.space'),
    provider: 'huggingface-leffa-free',
    isSimulated: false,
  };
}

async function runHuggingFaceFreeVton({ personImageDataUrl, garmentImageUrl, productName, garmentDescription }) {
  const match = personImageDataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
  if (!match) throw new Error('Invalid uploaded image format.');

  const personBlob = new Blob([Buffer.from(match[2], 'base64')], { type: match[1] });
  const garmRes = await fetch(garmentImageUrl);
  if (!garmRes.ok) throw new Error('Failed to fetch garment image.');
  const garmBlob = await garmRes.blob();

  // Primary free engine: Leffa (preserves face, hands, and garment colors accurately)
  try {
    return await runHuggingFaceLeffaVton({ personBlob, garmBlob });
  } catch (leffaErr) {
    // Fallback free engine: IDM-VTON with crop=false so face/hands are not distorted
    const client = await Client.connect(
      'yisol/IDM-VTON',
      process.env.HF_TOKEN ? { token: process.env.HF_TOKEN } : undefined
    );
    const result = await client.predict('/tryon', [
      { background: personBlob, layers: [], composite: null },
      garmBlob,
      garmentDescription || `MADVIRA ${productName} oversized graphic t-shirt`,
      true,
      false,
      30,
      42,
    ]);

    const firstOut = Array.isArray(result.data) ? result.data[0] : null;
    const outUrl = typeof firstOut === 'string' ? firstOut : firstOut?.url;
    if (!outUrl) {
      throw leffaErr;
    }

    return {
      resultUrl: await fetchAsDataUrl(outUrl, 'https://yisol-idm-vton.hf.space'),
      provider: 'huggingface-idm-vton-free',
      isSimulated: false,
    };
  }
}

async function runGeminiTextStylist(prompt) {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  const catalogContext = [
    { id: '6aa3f4bfe299c7decc1f5cdb', name: 'Lunar Phoenix', color: 'Black', price: 1499, sizes: 'S-XXL' },
    { id: '6aa3f201e299c7decc1f5bf2', name: 'Sunset Elephant', color: 'Off-White', price: 1499, sizes: 'S-XXL' },
    { id: '6aa176b66a9285f8a6bdd811', name: 'Storm Rider', color: 'Red', price: 1499, sizes: 'S-XXL' },
    { id: '6a844c7b34477a561005eaf0', name: 'Eastern Beast Tee', color: 'Light Grey', price: 1499, sizes: 'S-XXL' },
  ];

  const models = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'];
  let res = null;
  for (const model of models) {
    res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `You are the MADVIRA fashion stylist.
In-Stock Category (LIVE NOW): TSHIRTS — ${JSON.stringify(catalogContext)}.
Coming Soon Categories (OUT OF STOCK RIGHT NOW): SHIRTS, POLOS, CARGOS, JEANS, HOODIES, SWEATWEAR, TRACKS, JACKETS, GYM WEAR.
Rules:
1. If the user asks for an unavailable/Coming Soon category (like gym wear, hoodies, jackets, shirts, cargos, jeans), clearly state it is Coming Soon and not in stock, then suggest up to 2 currently in-stock T-shirts as alternatives.
2. If the user asks for "regular wear" or "everyday casual", present up to 3 in-stock options from the catalog so the customer can choose.
3. Never invent products, prices, or claim T-shirts are gym wear/shirts.
User preferences: "${prompt}". Return ONLY a valid JSON array of objects with keys: productId, reason, pairingTip, occasion.`,
                },
              ],
            },
          ],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      }
    );
    if (res.ok) break;
  }

  if (!res || !res.ok) {
    throw new Error(`Gemini stylist error ${res?.status || 'network'}`);
  }
  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  const parsed = JSON.parse(text);
  const validIds = new Set(catalogContext.map((c) => c.id));
  return Array.isArray(parsed) ? parsed.filter((item) => validIds.has(item.productId)) : [];
}

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

function serveStaticFrontend(req, res) {
  if (!fs.existsSync(DIST_DIR)) {
    return sendJson(res, 404, { error: 'Not found' });
  }
  const reqPath = (req.url || '/').split('?')[0];
  const safePath = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, '');
  let filePath = path.join(DIST_DIR, safePath === '/' ? 'index.html' : safePath);

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html');
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
  });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return sendJson(res, 200, { ok: true });

  if (req.url === '/api/health' && req.method === 'GET') {
    return sendJson(res, 200, {
      ok: true,
      vtonProvider: process.env.REPLICATE_API_TOKEN
        ? 'replicate-idm-vton (+ free huggingface fallback)'
        : 'huggingface-idm-vton-free',
      stylistProvider: process.env.GEMINI_API_KEY ? 'gemini-2.5-flash-free' : 'deterministic-local',
    });
  }

  if (req.url === '/api/avatar-3d' && req.method === 'POST') {
    try {
      const { personImageDataUrl, consent } = await readBody(req);
      if (!consent) {
        return sendJson(res, 400, { error: 'Explicit customer consent is required before processing personal photos.' });
      }
      if (!personImageDataUrl) {
        return sendJson(res, 400, { error: 'personImageDataUrl is required.' });
      }
      const match = personImageDataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
      if (!match) {
        return sendJson(res, 400, { error: 'Invalid uploaded image format.' });
      }
      const personBlob = new Blob([Buffer.from(match[2], 'base64')], { type: match[1] });
      const client = await Client.connect(
        'stabilityai/TripoSR',
        process.env.HF_TOKEN ? { token: process.env.HF_TOKEN } : undefined
      );
      const preprocessed = await client.predict('/preprocess', {
        input_image: personBlob,
        do_remove_background: true,
        foreground_ratio: 0.85,
      });
      const processedImg = Array.isArray(preprocessed.data) ? preprocessed.data[0] : personBlob;
      const gen = await client.predict('/generate', {
        image: processedImg,
        mc_resolution: 256,
      });
      const glbOut = Array.isArray(gen.data) ? gen.data[1] ?? gen.data[0] : null;
      const glbUrl = typeof glbOut === 'string' ? glbOut : glbOut?.url;
      if (!glbUrl) {
        throw new Error('TripoSR did not return a GLB mesh.');
      }
      const glbDataUrl = await fetchAsDataUrl(glbUrl, 'https://stabilityai-triposr.hf.space');
      return sendJson(res, 200, {
        glbDataUrl,
        provider: 'huggingface-triposr-free',
        isSimulated: false,
      });
    } catch (err) {
      return sendJson(res, 502, {
        error:
          err instanceof Error
            ? `Open-source 3D queue busy/unavailable (${err.message}). Using private local 3D face-avatar studio instead.`
            : '3D reconstruction unavailable; using private local 3D face-avatar studio.',
      });
    }
  }

  if (req.url === '/api/vton' && req.method === 'POST') {
    try {
      const { personImageDataUrl, garmentImageUrl, productName, garmentDescription } = await readBody(req);
      if (!personImageDataUrl || !garmentImageUrl) {
        return sendJson(res, 400, { error: 'personImageDataUrl and garmentImageUrl are required.' });
      }

      if (process.env.REPLICATE_API_TOKEN) {
        try {
          const result = await runReplicateIdmVton({
            personImageDataUrl,
            garmentImageUrl,
            productName,
            garmentDescription,
          });
          return sendJson(res, 200, result);
        } catch {
          // Fall through to free Hugging Face Space
        }
      }

      const hfResult = await runHuggingFaceFreeVton({
        personImageDataUrl,
        garmentImageUrl,
        productName,
        garmentDescription,
      });
      return sendJson(res, 200, hfResult);
    } catch (err) {
      return sendJson(res, 500, {
        error:
          err instanceof Error
            ? `Free VTON queue/limit error: ${err.message}`
            : 'Free VTON failed.',
      });
    }
  }

  if (req.url === '/api/stylist' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      if (!process.env.GEMINI_API_KEY) {
        return sendJson(res, 200, { recommendations: [], provider: 'local-stylist-fallback' });
      }
      if (body.query && !body.prompt) {
        const apiKey = process.env.GEMINI_API_KEY;
        const catalogSeed = [
          { slug: 'lunar-phoenix', name: 'Lunar Phoenix', price: 1499, mrp: 4999, tags: ['bold', 'party', 'night', 'dark', 'statement'] },
          { slug: 'sunset-elephant', name: 'Sunset Elephant', price: 1499, mrp: 4999, tags: ['warm', 'summer', 'earthy', 'casual'] },
          { slug: 'storm-rider', name: 'Storm Rider', price: 1499, mrp: 4999, tags: ['bold', 'energy', 'sporty', 'gym', 'active', 'street'] },
          { slug: 'eastern-beast-tee', name: 'Eastern Beast Tee', price: 1499, mrp: 4999, tags: ['calm', 'soft', 'minimal', 'everyday', 'college', 'beautiful'] },
        ];
        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `You are the Madvira stylist. Recommend only products from the provided catalogue: ${JSON.stringify(catalogSeed)}. Never invent products, fabrics, prices or sizes. Reply in the customer's language. Keep each reason under 20 words. If the request is for gym wear or jackets, say those are coming soon and point to Notify me, then offer the closest tees. Return ONLY JSON: { "picks": [{ "slug": "...", "reason": "..." }], "note": "..." }. Customer query: "${String(body.query)}"`,
                    },
                  ],
                },
              ],
              generationConfig: { responseMimeType: 'application/json' },
            }),
          }
        );
        if (!geminiRes.ok) throw new Error(`Gemini error ${geminiRes.status}`);
        const gData = await geminiRes.json();
        const parsed = JSON.parse(gData.candidates?.[0]?.content?.parts?.[0]?.text || '{}');
        const validSlugs = new Set(catalogSeed.map((c) => c.slug));
        const picks = Array.isArray(parsed.picks)
          ? parsed.picks.filter((p) => validSlugs.has(p.slug)).slice(0, 3)
          : [];
        return sendJson(res, 200, {
          picks,
          note: typeof parsed.note === 'string' ? parsed.note : 'Here are our picks.',
          provider: 'gemini-2.5-flash-free',
        });
      }

      const recommendations = await runGeminiTextStylist(String(body.prompt || ''));
      return sendJson(res, 200, { recommendations, provider: 'gemini-2.5-flash-free' });
    } catch {
      return sendJson(res, 200, {
        recommendations: [],
        provider: 'local-stylist-fallback',
      });
    }
  }

  if (req.url === '/api/razorpay/create-order' && req.method === 'POST') {
    try {
      const keyId = process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID;
      const keySecret = process.env.RAZORPAY_KEY_SECRET;
      if (!keyId || !keySecret) {
        return sendJson(res, 503, { error: 'Razorpay keys not configured in .env' });
      }
      const { amountInr } = await readBody(req);
      const amountPaise = Math.max(100, Math.round(Number(amountInr || 0) * 100));
      const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt: `mv_${Date.now()}`,
        }),
      });
      if (!rzpRes.ok) {
        const errText = await rzpRes.text();
        return sendJson(res, 502, { error: `Razorpay API error: ${errText}` });
      }
      const order = await rzpRes.json();
      return sendJson(res, 200, {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId,
      });
    } catch (err) {
      return sendJson(res, 500, {
        error: err instanceof Error ? err.message : 'Razorpay order creation failed',
      });
    }
  }

  if (req.url?.startsWith('/api/')) {
    return sendJson(res, 404, { error: 'Not found' });
  }
  return serveStaticFrontend(req, res);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`MADVIRA Server listening on http://0.0.0.0:${PORT}`);
});
