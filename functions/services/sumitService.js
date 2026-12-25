// functions/services/sumitService.js
// Official SUMIT (app.sumit.co.il) Receipt ("קבלה" — עוסק פטור) Integration for DreamCoach
// Supports multi-currency PayPal payments (USD / ILS / EUR) with automatic Bank of Israel exchange rate
// and official digitally-signed PDF retrieval.

const SUMIT_API_BASE = 'https://api.sumit.co.il';

const CURRENCY_ENUM = {
  ILS: 0,
  USD: 1,
  EUR: 2,
  CAD: 3,
  CHF: 4,
  GBP: 5,
  AUD: 6
};

function getSumitCredentials() {
  const rawCompanyId = String(process.env.SUMIT_COMPANY_ID || '').trim();
  const apiKey = String(process.env.SUMIT_API_KEY || '').trim();
  const companyId = Number(rawCompanyId);
  if (!apiKey || !rawCompanyId || !Number.isInteger(companyId) || companyId <= 0) {
    return null;
  }
  return { CompanyID: companyId, APIKey: apiKey };
}

async function sumitPost(endpointPath, payload = {}) {
  const credentials = getSumitCredentials();
  if (!credentials) {
    return null;
  }
  const res = await fetch(`${SUMIT_API_BASE}${endpointPath}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json'
    },
    body: JSON.stringify({
      Credentials: credentials,
      ...payload
    })
  });

  const json = await res.json();
  if (!res.ok || json?.Status !== 0 || !json?.Data) {
    const errMsg = json?.UserErrorMessage || json?.TechnicalErrorDetails || `HTTP ${res.status}`;
    throw new Error(`SUMIT ${endpointPath} error: ${errMsg}`);
  }
  return json.Data;
}

/**
 * Downloads the official digitally-signed PDF binary directly via SUMIT's
 * `/accounting/documents/getpdf/` endpoint (unlike DocumentDownloadURL, which
 * serves an HTML customer portal wrapper).
 */
async function fetchSumitPdfByDocumentId(documentId, original = true) {
  const credentials = getSumitCredentials();
  const numericId = Number(documentId);
  if (!credentials || !Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }

  const res = await fetch(`${SUMIT_API_BASE}/accounting/documents/getpdf/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/pdf, application/json'
    },
    body: JSON.stringify({
      Credentials: credentials,
      DocumentID: numericId,
      Original: Boolean(original)
    })
  });

  if (!res.ok) {
    throw new Error(`SUMIT getpdf HTTP ${res.status}`);
  }

  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 100 || buf.subarray(0, 5).toString('ascii') !== '%PDF-') {
    const preview = buf.subarray(0, 300).toString('utf8');
    throw new Error(`SUMIT getpdf did not return a valid PDF binary: ${preview}`);
  }
  return buf;
}

/**
 * Issues an official digitally-signed Receipt (Type = 2, קבלה for עוסק פטור) in SUMIT
 * under the DreamCoach brand and downloads the signed PDF buffer.
 */
async function issueSumitPayPalReceipt({
  customerName,
  customerEmail,
  customerUid = '',
  planType = 'monthly', // 'monthly' | 'yearly'
  amount = '20.00',
  currency = 'USD',
  externalReference = '',
  isHebrew = false,
  isDraft = false
}) {
  const credentials = getSumitCredentials();
  if (!credentials) {
    console.warn('[SUMIT] SUMIT_COMPANY_ID / SUMIT_API_KEY not set — skipping official receipt.');
    return null;
  }

  const numAmount = Number(Number(amount || 0).toFixed(2));
  if (!(numAmount > 0)) return null;

  const upperCurr = String(currency || 'USD').toUpperCase();
  const currEnum = CURRENCY_ENUM[upperCurr] !== undefined ? CURRENCY_ENUM[upperCurr] : 1; // default USD
  const isIls = currEnum === 0;

  const planBadge = planType === 'yearly'
    ? (isHebrew ? 'מסלול שנתי' : 'Annual Plan')
    : (isHebrew ? 'מסלול חודשי' : 'Monthly Plan');

  const itemName = planType === 'yearly'
    ? (isHebrew ? 'מנוי שנתי — DreamCoach Pro' : 'DreamCoach Pro — Annual Membership')
    : (isHebrew ? 'מנוי חודשי — DreamCoach Pro' : 'DreamCoach Pro — Monthly Membership');

  const docDescription = isHebrew
    ? `קבלה רשמית עבור מנוי DreamCoach Pro (${planBadge})`
    : `DreamCoach Pro — Official Membership Receipt (${planBadge})`;

  const safeRef = String(externalReference || '')
    .replace(/[<>&"']/g, '')
    .trim()
    .slice(0, 80);

  const logoUrl = 'https://www.dream-analytics.com/img/dreamcoach-sumit-logo.png';
  const openingTextHtml = isHebrew
    ? `<div dir="rtl" style="margin:0 0 12px 0;padding:12px 14px;border:1px solid #E2E7F0;border-radius:10px;background-color:#F8FAFC;text-align:right;">` +
      `<div style="text-align:right;margin-bottom:6px;"><img src="${logoUrl}" alt="DreamCoach" height="38" style="height:38px;width:auto;vertical-align:middle;" /></div>` +
      `<div style="font-size:14px;font-weight:bold;color:#111420;margin-bottom:2px;">קבלה עבור מנוי DreamCoach Pro — ${planBadge}</div>` +
      `<div style="font-size:12px;color:#465066;">מוצר מבית Automation By Meir &#8207;·&#8207; dream-analytics.com${safeRef ? ` &#8207;·&#8207; אסמכתא: ${safeRef}` : ''}</div>` +
      `</div>`
    : `<div dir="ltr" style="margin:0 0 12px 0;padding:12px 14px;border:1px solid #E2E7F0;border-radius:10px;background-color:#F8FAFC;">` +
      `<div style="margin-bottom:6px;"><img src="${logoUrl}" alt="DreamCoach" height="38" style="height:38px;width:auto;vertical-align:middle;" /></div>` +
      `<div style="font-size:14px;font-weight:bold;color:#111420;margin-bottom:2px;">DreamCoach Pro — Official Membership Receipt (${planBadge})</div>` +
      `<div style="font-size:12px;color:#465066;">A product by Automation By Meir · dream-analytics.com${safeRef ? ` · PayPal Ref: ${safeRef}` : ''}</div>` +
      `</div>`;

  const itemPayload = {
    Item: {
      Name: itemName
    },
    Quantity: 1,
    ...(isIls
      ? { UnitPrice: numAmount }
      : { DocumentCurrency_UnitPrice: numAmount })
  };

  const paymentPayload = {
    ...(isIls
      ? { Amount: numAmount }
      : { DocumentCurrency_Amount: numAmount }),
    Details_Other: {
      Type: 'PayPal',
      Description: externalReference ? `PayPal (${externalReference})` : 'PayPal Subscription'
    }
  };

  const data = await sumitPost('/accounting/documents/create/', {
    Details: {
      IsDraft: Boolean(isDraft),
      Type: 2, // 2 = Receipt (קבלה — עוסק פטור)
      Language: isHebrew ? 0 : 1, // 0 = Hebrew, 1 = English
      Currency: currEnum,
      Description: docDescription,
      OpeningTextHTML: openingTextHtml,
      ExternalReference: String(externalReference || '').slice(0, 100) || null,
      Customer: {
        Name: String(customerName || customerEmail || 'DreamCoach Member').trim().slice(0, 120),
        EmailAddress: customerEmail ? String(customerEmail).trim().slice(0, 160) : null,
        ExternalIdentifier: customerUid ? String(customerUid).trim().slice(0, 80) : null,
        SearchMode: 0 // Automatic find/create
      }
    },
    Items: [itemPayload],
    Payments: [paymentPayload],
    VATIncluded: true
  });

  if (!data) return null;

  const numericDocId = Number(data.DocumentID || 0) || null;
  let pdfBuffer = null;
  if (numericDocId) {
    try {
      pdfBuffer = await fetchSumitPdfByDocumentId(numericDocId, true);
    } catch (dlErr) {
      console.warn('[SUMIT] Signed PDF download warning:', dlErr.message);
    }
  }

  return {
    documentId: numericDocId,
    documentNumber: data.DocumentNumber || null,
    downloadUrl: data.DocumentDownloadURL || null,
    customerId: data.CustomerID || null,
    pdfBuffer
  };
}

async function getSumitDocumentPdfBuffer(documentId, cachedDownloadUrl = '') {
  const numericId = Number(documentId);
  if (Number.isInteger(numericId) && numericId > 0) {
    return fetchSumitPdfByDocumentId(numericId, false);
  }
  return null;
}

module.exports = {
  getSumitCredentials,
  fetchSumitPdfByDocumentId,
  issueSumitPayPalReceipt,
  getSumitDocumentPdfBuffer
};
