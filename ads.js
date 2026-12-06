// বিজ্ঞাপন কনফিগ ও Premium গেট
// AdMob ID গুলো অ্যাপে প্রকাশ্য থাকে, তাই এখানে রাখা নিরাপদ।
// Test মোডে Google-এর টেস্ট ID ব্যবহার হবে (আসল বিজ্ঞাপনে ক্লিক হয়ে অ্যাকাউন্ট ঝুঁকিতে না পড়ে)।
const ADS = {
  mode: 'test',                 // 'test' বা 'production'
  enabled: true,                // অ্যাডমিন প্যানেল থেকে বন্ধ/চালু
  production: {
    appId: 'ca-app-pub-2199379575729840~1722455716',
    bannerUnitId: 'ca-app-pub-2199379575729840/4462355035'
  },
  test: {
    appId: 'ca-app-pub-3940256099942544~3347511713',
    bannerUnitId: 'ca-app-pub-3940256099942544/6300978111'
  }
};

// Premium ও মেয়াদ চালু থাকলে বিজ্ঞাপন দেখাবে না
function isPremiumActive(profile) {
  if (!profile || profile.plan !== 'premium') return false;
  if (profile.lifetime) return true;
  const exp = profile.premiumExpiry;
  if (!exp) return false;
  const ms = exp.toMillis ? exp.toMillis() : Number(exp);
  return ms > Date.now();
}

// মূল মালিকের Gmail-এ কখনো বিজ্ঞাপন দেখাবে না
const AD_FREE_EMAIL = 'hasannahidgmeil@gmail.com';

function shouldShowAds(profile, email) {
  if (email && email.toLowerCase() === AD_FREE_EMAIL) return false;
  return ADS.enabled && !isPremiumActive(profile);
}

function currentAdIds() {
  return ADS.mode === 'production' ? ADS.production : ADS.test;
}

// ব্যানার স্লট: শুধু Free ইউজারের জন্য দেখানো হবে
function renderBannerSlot(profile, email) {
  const slot = document.getElementById('ad-banner');
  if (!slot) return;
  const show = shouldShowAds(profile, email);
  slot.style.display = show ? 'flex' : 'none';
  document.body.style.paddingBottom = show ? '56px' : '';
}
