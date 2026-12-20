// Farm Manager Pro — আলাদা AI মডেল কনফিগারেশন ফাইল
// ভবিষ্যতে শুধু মডেল নাম, থিংকিং লেভেল, সার্চ বা টাইমআউট বদলাতে চাইলে শুধু এই ফাইলটি বদলালেই হবে;
// index.html বারবার বদলাতে বা আপলোড করতে হবে না।
window.AI_MODEL_CONFIG = {
  // স্মার্ট সার্চ রাউটিং: true থাকলে শুধু বাজার দর/সর্বশেষ খবর/আবহাওয়া ধরনের প্রশ্নেই গুগল সার্চ চালু হবে।
  // হিসাব, খরচ, ডিম/মৃত্যু বা সাধারণ খামার প্রশ্নে সরাসরি দ্রুত মডেল চলবে (গুগল সার্চ ছাড়াই)।
  smartSearch: true,

  // লাইভ স্ট্রিমিং: true থাকলে পুরো উত্তর শেষ হওয়ার আগে প্রথম শব্দ থেকেই স্ক্রিনে দেখাতে শুরু করবে।
  stream: true,

  // উত্তরের ধরন: 'short' = ছোট ও মূল পয়েন্ট, 'normal' = মাঝারি, 'detailed' = বিস্তারিত
  responseStyle: 'short',

  // যে শব্দগুলো থাকলে গুগল সার্চ দরকার বলে ধরা হবে
  webSearchKeywords: [
    'আজকের দাম', 'বাজার দর', 'বর্তমান দাম', 'দাম কত', 'সর্বশেষ', 'নতুন খবর', 'খবর',
    'আবহাওয়া', 'আবহাওয়া', 'তাপমাত্রা', 'বৃষ্টি', 'ঝড়', 'ঝড়', 'সার্চ', 'অনলাইন',
    'বাজারে', 'ট্রেন্ড', 'টিকার দাম', 'ওষুধের দাম', 'খাবারের দাম', 'মুরগির দাম',
    'ডিমের দাম', 'গরুর দাম', 'মাছের দাম', 'price', 'rate', 'market', 'latest',
    'weather', 'news', 'search', 'online', 'today'
  ],

  // গুগল সার্চ দরকার হলে প্রথমে এই মডেলটি চেষ্টা করবে (ব্যর্থ হলে নিচের দ্রুত মডেলে যাবে)
  searchModel: {
    name: 'gemini-3.5-flash-lite+search',
    model: 'gemini-3.5-flash-lite',
    useSearch: true,
    maxOutputTokens: 500,
    thinkingLevel: 'MINIMAL',
    timeoutMs: 12000
  },

  // সাধারণ ও হিসাবভিত্তিক প্রশ্নের জন্য দ্রুত মডেলের ক্রম (গুগল সার্চ ছাড়া)
  textModels: [
    {
      name: 'gemini-3.5-flash-lite',
      model: 'gemini-3.5-flash-lite',
      useSearch: false,
      maxOutputTokens: 500,
      thinkingLevel: 'MINIMAL',
      timeoutMs: 8000
    },
    {
      name: 'gemini-3.8-flash',
      model: 'gemini-3.8-flash',
      useSearch: false,
      maxOutputTokens: 500,
      thinkingLevel: 'LOW',
      timeoutMs: 12000
    },
    {
      name: 'gemini-4-hydrogen',
      model: 'gemini-4-hydrogen',
      useSearch: false,
      maxOutputTokens: 500,
      thinkingLevel: 'LOW',
      timeoutMs: 15000
    }
  ],

  // লাইভ অডিও কলের মডেলের ক্রম ও টাইমআউট
  liveModels: ['gemini-4-live', 'gemini-3.8-live'],
  liveTimeoutMs: 15000,

  // চাইল্ড খামার (ব্রয়লার/গরু/মাছ) থেকে index.html-এর উত্তরের অপেক্ষার সর্বোচ্চ সময় (ms)
  childTimeoutMs: 80000,

  // কতটি পুরোনো কথোপকথন AI মনে রাখবে (কম হলে প্রম্পট হালকা ও উত্তর দ্রুত হয়)
  historyTurns: 6,

  // ভয়েস সেটিংস (নারী / পুরুষ)
  defaultVoice: 'female',
  voices: {
    female: 'Aoede',
    male: 'Puck'
  }
};
