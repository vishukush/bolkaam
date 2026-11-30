
import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Check,
  X,
  RotateCcw,
  Settings,
  Send,
  Phone,
  Clock,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Wrench,
  Zap,
  Scissors,
  Hammer,
  Store,
  PlusCircle,
  MessageSquare,
  History,
  Keyboard,
  RefreshCw,
  ChevronRight,
} from 'lucide-react';


/**
 * ============================================================================
 * BOLKAAM — VOICE-FIRST BILLING & PENDING-PAYMENT REMINDER ASSISTANT
 * Built for Indian Karigars & Small Service Providers (Rajesh, Plumber, Rohini)
 * ============================================================================
 */

// --- CONSTANTS & TEMPLATES ---
const STORAGE_KEY = 'bolkaam_state_v1';

const TEMPLATES = [
  {
    id: 'plumber',
    index: 1,
    hindiIndex: 'Ek',
    name: 'Plumber',
    hindiName: 'Plumber (प्लंबर)',
    icon: Wrench,
    columns: ['Kaam / Item', 'Qty', 'Rate', 'Amount'],
    sampleHint: 'Verma ji ke ghar sink ka pipe badla, 450 rupaye, do washer 100 rupaye, 300 jama, baaki 250, teen din baad yaad dilao.'
  },
  {
    id: 'electrician',
    index: 2,
    hindiIndex: 'Do',
    name: 'Electrician',
    hindiName: 'Electrician (इलेक्ट्रीशियन)',
    icon: Zap,
    columns: ['Point / Item', 'Qty', 'Rate', 'Amount'],
    sampleHint: 'Sharma ji ke ghar fan regulator badla, 350 rupaye, 200 jama, baaki 150, do din baad yaad dilao.'
  },
  {
    id: 'tailor',
    index: 3,
    hindiIndex: 'Teen',
    name: 'Tailor',
    hindiName: 'Tailor (दर्जी)',
    icon: Scissors,
    columns: ['Kapda / Silai', 'Qty', 'Rate', 'Amount'],
    sampleHint: 'Verma ji ke do pant shirt silai 1200 rupaye, 500 advance, baaki 700, paanch din baad yaad dilao.'
  },
  {
    id: 'hardware',
    index: 4,
    hindiIndex: 'Chaar',
    name: 'Hardware',
    hindiName: 'Hardware (हार्डवेयर)',
    icon: Hammer,
    columns: ['Samaan', 'Qty', 'Rate', 'Amount'],
    sampleHint: 'Verma ji ko do paint dabba 900 rupaye, 400 jama, baaki 500, teen din baad yaad dilao.'
  },
  {
    id: 'general',
    index: 5,
    hindiIndex: 'Paanch',
    name: 'General',
    hindiName: 'General Service (सामान्य)',
    icon: Store,
    columns: ['Item', 'Qty', 'Rate', 'Amount'],
    sampleHint: 'Verma ji ka kaam 500 rupaye, 300 jama, baaki 200, teen din baad yaad dilao.'
  }
];

const INITIAL_DEMO_DATA = () => ({
  customers: [
    {
      id: 'demo-cust-sharma',
      name: 'Sharma ji',
      phone: '9811223344',
      isDemo: true
    },
    {
      id: 'demo-cust-gupta',
      name: 'Gupta ji',
      phone: '9876501234',
      isDemo: true
    }
  ],
  bills: [
    {
      id: 'demo-bill-sharma',
      customerId: 'demo-cust-sharma',
      customerName: 'Sharma ji',
      items: [
        { name: 'Bathroom Tap & Valve Repair', qty: 1, rate: 500, amount: 500 },
        { name: 'PVC Elbow & Sealant', qty: 2, rate: 150, amount: 300 }
      ],
      total: 800,
      deposit: 300,
      remaining: 500,
      reminderDays: 3,
      reminderStatus: 'scheduled', // 'scheduled' | 'sent' | 'cancelled' | 'none'
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      isDemo: true
    },
    {
      id: 'demo-bill-gupta',
      customerId: 'demo-cust-gupta',
      customerName: 'Gupta ji',
      items: [
        { name: 'Kitchen Sink Jet Cleaning', qty: 1, rate: 600, amount: 600 }
      ],
      total: 600,
      deposit: 600,
      remaining: 0,
      reminderDays: 0,
      reminderStatus: 'cancelled',
      createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
      isDemo: true
    }
  ],
  payments: [
    {
      id: 'demo-pay-1',
      billId: 'demo-bill-sharma',
      customerName: 'Sharma ji',
      amount: 300,
      note: 'Initial Jama (Advance)',
      timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
      isDemo: true
    },
    {
      id: 'demo-pay-2',
      billId: 'demo-bill-gupta',
      customerName: 'Gupta ji',
      amount: 600,
      note: 'Full Payment Received',
      timestamp: new Date(Date.now() - 86400000 * 4).toISOString(),
      isDemo: true
    }
  ],
  smsLogs: []
});

// --- HINGLISH NUMBER & TEXT NORMALIZATION ENGINE ---
const HINDI_WORD_NUMBERS = {
  shunya: 0, zero: 0,
  ek: 1, pehla: 1, pehli: 1, first: 1, one: 1,
  do: 2, dusra: 2, doosra: 2, second: 2, two: 2,
  teen: 3, teesra: 3, third: 3, three: 3,
  chaar: 4, char: 4, chautha: 4, fourth: 4, four: 4,
  paanch: 5, panch: 5, paanchva: 5, fifth: 5, five: 5,
  chhe: 6, che: 6, six: 6,
  saat: 7, seven: 7,
  aath: 8, eight: 8,
  nau: 9, nine: 9,
  das: 10, ten: 10,
  gyarah: 11, barah: 12, terah: 13, chaudah: 14, pandrah: 15,
  bees: 20, pachees: 25, tees: 30, chalees: 40,
  pachaas: 50, pachas: 50, saath: 60, sattar: 70, assi: 80, nabbe: 90,
  sau: 100,
  dedh: 150,
  dhai: 250,
  hazaar: 1000, hazar: 1000
};

function normalizeHinglishNumbers(text) {
  let clean = text
    .toLowerCase()
    .replace(/₹/g, ' ')
    .replace(/rs\.?/gi, ' rupaye ')
    .replace(/rupaiya|rupaye|rupaya|paisa|paise/gi, ' rupaye ')
    .replace(/bakaya|baki|baaki/gi, ' baaki ')
    .replace(/advance/gi, ' jama ')
    .replace(/diya|diye|de diye|mil gaye/gi, ' diye ');

  // Compound Hindi numbers like "do sau pachaas" -> 250, "paanch sau" -> 500, "ek hazaar" -> 1000
  clean = clean.replace(
    /\b(ek|do|teen|chaar|char|paanch|panch|chhe|che|saat|aath|nau)\s+sau(?:\s+(pachaas|pachas|bees|tees|chalees|saath|sattar|assi|nabbe|das|pachees))?\b/gi,
    (_, hundreds, tens) => {
      const h = (HINDI_WORD_NUMBERS[hundreds.toLowerCase()] || 1) * 100;
      const t = tens ? HINDI_WORD_NUMBERS[tens.toLowerCase()] || 0 : 0;
      return String(h + t);
    }
  );

  clean = clean.replace(
    /\b(ek|do|teen|chaar|char|paanch|panch|chhe|che|saat|aath|nau|das)\s+(?:hazaar|hazar)\b/gi,
    (_, thousands) => {
      const th = (HINDI_WORD_NUMBERS[thousands.toLowerCase()] || 1) * 1000;
      return String(th);
    }
  );

  // Standalone number words
  clean = clean.replace(/\b([a-z]+)\b/gi, (word) => {
    const lower = word.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(HINDI_WORD_NUMBERS, lower)) {
      return String(HINDI_WORD_NUMBERS[lower]);
    }
    return word;
  });

  return clean.replace(/\s+/g, ' ').trim();
}

function formatPhonePairs(digits) {
  const clean = digits.replace(/\D/g, '').slice(0, 10);
  const pairs = [];
  for (let i = 0; i < clean.length; i += 2) {
    pairs.push(clean.slice(i, i + 2));
  }
  return pairs.join(' ');
}

function extractCustomerName(rawText) {
  // Match patterns like "Verma ji", "Sharma ji", "Ramesh bhai", "Gupta sahab"
  const honorificMatch = rawText.match(/\b([A-Za-z]{2,20})\s+(ji|jee|bhai|sahab|saab|sir|madam)\b/i);
  if (honorificMatch) {
    const first = honorificMatch[1].charAt(0).toUpperCase() + honorificMatch[1].slice(1).toLowerCase();
    const title = honorificMatch[2].toLowerCase() === 'jee' ? 'ji' : honorificMatch[2].toLowerCase();
    return `${first} ${title}`;
  }
  // Match "customer X" or "naam X"
  const explicitMatch = rawText.match(/(?:customer|naam|grahak)\s+([A-Za-z]{2,20})/i);
  if (explicitMatch) {
    return explicitMatch[1].charAt(0).toUpperCase() + explicitMatch[1].slice(1).toLowerCase() + ' ji';
  }
  return null;
}

// --- DETERMINISTIC RULE-BASED HINGLISH NLU PARSER (NO API KEY NEEDED) ---
function parseUtteranceRuleBased(rawUtterance, context) {
  const normalized = normalizeHinglishNumbers(rawUtterance);
  const lowerRaw = rawUtterance.toLowerCase().trim();

  // 1. Global Undo Command ("wapas jao", "undo", "pichla wapas")
  if (/\b(wapas\s*jao|wapas\s*karo|undo|galti\s*ho\s*gayi|pichla\s*wapas)\b/i.test(lowerRaw)) {
    return { intent: 'UNDO' };
  }

  // 2. Affirmative / Negative Checks for Confirmation States
  const isYes = /^(haan|ha|han|ji|ji\s*haan|sahi\s*hai|sahi|theek\s*hai|thik\s*hai|ok|okay|yes|bhej\s*do|bhej\s*dun|kar\s*do|save\s*karo|bilkul)\b/i.test(
    lowerRaw.replace(/[.,!?]/g, '')
  );
  const isNo = /^(nahi|na|naa|galat|badlo|change|cancel|ruko|mat\s*bhejo|no)\b/i.test(
    lowerRaw.replace(/[.,!?]/g, '')
  );

  if (context.pendingAction) {
    // Allow field modification while confirming a bill ("jama 350 tha", "total 600 tha", "baaki 200")
    if (context.pendingAction.type === 'CONFIRM_BILL') {
      const jamaEdit = normalized.match(/\bjama\s*(\d+)\b/i) || normalized.match(/\b(\d+)\s*jama\b/i);
      const totalEdit = normalized.match(/\btotal\s*(\d+)\b/i) || normalized.match(/\b(\d+)\s*total\b/i);
      const baakiEdit = normalized.match(/\bbaaki\s*(\d+)\b/i) || normalized.match(/\b(\d+)\s*baaki\b/i);
      const reminderEdit = normalized.match(/\b(\d+)\s*din\b/i);

      if ((jamaEdit || totalEdit || baakiEdit || reminderEdit) && !isYes) {
        return {
          intent: 'MODIFY_PENDING_BILL',
          updates: {
            deposit: jamaEdit ? parseInt(jamaEdit[1], 10) : undefined,
            total: totalEdit ? parseInt(totalEdit[1], 10) : undefined,
            remaining: baakiEdit ? parseInt(baakiEdit[1], 10) : undefined,
            reminderDays: reminderEdit ? parseInt(reminderEdit[1], 10) : undefined
          }
        };
      }
    }

    if (isYes) return { intent: 'CONFIRM_YES' };
    if (isNo) return { intent: 'CONFIRM_NO' };
  }

  // 3. Step 1: Template Selection
  if (context.step === 'TEMPLATE') {
    if (/\b(apna\s*banao|custom|apna|khud\s*ka)\b/i.test(lowerRaw)) {
      return { intent: 'CUSTOM_TEMPLATE_START' };
    }
    if (context.awaitingCustomColumns) {
      return { intent: 'CUSTOM_TEMPLATE_COLUMNS', columnsText: rawUtterance.trim() };
    }
    if (/\b(1|ek|pehla|plumber)\b/i.test(normalized)) return { intent: 'SELECT_TEMPLATE', templateId: 'plumber' };
    if (/\b(2|do|dusra|doosra|electrician)\b/i.test(normalized)) return { intent: 'SELECT_TEMPLATE', templateId: 'electrician' };
    if (/\b(3|teen|teesra|tailor)\b/i.test(normalized)) return { intent: 'SELECT_TEMPLATE', templateId: 'tailor' };
    if (/\b(4|chaar|char|chautha|hardware)\b/i.test(normalized)) return { intent: 'SELECT_TEMPLATE', templateId: 'hardware' };
    if (/\b(5|paanch|panch|general)\b/i.test(normalized)) return { intent: 'SELECT_TEMPLATE', templateId: 'general' };
    return { intent: 'UNKNOWN_TEMPLATE' };
  }

  // 4. Step 2: Shop Name Setup
  if (context.step === 'SHOP_NAME') {
    const cleanedShop = rawUtterance
      .replace(/^(meri\s*dukaan\s*ka\s*naam|dukaan\s*ka\s*naam|shop\s*name|naam\s*hai)\s*/i, '')
      .replace(/[.,!?]+$/g, '')
      .trim();
    if (cleanedShop.length >= 2) {
      return { intent: 'SET_SHOP_NAME', shopName: cleanedShop };
    }
    return { intent: 'UNKNOWN' };
  }

  // 5. Step 5: Awaiting Customer Phone Number
  if (context.awaitingPhoneForCustomer) {
    const digits = normalized.replace(/\D/g, '');
    if (digits.length >= 10) {
      return { intent: 'SET_PHONE', phone: digits.slice(0, 10) };
    }
    if (/\b(baad\s*mein|skip|chhodo|nahi\s*pata)\b/i.test(lowerRaw)) {
      return { intent: 'SKIP_PHONE' };
    }
    return { intent: 'INVALID_PHONE', digitsCount: digits.length };
  }

  // 6. Query Dues ("kiska kitna baaki hai", "baaki dikhao", "hisab batao", "pending list")
  if (
    /\b(kiska\s*kitna\s*baaki|kitna\s*baaki\s*hai|kiska\s*baaki|baaki\s*list|pending\s*list|hisab\s*batao|dues|udhaar)\b/i.test(
      normalized
    )
  ) {
    return { intent: 'QUERY_DUES' };
  }

  // 7. Record Payment ("Verma ji ne 100 rupaye diye", "Verma ji se 250 mile", "Verma ji ne 250 jama kiye")
  const hasPaymentVerb = /\b(diye|diya|mile|mil\s*gaye|jama\s*kiye|paid|payment)\b/i.test(normalized);
  const hasBillIndicators = /\b(ke\s*ghar|pipe|washer|badla|lagaya|silai|fan|tap|sink|bill|banao|yaad\s*dilao|reminder)\b/i.test(
    normalized
  );

  if (hasPaymentVerb && !hasBillIndicators) {
    const customerName = extractCustomerName(rawUtterance);
    const amountMatch = normalized.match(/\b(\d+)\s*(?:rupaye|diye|jama)?\b/);
    const amount = amountMatch ? parseInt(amountMatch[1], 10) : null;

    if (!customerName && !amount) {
      return { intent: 'CLARIFY', question: 'Kis customer ne kitne rupaye diye?' };
    }
    if (!customerName) {
      return { intent: 'CLARIFY', question: `${amount} rupaye kis customer ne diye?` };
    }
    if (!amount || amount <= 0) {
      return { intent: 'CLARIFY', question: `${customerName} ne kitne rupaye diye?` };
    }

    return {
      intent: 'RECORD_PAYMENT',
      customerName,
      amount
    };
  }

  // 8. Create Bill Parsing
  // Example: "Verma ji ke ghar sink ka pipe badla, 450 rupaye, do washer 100 rupaye, 300 jama, baaki 250, teen din baad yaad dilao."
  const customerName = extractCustomerName(rawUtterance);

  // Extract deposit ("300 jama" or "jama 300")
  const jamaMatch =
    normalized.match(/\b(\d+)\s*(?:rupaye\s*)?jama\b/i) || normalized.match(/\bjama\s*(?:rupaye\s*)?(\d+)\b/i);
  const deposit = jamaMatch ? parseInt(jamaMatch[1], 10) : null;

  // Extract explicit remaining ("baaki 250" or "250 baaki")
  const baakiMatch =
    normalized.match(/\bbaaki\s*(?:rupaye\s*)?(\d+)\b/i) || normalized.match(/\b(\d+)\s*(?:rupaye\s*)?baaki\b/i);
  const explicitRemaining = baakiMatch ? parseInt(baakiMatch[1], 10) : null;

  // Extract explicit total ("total 550" or "kul 550")
  const totalMatch =
    normalized.match(/\b(?:total|kul)\s*(?:rupaye\s*)?(\d+)\b/i) || normalized.match(/\b(\d+)\s*(?:rupaye\s*)?(?:total|kul)\b/i);
  const explicitTotal = totalMatch ? parseInt(totalMatch[1], 10) : null;

  // Extract reminder days ("3 din baad yaad dilao" or "3 din")
  const reminderMatch = normalized.match(/\b(\d+)\s*din\b/i);
  const reminderDays = reminderMatch ? parseInt(reminderMatch[1], 10) : 3;

  // Extract line items from comma/clause segments
  // Remove customer prefix and jama/baaki/reminder tails to isolate work items
  let workPart = normalized;
  if (customerName) {
    const custEscaped = customerName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    workPart = workPart.replace(new RegExp(`^.*?${custEscaped}\\s*(?:ke\\s*ghar|ko|ka|ki|ke)?\\s*`, 'i'), '');
  }
  workPart = workPart
    .replace(/\b\d+\s*(?:rupaye\s*)?jama\b.*$/i, '')
    .replace(/\bjama\s*(?:rupaye\s*)?\d+\b.*$/i, '')
    .replace(/\bbaaki\s*(?:rupaye\s*)?\d+\b.*$/i, '')
    .replace(/\b\d+\s*din\s*baad.*$/i, '')
    .trim();

  const clauses = workPart
    .split(/,|\baur\b|\band\b/i)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !/^(jama|baaki|total|kul|rupaye)$/i.test(s));

  const items = [];
  for (const clause of clauses) {
    // Skip clauses that look like deposit/remaining/total summaries
    if (/\b(jama|baaki|total|kul|din)\b/i.test(clause)) continue;

    // Look for pattern like "2 washer 100 rupaye" or "sink ka pipe badla 450 rupaye"
    const nums = [...clause.matchAll(/\b(\d+)\b/g)].map((m) => parseInt(m[1], 10));
    if (nums.length >= 1) {
      let qty = 1;
      let amount = nums[nums.length - 1];
      if (nums.length >= 2 && nums[0] < 50 && nums[1] >= 10) {
        qty = nums[0];
        amount = nums[1];
      }

      let itemName = clause
        .replace(/\b\d+\b/g, '')
        .replace(/\brupaye\b/gi, '')
        .replace(/\s+/g, ' ')
        .trim();

      if (itemName.length > 1) {
        // Capitalize nicely & clean Hinglish phrasing
        itemName = itemName.charAt(0).toUpperCase() + itemName.slice(1);
        if (/sink ka pipe badla/i.test(itemName)) itemName = 'Sink pipe change';
        if (/washer/i.test(itemName)) itemName = 'Washer';

        items.push({
          name: itemName,
          qty,
          rate: Math.round(amount / qty),
          amount
        });
      }
    }
  }

  if (items.length > 0 || explicitTotal !== null || (customerName && deposit !== null)) {
    const itemsSum = items.reduce((acc, it) => acc + it.amount, 0);
    const total = explicitTotal !== null ? explicitTotal : itemsSum;

    if (!customerName) {
      return { intent: 'CLARIFY', question: 'Yeh bill kis customer ke naam banana hai?' };
    }
    if (total <= 0) {
      return { intent: 'CLARIFY', question: `${customerName} ka total kitne rupaye ka kaam hua?` };
    }

    const safeDeposit = deposit !== null ? deposit : 0;
    const computedRemaining = Math.max(0, total - safeDeposit);

    return {
      intent: 'CREATE_BILL',
      billDraft: {
        customerName,
        items: items.length > 0 ? items : [{ name: 'Service Charge', qty: 1, rate: total, amount: total }],
        itemsSum,
        explicitTotal,
        total,
        deposit: safeDeposit,
        explicitRemaining,
        remaining: computedRemaining,
        reminderDays
      }
    };
  }

  // Ambiguous single number or unclear intent -> ask specific question
  if (/\b(\d+)\b/.test(normalized)) {
    return {
      intent: 'CLARIFY',
      question: 'Kitne rupaye jama hue ya kis customer ka bill banana hai? Saaf boliye.'
    };
  }

  return { intent: 'UNKNOWN' };
}

// --- OPTIONAL LLM PARSER (WHEN USER SETS OPENAI OR GEMINI KEY IN SETTINGS) ---
async function parseUtteranceWithOptionalLLM(rawUtterance, context, apiSettings) {
  if (!apiSettings?.apiKey || !apiSettings.apiKey.trim()) {
    return parseUtteranceRuleBased(rawUtterance, context);
  }

  try {
    const systemPrompt = `You are BolKaam NLU for an Indian plumber/karigar billing app. Convert Hinglish/Hindi speech into strict JSON.
Current step: ${context.step}. Pending action: ${context.pendingAction ? context.pendingAction.type : 'none'}.
Return ONLY valid JSON matching one of:
- {"intent":"UNDO"}
- {"intent":"CONFIRM_YES"}
- {"intent":"CONFIRM_NO"}
- {"intent":"SELECT_TEMPLATE","templateId":"plumber|electrician|tailor|hardware|general"}
- {"intent":"SET_SHOP_NAME","shopName":"..."}
- {"intent":"SET_PHONE","phone":"10digits"}
- {"intent":"QUERY_DUES"}
- {"intent":"RECORD_PAYMENT","customerName":"...","amount":100}
- {"intent":"MODIFY_PENDING_BILL","updates":{"deposit":350}}
- {"intent":"CREATE_BILL","billDraft":{"customerName":"...","items":[{"name":"...","qty":1,"rate":450,"amount":450}],"itemsSum":550,"total":550,"deposit":300,"remaining":250,"reminderDays":3}}
- {"intent":"CLARIFY","question":"Hindi/Hinglish question"}`;

    if (apiSettings.provider === 'gemini') {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
          apiSettings.apiKey.trim()
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${systemPrompt}\n\nUser speech: "${rawUtterance}"` }] }],
            generationConfig: { responseMimeType: 'application/json' }
          })
        }
      );
      if (!resp.ok) throw new Error('Gemini API error');
      const data = await resp.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      return JSON.parse(text);
    } else {
      const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiSettings.apiKey.trim()}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: rawUtterance }
          ]
        })
      });
      if (!resp.ok) throw new Error('OpenAI API error');
      const data = await resp.json();
      const text = data?.choices?.[0]?.message?.content || '{}';
      return JSON.parse(text);
    }
  } catch (err) {
    console.warn('LLM fallback to rule-based parser:', err);
    return parseUtteranceRuleBased(rawUtterance, context);
  }
}

// --- MOCK SMS SERVICE (REPLACEABLE LATER BY MSG91 / TWILIO DLT) ---
const MockSmsService = {
  buildReminderMessage(shopName, remainingAmount) {
    return `${shopName || 'Rajesh Plumber'} ki taraf se: aapke ${remainingAmount} rupaye baaki hain, kripya de dein.`;
  },
  sendSimulatedSms({ phone, customerName, message, billId }) {
    return {
      id: `sms-${Date.now()}`,
      billId,
      customerName,
      phone: phone || 'Number Not Set',
      message,
      status: 'Simulated SMS sent',
      timestamp: new Date().toISOString()
    };
  }
};

// ============================================================================
// UI SUB-COMPONENTS
// ============================================================================

/**
 * 1. TemplatePicker Component (First Launch Onboarding)
 */
function TemplatePicker({
  selectedTemplateId,
  customColumns,
  awaitingCustomColumns,
  onSelectCard,
  onStartCustom,
  onSubmitCustomColumns
}) {
  const [colInput, setColInput] = useState('');

  return (
    <div className="space-y-4">
      <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4">
        <p className="text-[20px] font-bold text-stone-900 leading-snug">
          Apna Kaam Chuniye (Select Template)
        </p>
        <p className="text-[18px] text-stone-700 mt-1">
          Boliye <span className="font-bold text-amber-800">"Pehla wala"</span> ya card par tap kijiye.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {TEMPLATES.map((tpl) => {
          const Icon = tpl.icon;
          const isSelected = selectedTemplateId === tpl.id;
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onSelectCard(tpl)}
              className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center justify-between shadow-sm active:scale-[0.99] ${
                isSelected
                  ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-300'
                  : 'bg-white border-stone-300 hover:border-amber-500'
              }`}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center font-extrabold text-[22px] ${
                    isSelected ? 'bg-emerald-600 text-white' : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {tpl.index}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <Icon className="w-6 h-6 text-stone-700" />
                    <span className="text-[22px] font-extrabold text-stone-900">
                      {tpl.hindiIndex}: {tpl.name}
                    </span>
                  </div>
                  <p className="text-[17px] text-stone-600 mt-0.5">
                    Columns: {tpl.columns.join(' • ')}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-7 h-7 text-stone-400 shrink-0" />
            </button>
          );
        })}

        {/* Custom Template Option ("Apna Banao") */}
        <button
          type="button"
          onClick={onStartCustom}
          className={`w-full text-left p-4 rounded-2xl border-2 border-dashed transition-all flex items-center justify-between ${
            awaitingCustomColumns || selectedTemplateId === 'custom'
              ? 'bg-amber-50 border-amber-600'
              : 'bg-stone-50 border-stone-400 hover:border-stone-700'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-stone-800 text-white flex items-center justify-center">
              <PlusCircle className="w-7 h-7" />
            </div>
            <div>
              <span className="text-[22px] font-extrabold text-stone-900">Apna Banao (Custom)</span>
              <p className="text-[17px] text-stone-600">
                {customColumns ? `Columns: ${customColumns.join(' • ')}` : 'Apne hisab se columns banayein'}
              </p>
            </div>
          </div>
          <ChevronRight className="w-7 h-7 text-stone-500" />
        </button>
      </div>

      {awaitingCustomColumns && (
        <div className="bg-white border-2 border-amber-500 rounded-2xl p-4 space-y-3 shadow-md">
          <label className="block text-[20px] font-bold text-stone-900">
            Columns bataiye (jaise: Kaam, Rate, Jama):
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={colInput}
              onChange={(e) => setColInput(e.target.value)}
              placeholder="Item, Qty, Rate, Amount"
              className="flex-1 text-[20px] px-3 py-3 border-2 border-stone-300 rounded-xl focus:border-amber-600 outline-none"
            />
            <button
              type="button"
              onClick={() => {
                if (colInput.trim()) onSubmitCustomColumns(colInput.trim());
              }}
              className="px-5 py-3 bg-emerald-600 text-white font-bold text-[20px] rounded-xl"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * 2. BillPreview Component (Itemized Preview before Saving)
 */
function BillPreview({ shopName, draft }) {
  if (!draft) return null;
  const isPaid = draft.remaining === 0;

  return (
    <div className="bg-white border-2 border-stone-800 rounded-2xl overflow-hidden shadow-lg">
      {/* Shop Header */}
      <div className="bg-stone-900 text-white px-4 py-3 flex items-center justify-between">
        <div>
          <p className="text-[14px] uppercase tracking-wider text-amber-300 font-bold">Naya Bill Preview</p>
          <h3 className="text-[21px] font-extrabold">{shopName || 'Rajesh Plumber, Rohini'}</h3>
        </div>
        <span className="px-3 py-1 rounded-full bg-amber-400 text-stone-950 font-extrabold text-[15px]">
          DRAFT
        </span>
      </div>

      {/* Customer & Reminder Info */}
      <div className="px-4 py-3 bg-stone-100 border-b border-stone-300 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[16px] text-stone-600">Customer: </span>
          <span className="text-[22px] font-extrabold text-stone-950">{draft.customerName}</span>
        </div>
        {draft.reminderDays > 0 && !isPaid && (
          <div className="flex items-center gap-1.5 bg-orange-100 text-orange-900 px-3 py-1 rounded-xl font-bold text-[17px]">
            <Clock className="w-5 h-5" />
            <span>{draft.reminderDays} din baad reminder</span>
          </div>
        )}
      </div>

      {/* Line Items Table */}
      <div className="p-4">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b-2 border-stone-300 text-stone-600 text-[17px]">
              <th className="pb-2 font-bold">Item / Kaam</th>
              <th className="pb-2 font-bold text-center">Qty</th>
              <th className="pb-2 font-bold text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200 text-[20px]">
            {draft.items.map((item, idx) => (
              <tr key={idx}>
                <td className="py-2.5 pr-2 font-semibold text-stone-900">{item.name}</td>
                <td className="py-2.5 px-2 text-center text-stone-700">{item.qty}</td>
                <td className="py-2.5 pl-2 text-right font-bold text-stone-900">₹{item.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals Breakdown */}
        <div className="mt-4 pt-3 border-t-2 border-stone-800 space-y-2">
          <div className="flex justify-between items-center text-[21px] font-bold text-stone-800">
            <span>Total Bill:</span>
            <span>₹{draft.total}</span>
          </div>
          <div className="flex justify-between items-center text-[21px] font-bold text-emerald-700">
            <span>Jama (Received):</span>
            <span>₹{draft.deposit}</span>
          </div>
          <div
            className={`flex justify-between items-center p-3 rounded-xl text-[24px] font-extrabold ${
              isPaid
                ? 'bg-emerald-100 text-emerald-900 border border-emerald-400'
                : 'bg-orange-100 text-orange-900 border border-orange-400'
            }`}
          >
            <span>Baaki (Pending):</span>
            <span>₹{draft.remaining}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * 3. ConfirmCard Component (Mandatory Spoken / Tap Confirmation)
 */
function ConfirmCard({ promptText, onConfirmYes, onConfirmNo, children }) {
  return (
    <div className="bg-amber-50 border-3 border-amber-500 rounded-2xl p-4 shadow-xl space-y-4">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-amber-500 text-white flex items-center justify-center shrink-0 mt-0.5">
          <Volume2 className="w-6 h-6" />
        </div>
        <div>
          <span className="text-[14px] font-extrabold uppercase tracking-wider text-amber-900">
            Confirmation Zaroori Hai
          </span>
          <p className="text-[22px] font-extrabold text-stone-950 leading-snug mt-0.5">{promptText}</p>
        </div>
      </div>

      {children}

      <div className="grid grid-cols-2 gap-3 pt-1">
        <button
          type="button"
          onClick={onConfirmYes}
          className="py-4 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white font-extrabold text-[22px] flex items-center justify-center gap-2 shadow-md"
        >
          <Check className="w-7 h-7 stroke-[3]" />
          <span>Haan</span>
        </button>
        <button
          type="button"
          onClick={onConfirmNo}
          className="py-4 px-4 rounded-2xl bg-orange-600 hover:bg-orange-700 active:scale-[0.98] text-white font-extrabold text-[22px] flex items-center justify-center gap-2 shadow-md"
        >
          <X className="w-7 h-7 stroke-[3]" />
          <span>Badlo</span>
        </button>
      </div>
    </div>
  );
}

/**
 * 4. SmsApprovalCard Component (Simulated SMS Reminder Approval)
 */
function SmsApprovalCard({ bill, customerPhone, smsText, onApprove, onCancel }) {
  if (!bill) return null;

  return (
    <div className="bg-white border-3 border-orange-500 rounded-2xl p-4 shadow-xl space-y-4">
      <div className="flex items-center justify-between">
        <span className="px-3 py-1 rounded-full bg-amber-200 text-amber-950 font-extrabold text-[15px] flex items-center gap-1.5">
          <MessageSquare className="w-4 h-4" />
          Simulated SMS
        </span>
        <span className="text-[17px] font-bold text-stone-600">
          To: {bill.customerName} ({customerPhone ? formatPhonePairs(customerPhone) : 'No Phone'})
        </span>
      </div>

      <div className="bg-stone-100 border-2 border-stone-300 rounded-2xl p-4">
        <p className="text-[21px] font-bold text-stone-900 leading-relaxed">"{smsText}"</p>
      </div>

      <p className="text-[20px] font-extrabold text-orange-900">Reminder bhej dun?</p>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onApprove}
          className="py-4 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[21px] flex items-center justify-center gap-2 shadow-md"
        >
          <Send className="w-6 h-6" />
          <span>Haan, Bhejo</span>
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="py-4 px-4 rounded-2xl bg-stone-200 hover:bg-stone-300 text-stone-900 font-extrabold text-[21px] flex items-center justify-center gap-2"
        >
          <X className="w-6 h-6" />
          <span>Ruko</span>
        </button>
      </div>
    </div>
  );
}

/**
 * 5. DuesList Component (Separates Live Records & Demo Data, Green Paid / Orange Pending)
 */
function DuesList({
  bills,
  customers,
  shopName,
  highlightedDues,
  onTriggerReminderSim,
  onQuickAddPhone
}) {
  const liveBills = bills.filter((b) => !b.isDemo);
  const demoBills = bills.filter((b) => b.isDemo);

  const getCustomerPhone = (custId) => customers.find((c) => c.id === custId)?.phone || '';

  const renderBillCard = (bill) => {
    const isPaid = bill.remaining === 0;
    const phone = getCustomerPhone(bill.customerId);

    return (
      <div
        key={bill.id}
        className={`rounded-2xl border-2 p-4 shadow-sm transition-all ${
          isPaid
            ? 'bg-emerald-50/90 border-emerald-500'
            : highlightedDues
            ? 'bg-orange-100 border-orange-600 ring-2 ring-orange-400'
            : 'bg-white border-orange-400'
        }`}
      >
        {/* Top Row: Customer + Status Badge */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-[23px] font-extrabold text-stone-950">{bill.customerName}</h4>
              {bill.isDemo && (
                <span className="px-2.5 py-0.5 rounded-md bg-stone-800 text-amber-300 text-[13px] font-extrabold tracking-wide">
                  DEMO DATA
                </span>
              )}
              {!bill.isDemo && (
                <span className="px-2.5 py-0.5 rounded-md bg-emerald-700 text-white text-[13px] font-extrabold tracking-wide">
                  NEW BILL
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 mt-1 text-[17px] text-stone-600">
              <Phone className="w-4 h-4" />
              {phone ? (
                <span>{formatPhonePairs(phone)}</span>
              ) : (
                <button
                  type="button"
                  onClick={() => onQuickAddPhone(bill.customerName)}
                  className="text-amber-800 underline font-bold"
                >
                  + Number jodein
                </button>
              )}
            </div>
          </div>

          <div className="text-right">
            {isPaid ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-extrabold text-[18px]">
                <CheckCircle2 className="w-5 h-5" />
                PAID ₹0
              </span>
            ) : (
              <div className="bg-orange-600 text-white px-3.5 py-1.5 rounded-xl">
                <span className="block text-[13px] uppercase font-bold opacity-90">Baaki</span>
                <span className="text-[23px] font-extrabold leading-none">₹{bill.remaining}</span>
              </div>
            )}
          </div>
        </div>

        {/* Work Items Summary */}
        <div className="mt-3 pt-2.5 border-t border-stone-200 text-[18px] text-stone-700 space-y-1">
          {bill.items.map((it, i) => (
            <div key={i} className="flex justify-between">
              <span>
                {it.name} {it.qty > 1 ? `(x${it.qty})` : ''}
              </span>
              <span className="font-semibold">₹{it.amount}</span>
            </div>
          ))}
        </div>

        {/* Accounting Strip: Total | Jama | Baaki */}
        <div className="mt-3 pt-2.5 border-t border-stone-200 grid grid-cols-3 gap-2 text-center bg-stone-50 rounded-xl p-2">
          <div>
            <span className="block text-[14px] text-stone-500 font-bold">Total</span>
            <span className="text-[20px] font-extrabold text-stone-900">₹{bill.total}</span>
          </div>
          <div>
            <span className="block text-[14px] text-emerald-700 font-bold">Jama</span>
            <span className="text-[20px] font-extrabold text-emerald-700">₹{bill.deposit}</span>
          </div>
          <div>
            <span
              className={`block text-[14px] font-bold ${
                isPaid ? 'text-emerald-700' : 'text-orange-700'
              }`}
            >
              Baaki
            </span>
            <span
              className={`text-[20px] font-extrabold ${
                isPaid ? 'text-emerald-700' : 'text-orange-700'
              }`}
            >
              ₹{bill.remaining}
            </span>
          </div>
        </div>

        {/* Reminder Status & Simulate Button */}
        {!isPaid && (
          <div className="mt-3 flex items-center justify-between gap-2 flex-wrap">
            <div className="text-[16px] font-bold text-stone-600 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-orange-600" />
              {bill.reminderStatus === 'sent' ? (
                <span className="text-emerald-700">Simulated SMS sent</span>
              ) : (
                <span>Reminder: {bill.reminderDays || 3} din baad</span>
              )}
            </div>

            <button
              type="button"
              onClick={() => onTriggerReminderSim(bill)}
              disabled={bill.reminderStatus === 'sent'}
              className={`px-3.5 py-2 rounded-xl font-extrabold text-[17px] flex items-center gap-1.5 shadow-sm ${
                bill.reminderStatus === 'sent'
                  ? 'bg-emerald-100 text-emerald-800 cursor-default'
                  : 'bg-amber-500 hover:bg-amber-600 text-stone-950 active:scale-[0.98]'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>
                {bill.reminderStatus === 'sent'
                  ? 'SMS Sent ✓'
                  : `Simulate ${bill.reminderDays || 3} days`}
              </span>
            </button>
          </div>
        )}

        {isPaid && (
          <div className="mt-2.5 text-[16px] font-bold text-emerald-800 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            <span>Hisab clear • Reminder cancelled</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Newly Created Live Bills */}
      {liveBills.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[20px] font-extrabold text-stone-900">
              Aapke Bills ({liveBills.length})
            </h3>
            <span className="text-[15px] font-bold text-emerald-700">{shopName}</span>
          </div>
          {liveBills.map(renderBillCard)}
        </div>
      )}

      {/* Preloaded Demo Data Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-[19px] font-extrabold text-stone-700 flex items-center gap-2">
            <span>Demo Records</span>
            <span className="px-2 py-0.5 rounded bg-stone-200 text-stone-800 text-[13px] font-extrabold">
              DEMO DATA
            </span>
          </h3>
        </div>
        {demoBills.map(renderBillCard)}
      </div>
    </div>
  );
}

/**
 * 6. VoiceMic Fixed Bottom Bar Component
 */
function VoiceMic({
  voiceState,
  transcript,
  assistantReply,
  speechSupported,
  micDenied,
  showTypeInstead,
  onToggleTypeInstead,
  onMicPress,
  onTextSubmit,
  onChipCommand,
  quickChips
}) {
  const [typedText, setTypedText] = useState('');

  const stateConfig = {
    Idle: { bg: 'bg-stone-800 text-white', dot: 'bg-stone-400', label: 'Idle • Boliye' },
    Listening: { bg: 'bg-red-600 text-white', dot: 'bg-white animate-ping', label: 'Listening...' },
    Processing: { bg: 'bg-amber-500 text-stone-950', dot: 'bg-stone-950 animate-pulse', label: 'Processing...' },
    Speaking: { bg: 'bg-emerald-600 text-white', dot: 'bg-white animate-pulse', label: 'Speaking...' },
    'Waiting for confirmation': {
      bg: 'bg-amber-600 text-white',
      dot: 'bg-amber-200 animate-ping',
      label: 'Waiting for confirmation'
    },
    Error: { bg: 'bg-red-700 text-white', dot: 'bg-amber-300', label: 'Error • Dobara boliye' }
  };

  const currentBadge = stateConfig[voiceState] || stateConfig.Idle;
  const isListening = voiceState === 'Listening';

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!typedText.trim()) return;
    onTextSubmit(typedText.trim());
    setTypedText('');
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 flex justify-center pointer-events-none">
      <div className="w-full max-w-[480px] bg-stone-950 text-white rounded-t-3xl shadow-2xl border-t-2 border-stone-700 px-4 pt-3 pb-4 pointer-events-auto">
        {/* Assistant Spoken Reply & Transcript Bubble */}
        <div className="bg-stone-900 border border-stone-700 rounded-2xl p-3 mb-2.5">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span
              className={`inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-[14px] font-extrabold ${currentBadge.bg}`}
            >
              <span className={`w-2.5 h-2.5 rounded-full ${currentBadge.dot}`} />
              {currentBadge.label}
            </span>
            {transcript && (
              <span className="text-[14px] text-amber-300 truncate max-w-[55%]">
                "{transcript}"
              </span>
            )}
          </div>

          <p className="text-[20px] font-bold text-white leading-snug">
            {assistantReply}
          </p>
        </div>

        {/* Quick Tap Demo Voice Command Chips (for noisy environments / desktop testing) */}
        {quickChips && quickChips.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-2 mb-1 no-scrollbar">
            {quickChips.map((chip, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onChipCommand(chip.command)}
                className="shrink-0 px-3 py-1.5 rounded-full bg-stone-800 hover:bg-stone-700 border border-stone-600 text-amber-300 text-[15px] font-bold active:scale-95"
              >
                {chip.label}
              </button>
            ))}
          </div>
        )}

        {/* Optional Type-Instead Input Box */}
        {(showTypeInstead || !speechSupported || micDenied) && (
          <form onSubmit={handleFormSubmit} className="flex gap-2 mb-3">
            <input
              type="text"
              value={typedText}
              onChange={(e) => setTypedText(e.target.value)}
              placeholder="Yahan Hinglish mein likhein..."
              className="flex-1 bg-white text-stone-950 text-[20px] px-3.5 py-2.5 rounded-xl font-semibold outline-none border-2 border-amber-400"
            />
            <button
              type="submit"
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[20px] rounded-xl"
            >
              Bhejo
            </button>
          </form>
        )}

        {/* Central 84px Mic Button + Type Instead Link */}
        <div className="flex items-center justify-between px-2">
          <div className="w-24">
            <button
              type="button"
              onClick={onToggleTypeInstead}
              className="inline-flex items-center gap-1 text-[15px] text-stone-400 hover:text-white underline font-semibold py-2"
            >
              <Keyboard className="w-4 h-4" />
              <span>{showTypeInstead ? 'Hide' : 'Type instead'}</span>
            </button>
          </div>

          <div className="relative flex items-center justify-center">
            {isListening && (
              <span className="absolute w-24 h-24 rounded-full bg-red-500/40 animate-ping" />
            )}
            <button
              type="button"
              onClick={onMicPress}
              aria-label="BolKaam Voice Mic"
              className={`relative w-[84px] h-[84px] rounded-full flex items-center justify-center shadow-xl transition-transform active:scale-95 border-4 ${
                isListening
                  ? 'bg-red-600 border-white text-white'
                  : voiceState === 'Waiting for confirmation'
                  ? 'bg-amber-500 border-white text-stone-950'
                  : 'bg-emerald-600 hover:bg-emerald-500 border-emerald-200 text-white'
              }`}
            >
              {micDenied || !speechSupported ? (
                <MicOff className="w-10 h-10" />
              ) : (
                <Mic className="w-10 h-10" />
              )}
            </button>
          </div>

          <div className="w-24 text-right">
            <span className="text-[14px] text-stone-400 font-semibold block">
              {isListening ? 'Sun raha hoon' : 'Tap to speak'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // --- Persistent Single Source of Truth ---
  const loadInitialState = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.bills)) return parsed;
      }
    } catch (e) {
      console.warn('Failed to load state from localStorage:', e);
    }
    const demo = INITIAL_DEMO_DATA();
    return {
      step: 'TEMPLATE', // 'TEMPLATE' | 'SHOP_NAME' | 'DASHBOARD'
      templateId: null,
      customColumns: null,
      shopName: '',
      customers: demo.customers,
      bills: demo.bills,
      payments: demo.payments,
      smsLogs: demo.smsLogs
    };
  };

  const [appState, setAppState] = useState(loadInitialState);
  const [undoStack, setUndoStack] = useState([]);

  // --- Voice & UI Ephemeral State ---
  const [voiceState, setVoiceState] = useState('Idle');
  const [transcript, setTranscript] = useState('');
  const [assistantReply, setAssistantReply] = useState(
    'Namaste Rajesh ji! Template chuniye. Ek: Plumber. Do: Electrician. Teen: Tailor. Chaar: Hardware. Paanch: General. Kaunsa chahiye?'
  );
  const [ttsMuted, setTtsMuted] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [micDenied, setMicDenied] = useState(false);
  const [failCount, setFailCount] = useState(0);
  const [showTypeInstead, setShowTypeInstead] = useState(false);
  const [noiseWarning, setNoiseWarning] = useState(false);

  // --- Workflow & Confirmation State ---
  const [pendingAction, setPendingAction] = useState(null);
  const [awaitingCustomColumns, setAwaitingCustomColumns] = useState(false);
  const [awaitingPhoneForCustomer, setAwaitingPhoneForCustomer] = useState(null);
  const [highlightedDues, setHighlightedDues] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);

  // --- Optional LLM API Settings (Defaults cleanly to DEMO MODE without keys) ---
  const [apiSettings, setApiSettings] = useState(() => {
    try {
      const s = localStorage.getItem('bolkaam_api_settings');
      return s ? JSON.parse(s) : { provider: 'openai', apiKey: '' };
    } catch {
      return { provider: 'openai', apiKey: '' };
    }
  });

  const recognitionRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const hasGreetedRef = useRef(false);

  // Save Single Source of Truth to localStorage whenever appState changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch (e) {
      console.warn('localStorage write failed:', e);
    }
  }, [appState]);

  useEffect(() => {
    try {
      localStorage.setItem('bolkaam_api_settings', JSON.stringify(apiSettings));
    } catch {
      // ignore
    }
  }, [apiSettings]);

  // --- Text-to-Speech Helper (Hindi/Hinglish voice synthesis) ---
  const speak = useCallback(
    (text, nextStateAfterSpeech = null) => {
      setAssistantReply(text);
      if (ttsMuted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        if (nextStateAfterSpeech) setVoiceState(nextStateAfterSpeech);
        return;
      }

      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        const voices = window.speechSynthesis.getVoices();
        const hiVoice =
          voices.find((v) => v.lang === 'hi-IN') ||
          voices.find((v) => v.lang.startsWith('hi')) ||
          voices.find((v) => v.lang === 'en-IN');
        if (hiVoice) utterance.voice = hiVoice;
        utterance.lang = 'hi-IN';
        utterance.rate = 0.98;

        setVoiceState('Speaking');
        utterance.onend = () => {
          setVoiceState(nextStateAfterSpeech || (pendingAction ? 'Waiting for confirmation' : 'Idle'));
        };
        utterance.onerror = () => {
          setVoiceState(nextStateAfterSpeech || (pendingAction ? 'Waiting for confirmation' : 'Idle'));
        };
        window.speechSynthesis.speak(utterance);
      } catch {
        setVoiceState(nextStateAfterSpeech || 'Idle');
      }
    },
    [ttsMuted, pendingAction]
  );

  // Initial Greeting on First Mount
  useEffect(() => {
    if (hasGreetedRef.current) return;
    hasGreetedRef.current = true;

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
      setShowTypeInstead(true);
    }

    if (appState.step === 'TEMPLATE') {
      const greeting =
        'Namaste Rajesh ji! Template chuniye. Ek: Plumber. Do: Electrician. Teen: Tailor. Chaar: Hardware. Paanch: General. Kaunsa chahiye?';
      setAssistantReply(greeting);
    } else if (appState.step === 'SHOP_NAME') {
      setAssistantReply('Apni dukaan ka naam bataiye.');
    } else {
      setAssistantReply(
        `Namaste ${appState.shopName || 'Rajesh ji'}! Naya bill banane, payment jodne ya "Kiska kitna baaki hai?" poochne ke liye mic dabayein.`
      );
    }
  }, [appState.step, appState.shopName]);

  // Push snapshot to Undo Stack before mutating state
  const commitStateWithUndo = (updaterFn) => {
    setAppState((prev) => {
      setUndoStack((stack) => [...stack.slice(-19), JSON.parse(JSON.stringify(prev))]);
      return updaterFn(prev);
    });
  };

  // --- Execute Confirmed Actions ---
  const executeConfirmedAction = (action) => {
    if (!action) return;

    if (action.type === 'CONFIRM_TEMPLATE') {
      const tpl = TEMPLATES.find((t) => t.id === action.templateId);
      commitStateWithUndo((prev) => ({
        ...prev,
        step: 'SHOP_NAME',
        templateId: action.templateId,
        customColumns: action.customColumns || tpl?.columns || ['Item', 'Qty', 'Rate', 'Amount']
      }));
      setPendingAction(null);
      setAwaitingCustomColumns(false);
      speak('Apni dukaan ka naam bataiye.', 'Idle');
      return;
    }

    if (action.type === 'CONFIRM_SHOP_NAME') {
      commitStateWithUndo((prev) => ({
        ...prev,
        step: 'DASHBOARD',
        shopName: action.shopName
      }));
      setPendingAction(null);
      speak(
        `${action.shopName} save ho gaya. Ab aap bol kar bill bana sakte hain ya baaki pooch sakte hain.`,
        'Idle'
      );
      return;
    }

    if (action.type === 'CONFIRM_BILL') {
      const draft = action.billDraft;
      const existingCustomer = appState.customers.find(
        (c) => c.name.toLowerCase() === draft.customerName.toLowerCase()
      );
      const customerId = existingCustomer ? existingCustomer.id : `cust-${Date.now()}`;
      const newBillId = `bill-${Date.now()}`;

      commitStateWithUndo((prev) => {
        const updatedCustomers = existingCustomer
          ? prev.customers
          : [...prev.customers, { id: customerId, name: draft.customerName, phone: '', isDemo: false }];

        const newBill = {
          id: newBillId,
          customerId,
          customerName: draft.customerName,
          items: draft.items,
          total: draft.total,
          deposit: draft.deposit,
          remaining: draft.remaining,
          reminderDays: draft.remaining > 0 ? draft.reminderDays : 0,
          reminderStatus: draft.remaining > 0 ? 'scheduled' : 'cancelled',
          createdAt: new Date().toISOString(),
          isDemo: false
        };

        const updatedPayments =
          draft.deposit > 0
            ? [
                {
                  id: `pay-${Date.now()}`,
                  billId: newBillId,
                  customerName: draft.customerName,
                  amount: draft.deposit,
                  note: 'Initial Jama (Advance)',
                  timestamp: new Date().toISOString(),
                  isDemo: false
                },
                ...prev.payments
              ]
            : prev.payments;

        return {
          ...prev,
          customers: updatedCustomers,
          bills: [newBill, ...prev.bills],
          payments: updatedPayments
        };
      });

      setPendingAction(null);

      // Step 5: If customer has no phone number yet, ask for it immediately
      if (!existingCustomer || !existingCustomer.phone) {
        setAwaitingPhoneForCustomer({ customerId, customerName: draft.customerName });
        speak(
          `Bill save ho gaya. ${draft.customerName} ka number bataiye.`,
          'Idle'
        );
      } else {
        speak(
          `${draft.customerName} ka ₹${draft.total} ka bill save ho gaya. Baaki ₹${draft.remaining}.`,
          'Idle'
        );
      }
      return;
    }

    if (action.type === 'CONFIRM_PHONE') {
      commitStateWithUndo((prev) => ({
        ...prev,
        customers: prev.customers.map((c) =>
          c.id === action.customerId ? { ...c, phone: action.phone } : c
        )
      }));
      setPendingAction(null);
      setAwaitingPhoneForCustomer(null);
      speak(`${action.customerName} ka number save ho gaya.`, 'Idle');
      return;
    }

    if (action.type === 'CONFIRM_SMS') {
      const smsRecord = MockSmsService.sendSimulatedSms({
        phone: action.phone,
        customerName: action.customerName,
        message: action.smsText,
        billId: action.billId
      });

      commitStateWithUndo((prev) => ({
        ...prev,
        bills: prev.bills.map((b) =>
          b.id === action.billId ? { ...b, reminderStatus: 'sent' } : b
        ),
        smsLogs: [smsRecord, ...prev.smsLogs]
      }));

      setPendingAction(null);
      speak('Simulated SMS sent. Reminder bhej diya gaya hai.', 'Idle');
      return;
    }

    if (action.type === 'CONFIRM_PAYMENT') {
      const { billId, customerName, amount } = action;
      let isNowZero = false;

      commitStateWithUndo((prev) => {
        const updatedBills = prev.bills.map((b) => {
          if (b.id !== billId) return b;
          const newDeposit = b.deposit + amount;
          const newRemaining = Math.max(0, b.total - newDeposit);
          if (newRemaining === 0) isNowZero = true;
          return {
            ...b,
            deposit: newDeposit,
            remaining: newRemaining,
            reminderStatus: newRemaining === 0 ? 'cancelled' : b.reminderStatus
          };
        });

        const newPaymentLog = {
          id: `pay-${Date.now()}`,
          billId,
          customerName,
          amount,
          note: isNowZero ? 'Final Payment (Settled)' : 'Partial Payment Received',
          timestamp: new Date().toISOString(),
          isDemo: false
        };

        return {
          ...prev,
          bills: updatedBills,
          payments: [newPaymentLog, ...prev.payments]
        };
      });

      setPendingAction(null);
      if (isNowZero) {
        speak(
          `${customerName} ka poora hisab clear ho gaya! Baaki 0 rupaye, reminder cancel kar diya gaya hai.`,
          'Idle'
        );
      } else {
        speak(
          `${customerName} ke ${amount} rupaye jama ho gaye. Ab baaki ${action.newRemaining} rupaye hain.`,
          'Idle'
        );
      }
      return;
    }
  };

  // --- Core Utterance Processor ---
  const processUserUtterance = async (rawText) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    setTranscript(trimmed);
    setNoiseWarning(false);
    setFailCount(0);
    setVoiceState('Processing');

    const context = {
      step: appState.step,
      pendingAction,
      awaitingCustomColumns,
      awaitingPhoneForCustomer
    };

    const parsed = await parseUtteranceWithOptionalLLM(trimmed, context, apiSettings);

    // 1. Undo ("Wapas jao")
    if (parsed.intent === 'UNDO') {
      if (undoStack.length === 0) {
        speak('Wapas jaane ke liye koi pichla kaam nahi hai.', 'Idle');
        return;
      }
      const previousSnapshot = undoStack[undoStack.length - 1];
      setUndoStack((s) => s.slice(0, -1));
      setAppState(previousSnapshot);
      setPendingAction(null);
      setAwaitingPhoneForCustomer(null);
      speak('Wapas jao safal! Pichla state wapas aa gaya hai.', 'Idle');
      return;
    }

    // 2. Confirm Yes / No
    if (parsed.intent === 'CONFIRM_YES' && pendingAction) {
      executeConfirmedAction(pendingAction);
      return;
    }

    if (parsed.intent === 'CONFIRM_NO' && pendingAction) {
      const prevType = pendingAction.type;
      setPendingAction(null);
      if (prevType === 'CONFIRM_BILL') {
        speak('Theek hai, kya badalna hai? Jaise boliye "jama 350 tha" ya naya bill boliye.', 'Idle');
      } else if (prevType === 'CONFIRM_TEMPLATE') {
        speak('Theek hai, dobara template chuniye. Ek se Paanch mein kaunsa chahiye?', 'Idle');
      } else if (prevType === 'CONFIRM_SHOP_NAME') {
        speak('Theek hai, apni dukaan ka naam dobara bataiye.', 'Idle');
      } else {
        speak('Theek hai, radd kar diya. Dobara boliye.', 'Idle');
      }
      return;
    }

    // 3. Modify Pending Bill Field ("jama 350 tha")
    if (parsed.intent === 'MODIFY_PENDING_BILL' && pendingAction?.type === 'CONFIRM_BILL') {
      const oldDraft = pendingAction.billDraft;
      const newTotal = parsed.updates.total !== undefined ? parsed.updates.total : oldDraft.total;
      const newDeposit = parsed.updates.deposit !== undefined ? parsed.updates.deposit : oldDraft.deposit;
      const newRemaining =
        parsed.updates.remaining !== undefined
          ? Math.max(0, parsed.updates.remaining)
          : Math.max(0, newTotal - newDeposit);
      const newReminderDays =
        parsed.updates.reminderDays !== undefined ? parsed.updates.reminderDays : oldDraft.reminderDays;

      const updatedDraft = {
        ...oldDraft,
        total: newTotal,
        deposit: newDeposit,
        remaining: newRemaining,
        reminderDays: newReminderDays
      };

      const promptText = `${updatedDraft.customerName}, total ${updatedDraft.total}, jama ${updatedDraft.deposit}, baaki ${updatedDraft.remaining} rupaye, ${updatedDraft.reminderDays} din baad reminder. Sahi hai?`;

      setPendingAction({
        type: 'CONFIRM_BILL',
        billDraft: updatedDraft,
        promptText
      });
      speak(promptText, 'Waiting for confirmation');
      return;
    }

    // 4. Step 1: Template Selection
    if (parsed.intent === 'CUSTOM_TEMPLATE_START') {
      setAwaitingCustomColumns(true);
      speak('Columns bataiye.', 'Idle');
      return;
    }

    if (parsed.intent === 'CUSTOM_TEMPLATE_COLUMNS') {
      const cols = parsed.columnsText
        .split(/,|\baur\b/i)
        .map((s) => s.trim())
        .filter(Boolean);
      const finalCols = cols.length > 0 ? cols : ['Item', 'Rate', 'Amount'];
      const promptText = `Custom template (${finalCols.join(', ')}) chun liya. Sahi hai?`;
      setPendingAction({
        type: 'CONFIRM_TEMPLATE',
        templateId: 'custom',
        customColumns: finalCols,
        promptText
      });
      speak(promptText, 'Waiting for confirmation');
      return;
    }

    if (parsed.intent === 'SELECT_TEMPLATE') {
      const tpl = TEMPLATES.find((t) => t.id === parsed.templateId);
      if (tpl) {
        const promptText = `${tpl.name} chun liya. Sahi hai?`;
        setPendingAction({
          type: 'CONFIRM_TEMPLATE',
          templateId: tpl.id,
          promptText
        });
        speak(promptText, 'Waiting for confirmation');
      }
      return;
    }

    // 5. Step 2: Shop Name Setup
    if (parsed.intent === 'SET_SHOP_NAME') {
      const promptText = `Dukaan ka naam "${parsed.shopName}". Sahi hai?`;
      setPendingAction({
        type: 'CONFIRM_SHOP_NAME',
        shopName: parsed.shopName,
        promptText
      });
      speak(promptText, 'Waiting for confirmation');
      return;
    }

    // 6. Step 5: Customer Phone Capture
    if (parsed.intent === 'SET_PHONE' && awaitingPhoneForCustomer) {
      const paired = formatPhonePairs(parsed.phone);
      const promptText = `${awaitingPhoneForCustomer.customerName} ka number ${paired}. Sahi hai?`;
      setPendingAction({
        type: 'CONFIRM_PHONE',
        customerId: awaitingPhoneForCustomer.customerId,
        customerName: awaitingPhoneForCustomer.customerName,
        phone: parsed.phone,
        promptText
      });
      speak(promptText, 'Waiting for confirmation');
      return;
    }

    if (parsed.intent === 'SKIP_PHONE' && awaitingPhoneForCustomer) {
      setAwaitingPhoneForCustomer(null);
      speak('Theek hai, number baad mein jod sakte hain.', 'Idle');
      return;
    }

    if (parsed.intent === 'INVALID_PHONE') {
      speak('10 ank ka mobile number boliye.', 'Idle');
      return;
    }

    // 7. Step 7: Dues Query ("Kiska kitna baaki hai?")
    if (parsed.intent === 'QUERY_DUES') {
      const pendingBills = appState.bills.filter((b) => b.remaining > 0);
      setHighlightedDues(true);
      setTimeout(() => setHighlightedDues(false), 6000);

      if (pendingBills.length === 0) {
        speak('Abhi kisi ka koi paisa baaki nahi hai. Sab clear hai!', 'Idle');
        return;
      }

      // Group pending amount by customer name
      const byCustomer = {};
      for (const b of pendingBills) {
        byCustomer[b.customerName] = (byCustomer[b.customerName] || 0) + b.remaining;
      }

      const spokenList = Object.entries(byCustomer)
        .map(([name, amt]) => `${name}, ${amt} rupaye`)
        .join('. ');

      speak(`${spokenList}.`, 'Idle');
      return;
    }

    // 8. Step 8: Record Payment ("Verma ji ne 100 rupaye diye")
    if (parsed.intent === 'RECORD_PAYMENT') {
      const matchingBills = appState.bills.filter(
        (b) => b.customerName.toLowerCase() === parsed.customerName.toLowerCase() && b.remaining > 0
      );

      if (matchingBills.length === 0) {
        const anyCustomer = appState.bills.find(
          (b) => b.customerName.toLowerCase() === parsed.customerName.toLowerCase()
        );
        if (anyCustomer) {
          speak(`${parsed.customerName} ka koi paisa baaki nahi hai, hisab pehle se clear hai.`, 'Idle');
        } else {
          speak(`${parsed.customerName} ka koi bill nahi mila. Pehle bill banayein.`, 'Idle');
        }
        return;
      }

      // Check for ambiguous duplicate customers with the exact same name on separate bills
      if (matchingBills.length > 1) {
        speak(`Kaun se ${parsed.customerName}? Ek se zyada pending bill hain.`, 'Idle');
        return;
      }

      const targetBill = matchingBills[0];
      if (parsed.amount > 10000) {
        const promptText = `Badi rakam: ${parsed.customerName} ne ${parsed.amount} rupaye diye. Pakka sahi hai?`;
        setPendingAction({
          type: 'CONFIRM_PAYMENT',
          billId: targetBill.id,
          customerName: targetBill.customerName,
          amount: parsed.amount,
          newRemaining: Math.max(0, targetBill.remaining - parsed.amount),
          promptText
        });
        speak(promptText, 'Waiting for confirmation');
        return;
      }

      const newRemaining = Math.max(0, targetBill.remaining - parsed.amount);
      const promptText = `${parsed.amount} rupaye mil gaye, baaki ${newRemaining}. Sahi hai?`;

      setPendingAction({
        type: 'CONFIRM_PAYMENT',
        billId: targetBill.id,
        customerName: targetBill.customerName,
        amount: parsed.amount,
        newRemaining,
        promptText
      });
      speak(promptText, 'Waiting for confirmation');
      return;
    }

    // 9. Step 3 & 4: Create Bill + Edge Case Validation
    if (parsed.intent === 'CREATE_BILL') {
      const draft = parsed.billDraft;

      // Edge case: Total mismatch between item sum and spoken total
      if (
        draft.explicitTotal !== null &&
        draft.itemsSum > 0 &&
        draft.explicitTotal !== draft.itemsSum
      ) {
        speak(
          `Total mel nahi khaa raha. ${draft.itemsSum} hai ya ${draft.explicitTotal}?`,
          'Idle'
        );
        return;
      }

      // Edge case: Extra confirmation for amounts > 10,000
      if (draft.total > 10000) {
        const promptText = `Badi rakam: ${draft.customerName}, total ${draft.total} rupaye, jama ${draft.deposit}, baaki ${draft.remaining}. Pakka sahi hai?`;
        setPendingAction({
          type: 'CONFIRM_BILL',
          billDraft: draft,
          promptText
        });
        speak(promptText, 'Waiting for confirmation');
        return;
      }

      const promptText = `${draft.customerName}, total ${draft.total}, jama ${draft.deposit}, baaki ${draft.remaining} rupaye, ${draft.reminderDays} din baad reminder. Sahi hai?`;
      setPendingAction({
        type: 'CONFIRM_BILL',
        billDraft: draft,
        promptText
      });
      speak(promptText, 'Waiting for confirmation');
      return;
    }

    // 10. Specific Clarification Question
    if (parsed.intent === 'CLARIFY' && parsed.question) {
      speak(parsed.question, 'Idle');
      return;
    }

    // 11. Unrecognized command
    speak('Samajh nahi aaya. Dobara saaf boliye, jaise "Kiska kitna baaki hai?"', 'Idle');
  };

  // --- Web Speech API Recognition Handler ---
  const startListening = () => {
   const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
      setShowTypeInstead(true);
      setVoiceState('Error');
      setAssistantReply('Is browser mein voice mic uplabdh nahi hai. Neeche type karke use karein.');
      return;
    }

    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }

      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.lang = 'hi-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      setVoiceState('Listening');
      setTranscript('');

      // 8-second silence reminder
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = setTimeout(() => {
        setAssistantReply('Main sun raha hoon, boliye.');
      }, 8000);

      recognition.onresult = (event) => {
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        const result = event.results?.[0]?.[0];
        const spokenText = result?.transcript || '';
        const confidence = typeof result?.confidence === 'number' ? result.confidence : 0.9;

        // Low confidence (< 0.6) or empty transcript handling
        if (!spokenText.trim() || (confidence > 0 && confidence < 0.6)) {
          const nextFails = failCount + 1;
          setFailCount(nextFails);
          setNoiseWarning(true);
          if (nextFails >= 3) {
            setShowTypeInstead(true);
          }
          setVoiceState('Error');
          speak('Awaaz saaf nahi aayi, dobara boliye.', 'Error');
          return;
        }

        processUserUtterance(spokenText);
      };

      recognition.onerror = (event) => {
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setMicDenied(true);
          setShowTypeInstead(true);
          setVoiceState('Error');
          setAssistantReply('Mic ki anumati nahi mili. Neeche "Type instead" box se likh kar chalayein.');
          return;
        }

        const nextFails = failCount + 1;
        setFailCount(nextFails);
        setNoiseWarning(true);
        if (nextFails >= 3) {
          setShowTypeInstead(true);
        }
        setVoiceState('Error');
        speak('Awaaz saaf nahi aayi, dobara boliye.', 'Error');
      };

      recognition.onend = () => {
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        setVoiceState((prev) => (prev === 'Listening' ? 'Idle' : prev));
      };

      recognition.start();
    } catch {
      setShowTypeInstead(true);
      setVoiceState('Error');
      setAssistantReply('Mic shuru nahi ho paya. Neeche type karke use karein.');
    }
  };

  // --- Trigger Step 6: Simulate X Days SMS Approval ---
  const handleTriggerReminderSim = (bill) => {
    if (bill.reminderStatus === 'sent') {
      speak('Is bill ka reminder pehle hi bheja ja chuka hai.', 'Idle');
      return;
    }

    const customer = appState.customers.find((c) => c.id === bill.customerId);
    const smsText = MockSmsService.buildReminderMessage(appState.shopName, bill.remaining);

    setPendingAction({
      type: 'CONFIRM_SMS',
      billId: bill.id,
      customerName: bill.customerName,
      phone: customer?.phone || '',
      smsText,
      promptText: 'Reminder bhej dun?'
    });
    speak('Reminder bhej dun?', 'Waiting for confirmation');
  };

  // --- Reset Demo Data ---
  const handleResetDemoData = () => {
    const demo = INITIAL_DEMO_DATA();
    setUndoStack([]);
    setPendingAction(null);
    setAwaitingPhoneForCustomer(null);
    setAppState({
      step: 'TEMPLATE',
      templateId: null,
      customColumns: null,
      shopName: '',
      customers: demo.customers,
      bills: demo.bills,
      payments: demo.payments,
      smsLogs: []
    });
    speak(
      'Demo data reset ho gaya. Namaste Rajesh ji! Template chuniye. Ek: Plumber. Do: Electrician. Teen: Tailor. Chaar: Hardware. Paanch: General. Kaunsa chahiye?',
      'Idle'
    );
  };

  // --- Summary Totals Calculation ---
  const totalBaaki = appState.bills.reduce((sum, b) => sum + b.remaining, 0);
  const totalJama = appState.bills.reduce((sum, b) => sum + b.deposit, 0);

  // --- Context-Sensitive Quick Demo Voice Chips ---
  const getQuickChips = () => {
    if (pendingAction) {
      const base = [
        { label: '✅ "Haan"', command: 'Haan' },
        { label: '❌ "Badlo"', command: 'Badlo' }
      ];
      if (pendingAction.type === 'CONFIRM_BILL') {
        base.push({ label: '✏️ "Jama 350 tha"', command: 'Jama 350 tha' });
      }
      return base;
    }

    if (appState.step === 'TEMPLATE') {
      return [
        { label: '1️⃣ "Pehla wala"', command: 'Pehla wala' },
        { label: '2️⃣ "Electrician"', command: 'Electrician' },
        { label: '✨ "Apna banao"', command: 'Apna banao' }
      ];
    }

    if (appState.step === 'SHOP_NAME') {
      return [{ label: '🏪 "Rajesh Plumber, Rohini"', command: 'Rajesh Plumber, Rohini' }];
    }

    if (awaitingPhoneForCustomer) {
      return [
        { label: '📱 "98 76 54 32 10"', command: '9876543210' },
        { label: '⏭️ "Baad mein"', command: 'Baad mein' }
      ];
    }

    return [
      {
        label: '🧾 Verma ji ₹550 bill',
        command:
          'Verma ji ke ghar sink ka pipe badla, 450 rupaye, do washer 100 rupaye, 300 jama, baaki 250, teen din baad yaad dilao.'
      },
      { label: '📋 "Kiska kitna baaki hai?"', command: 'Kiska kitna baaki hai?' },
      { label: '💰 "Verma ji ne 100 rupaye diye"', command: 'Verma ji ne 100 rupaye diye' },
      { label: '✅ "Verma ji ne 250 de diye"', command: 'Verma ji ne 250 de diye' },
      { label: '↩️ "Wapas jao"', command: 'Wapas jao' }
    ];
  };

  return (
    <div className="min-h-screen bg-stone-200 flex justify-center font-sans text-stone-950 selection:bg-amber-300">
      {/* Mobile-First 480px Container */}
      <div className="w-full max-w-[480px] min-h-screen bg-[#FAF8F5] shadow-2xl flex flex-col relative pb-[265px]">
        {/* Sticky Top App Header */}
        <header className="sticky top-0 z-30 bg-stone-950 text-white px-4 py-3 shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-amber-400 text-stone-950 flex items-center justify-center font-black text-[22px]">
                ब
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-[21px] font-extrabold tracking-tight leading-none">
                    {appState.shopName || 'BolKaam'}
                  </h1>
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-extrabold uppercase ${
                      apiSettings.apiKey
                        ? 'bg-emerald-500 text-stone-950'
                        : 'bg-amber-400 text-stone-950'
                    }`}
                  >
                    {apiSettings.apiKey ? 'AI LIVE' : 'DEMO MODE'}
                  </span>
                </div>
                <p className="text-[14px] text-stone-400 mt-0.5">
                  {appState.shopName ? 'BolKaam Voice Khata' : 'Bol kar bill aur reminder'}
                </p>
              </div>
            </div>

            {/* Header Utility Buttons: Undo, History, Mute, Settings */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => processUserUtterance('Wapas jao')}
                disabled={undoStack.length === 0}
                title="Wapas jao (Undo)"
                className={`p-2.5 rounded-xl border ${
                  undoStack.length > 0
                    ? 'bg-stone-800 border-amber-400 text-amber-300 active:scale-95'
                    : 'bg-stone-900 border-stone-800 text-stone-600 cursor-not-allowed'
                }`}
              >
                <RotateCcw className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => setShowHistoryDrawer((v) => !v)}
                title="Payment & SMS History"
                className="p-2.5 rounded-xl bg-stone-800 border border-stone-700 text-stone-200 hover:text-white"
              >
                <History className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setTtsMuted((m) => !m);
                  if (window.speechSynthesis) window.speechSynthesis.cancel();
                }}
                title={ttsMuted ? 'Unmute Voice' : 'Mute Voice'}
                className="p-2.5 rounded-xl bg-stone-800 border border-stone-700 text-stone-200"
              >
                {ttsMuted ? <VolumeX className="w-5 h-5 text-red-400" /> : <Volume2 className="w-5 h-5 text-emerald-400" />}
              </button>

              <button
                type="button"
                onClick={() => setShowSettings((s) => !s)}
                title="Settings & Demo Reset"
                className="p-2.5 rounded-xl bg-stone-800 border border-stone-700 text-stone-200"
              >
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        {/* Noise Warning Banner when confidence < 0.6 */}
        {noiseWarning && (
          <div className="mx-4 mt-3 bg-red-100 border-2 border-red-500 rounded-2xl p-3.5 flex items-center gap-3">
            <AlertCircle className="w-7 h-7 text-red-700 shrink-0" />
            <div>
              <p className="text-[20px] font-extrabold text-red-900 leading-tight">
                Shor hai? Paas aakar boliye.
              </p>
              <p className="text-[16px] text-red-800">
                Awaaz saaf nahi aayi ({failCount}/3 attempts)
              </p>
            </div>
          </div>
        )}

        {/* Settings Drawer (Optional LLM Key + Demo Data Reset) */}
        {showSettings && (
          <div className="mx-4 mt-3 bg-white border-2 border-stone-800 rounded-2xl p-4 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[21px] font-extrabold text-stone-950">Settings & Mode</h2>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="p-1.5 rounded-lg bg-stone-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 text-[16px] text-stone-800">
              <p className="font-bold">
                Current Mode: {apiSettings.apiKey ? 'AI LLM Connected' : 'DEMO MODE (Offline Rule-Based Hinglish Parser)'}
              </p>
              <p className="mt-1 text-stone-600">
                Bina kisi API key ke sabhi 9 voice steps kaam karte hain. Optional key neeche daal sakte hain.
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-[17px] font-bold text-stone-800">
                Optional LLM Provider (OpenAI / Gemini)
              </label>
              <select
                value={apiSettings.provider}
                onChange={(e) => setApiSettings({ ...apiSettings, provider: e.target.value })}
                className="w-full p-3 text-[18px] border-2 border-stone-300 rounded-xl bg-white"
              >
                <option value="openai">OpenAI (gpt-4o-mini)</option>
                <option value="gemini">Google Gemini (gemini-2.0-flash)</option>
              </select>
              <input
                type="password"
                value={apiSettings.apiKey}
                onChange={(e) => setApiSettings({ ...apiSettings, apiKey: e.target.value })}
                placeholder="Key not set (Optional API Key)"
                className="w-full p-3 text-[18px] border-2 border-stone-300 rounded-xl"
              />
            </div>

            <div className="pt-2 border-t border-stone-200 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowSettings(false);
                  handleResetDemoData();
                }}
                className="w-full py-3.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-[19px] flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-5 h-5" />
                <span>Reset Demo Data & Start Over</span>
              </button>
            </div>
          </div>
        )}

        {/* Transaction & Simulated SMS History Drawer */}
        {showHistoryDrawer && (
          <div className="mx-4 mt-3 bg-white border-2 border-stone-800 rounded-2xl p-4 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[21px] font-extrabold text-stone-950">Hisab & SMS History</h2>
              <button
                type="button"
                onClick={() => setShowHistoryDrawer(false)}
                className="p-1.5 rounded-lg bg-stone-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <h3 className="text-[17px] font-extrabold text-emerald-800 mb-2">
                Jama / Payment Log ({appState.payments.length})
              </h3>
              <div className="space-y-2 max-h-44 overflow-y-auto">
                {appState.payments.map((p) => (
                  <div
                    key={p.id}
                    className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 flex justify-between items-center text-[17px]"
                  >
                    <div>
                      <span className="font-bold text-stone-900">{p.customerName}</span>
                      <span className="block text-[14px] text-stone-600">{p.note}</span>
                    </div>
                    <span className="font-extrabold text-emerald-700">+₹{p.amount}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-[17px] font-extrabold text-amber-800 mb-2">
                Simulated SMS Logs ({appState.smsLogs.length})
              </h3>
              {appState.smsLogs.length === 0 ? (
                <p className="text-[16px] text-stone-500">Abhi tak koi simulated SMS nahi bheja gaya.</p>
              ) : (
                <div className="space-y-2 max-h-44 overflow-y-auto">
                  {appState.smsLogs.map((s) => (
                    <div
                      key={s.id}
                      className="p-2.5 rounded-xl bg-amber-50 border border-amber-300 text-[16px]"
                    >
                      <div className="flex justify-between font-bold text-stone-900">
                        <span>{s.customerName}</span>
                        <span className="text-emerald-700">{s.status}</span>
                      </div>
                      <p className="text-stone-700 mt-1">"{s.message}"</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Main Scrollable Content Area */}
        <main className="flex-1 px-4 pt-4 space-y-5">
          {/* Active Confirmation Overlay Card (Mandatory before saving/sending) */}
          {pendingAction && (
            <div className="space-y-3">
              {pendingAction.type === 'CONFIRM_BILL' && (
                <BillPreview shopName={appState.shopName} draft={pendingAction.billDraft} />
              )}

              {pendingAction.type === 'CONFIRM_SMS' ? (
                <SmsApprovalCard
                  bill={appState.bills.find((b) => b.id === pendingAction.billId)}
                  customerPhone={pendingAction.phone}
                  smsText={pendingAction.smsText}
                 onApprove={() => executeConfirmedAction(pendingAction)}
onCancel={() => {
  setPendingAction(null);
  speak('Reminder radd kar diya.', 'Idle');
}}
/>
              ) : (
                <ConfirmCard
  promptText={pendingAction.promptText}
  onConfirmYes={() => executeConfirmedAction(pendingAction)}
  onConfirmNo={() => processUserUtterance('Badlo')}
>
  Confirm?
</ConfirmCard>
              )}
            </div>
          )}

          {/* STEP 1: TemplatePicker */}
          {appState.step === 'TEMPLATE' && !pendingAction && (
            <TemplatePicker
              selectedTemplateId={appState.templateId}
              customColumns={appState.customColumns}
              awaitingCustomColumns={awaitingCustomColumns}
              onSelectCard={(tpl) => {
                const promptText = `${tpl.name} chun liya. Sahi hai?`;
                setPendingAction({
                  type: 'CONFIRM_TEMPLATE',
                  templateId: tpl.id,
                  promptText
                });
                speak(promptText, 'Waiting for confirmation');
              }}
              onStartCustom={() => {
                setAwaitingCustomColumns(true);
                speak('Columns bataiye.', 'Idle');
              }}
              onSubmitCustomColumns={(colsText) =>
                processUserUtterance(colsText)
              }
            />
          )}

          {/* STEP 2: Shop Name Setup */}
          {appState.step === 'SHOP_NAME' && !pendingAction && (
            <div className="bg-white border-2 border-stone-800 rounded-2xl p-5 shadow-md space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-900 flex items-center justify-center">
                <Store className="w-8 h-8" />
              </div>
              <h2 className="text-[24px] font-extrabold text-stone-950">
                Apni Dukaan Ka Naam Bataiye
              </h2>
              <p className="text-[20px] text-stone-700 leading-relaxed">
                Yeh naam har bill aur customer SMS par dikhega. Jaise boliye:{' '}
                <span className="font-extrabold text-stone-950">"Rajesh Plumber, Rohini"</span>
              </p>
              <button
                type="button"
                onClick={() => processUserUtterance('Rajesh Plumber, Rohini')}
                className="w-full py-4 px-4 rounded-2xl bg-amber-400 hover:bg-amber-500 text-stone-950 font-extrabold text-[20px] shadow"
              >
                Use "Rajesh Plumber, Rohini"
              </button>
            </div>
          )}

          {/* STEP 5: Phone Capture Prompt Banner */}
          {awaitingPhoneForCustomer && !pendingAction && (
            <div className="bg-amber-50 border-2 border-amber-500 rounded-2xl p-4 shadow-md space-y-3">
              <div className="flex items-center gap-3">
                <Phone className="w-7 h-7 text-amber-800 shrink-0" />
                <div>
                  <h3 className="text-[21px] font-extrabold text-stone-950">
                    {awaitingPhoneForCustomer.customerName} ka number bataiye
                  </h3>
                  <p className="text-[17px] text-stone-700">
                    10 ank boliye, app jodi mein padh kar confirm karega.
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => processUserUtterance('9876543210')}
                  className="flex-1 py-3 px-3 rounded-xl bg-stone-900 text-white font-bold text-[18px]"
                >
                  Sample: 98 76 54 32 10
                </button>
                <button
                  type="button"
                  onClick={() => processUserUtterance('Baad mein')}
                  className="py-3 px-4 rounded-xl bg-stone-200 text-stone-800 font-bold text-[18px]"
                >
                  Skip
                </button>
              </div>
            </div>
          )}

          {/* STEP 3-9: Main Dashboard (Summary Cards + DuesList) */}
          {appState.step === 'DASHBOARD' && (
            <>
              {/* High-Contrast Summary Totals Strip */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-orange-600 text-white rounded-2xl p-4 shadow-md">
                  <span className="text-[16px] font-bold uppercase tracking-wide opacity-90 block">
                    Kul Baaki (Pending)
                  </span>
                  <span className="text-[30px] font-black leading-tight mt-1 block">
                    ₹{totalBaaki}
                  </span>
                </div>
                <div className="bg-emerald-600 text-white rounded-2xl p-4 shadow-md">
                  <span className="text-[16px] font-bold uppercase tracking-wide opacity-90 block">
                    Kul Jama (Received)
                  </span>
                  <span className="text-[30px] font-black leading-tight mt-1 block">
                    ₹{totalJama}
                  </span>
                </div>
              </div>

              {/* Quick Action Bar for Dues Query & Undo */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => processUserUtterance('Kiska kitna baaki hai?')}
                  className="flex-1 py-3.5 px-4 rounded-2xl bg-stone-900 hover:bg-stone-800 text-amber-300 font-extrabold text-[19px] flex items-center justify-center gap-2 shadow"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>Kiska kitna baaki hai?</span>
                </button>

                {undoStack.length > 0 && (
                  <button
                    type="button"
                    onClick={() => processUserUtterance('Wapas jao')}
                    className="py-3.5 px-4 rounded-2xl bg-amber-200 hover:bg-amber-300 text-stone-950 font-extrabold text-[19px] flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-5 h-5" />
                    <span>Wapas jao</span>
                  </button>
                )}
              </div>

              {/* Customer Bills & Dues List */}
              <DuesList
                bills={appState.bills}
                customers={appState.customers}
                shopName={appState.shopName}
                highlightedDues={highlightedDues}
                onTriggerReminderSim={handleTriggerReminderSim}
                onQuickAddPhone={(customerName) => {
                  const cust = appState.customers.find((c) => c.name === customerName);
                  if (cust) {
                    setAwaitingPhoneForCustomer({ customerId: cust.id, customerName: cust.name });
                    speak(`${cust.name} ka number bataiye.`, 'Idle');
                  }
                }}
              />
            </>
          )}
        </main>

        {/* Persistent Fixed Bottom VoiceMic Bar */}
        <VoiceMic
          voiceState={voiceState}
          transcript={transcript}
          assistantReply={assistantReply}
          speechSupported={speechSupported}
          micDenied={micDenied}
          showTypeInstead={showTypeInstead}
          onToggleTypeInstead={() => setShowTypeInstead((v) => !v)}
          onMicPress={startListening}
          onTextSubmit={(text) => processUserUtterance(text)}
          onChipCommand={(cmd) => processUserUtterance(cmd)}
          quickChips={getQuickChips()}
        />
      </div>
    </div>
  );
}