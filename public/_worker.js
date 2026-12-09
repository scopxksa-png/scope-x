/**
 * Cloudflare Pages Advanced Mode Worker (_worker.js)
 * Handles POST /api/submit -> Appends RFQ submission directly to Google Sheets via Service Account JWT
 * Serves static assets via env.ASSETS.fetch(request) for all other paths.
 */

const SPREADSHEET_ID = '14KHVcprtEO5g7SYw8CJ10083kKu-1TpC01GEs17-NsI';
const SHEET_RANGE = 'Submissions!A:F';

function base64UrlEncode(strOrBytes) {
  let bytes;
  if (typeof strOrBytes === 'string') {
    bytes = new TextEncoder().encode(strOrBytes);
  } else {
    bytes = new Uint8Array(strOrBytes);
  }
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function pemToArrayBuffer(pem) {
  const b64 = pem
    .replace(/-----BEGIN PRIVATE KEY-----/g, '')
    .replace(/-----END PRIVATE KEY-----/g, '')
    .replace(/\\n/g, '')
    .replace(/\s+/g, '');
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

async function getGoogleAccessToken(clientEmail, privateKeyPem) {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: 'RS256', typ: 'JWT' };
  const claimSet = {
    iss: clientEmail,
    scope: 'https://www.googleapis.com/auth/spreadsheets',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedClaims = base64UrlEncode(JSON.stringify(claimSet));
  const signingInput = `${encodedHeader}.${encodedClaims}`;

  const keyData = pemToArrayBuffer(privateKeyPem);
  const cryptoKey = await crypto.subtle.importKey(
    'pkcs8',
    keyData,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const signature = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    cryptoKey,
    new TextEncoder().encode(signingInput)
  );

  const jwt = `${signingInput}.${base64UrlEncode(signature)}`;

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${jwt}`
  });

  if (!tokenRes.ok) {
    const errText = await tokenRes.text();
    throw new Error(`Google OAuth error (${tokenRes.status}): ${errText}`);
  }

  const tokenData = await tokenRes.json();
  return tokenData.access_token;
}

function formatRiyadhTimestamp() {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Riyadh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
  return fmt.format(new Date()).replace(',', '');
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/submit') {
      if (request.method === 'OPTIONS') {
        return new Response(null, {
          status: 204,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type'
          }
        });
      }

      if (request.method !== 'POST') {
        return Response.json({ ok: false, error: 'Method Not Allowed' }, { status: 405 });
      }

      try {
        let name = '', phone = '', location = 'جدة', details = 'لا توجد تفاصيل إضافية';
        const contentType = request.headers.get('content-type') || '';

        if (contentType.includes('application/json')) {
          const body = await request.json();
          name = (body.name || '').toString().trim();
          phone = (body.phone || '').toString().trim();
          location = (body.location || 'جدة').toString().trim();
          details = (body.details || 'لا توجد تفاصيل إضافية').toString().trim();
        } else {
          const formData = await request.formData();
          name = (formData.get('name') || '').toString().trim();
          phone = (formData.get('phone') || '').toString().trim();
          location = (formData.get('location') || 'جدة').toString().trim();
          details = (formData.get('details') || 'لا توجد تفاصيل إضافية').toString().trim();
        }

        if (!name || !phone) {
          return Response.json({ ok: false, error: 'Name and phone are required' }, { status: 400 });
        }

        const clientEmail = env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
        const privateKey = env.GOOGLE_PRIVATE_KEY;
        if (!clientEmail || !privateKey) {
          return Response.json({ ok: false, error: 'Google Sheets credentials not configured' }, { status: 500 });
        }

        const accessToken = await getGoogleAccessToken(clientEmail, privateKey);
        const timestamp = formatRiyadhTimestamp();

        const appendUrl = `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${encodeURIComponent(SHEET_RANGE)}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`;
        const sheetsRes = await fetch(appendUrl, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            values: [[timestamp, name, `'${phone}`, location, details, 'جديد']]
          })
        });

        if (!sheetsRes.ok) {
          const errText = await sheetsRes.text();
          throw new Error(`Sheets API error (${sheetsRes.status}): ${errText}`);
        }

        return Response.json({ ok: true, timestamp });
      } catch (err) {
        console.error(JSON.stringify({ event: 'sheets_submit_error', message: err.message }));
        return Response.json({ ok: false, error: err.message }, { status: 500 });
      }
    }

    return env.ASSETS.fetch(request);
  }
};
