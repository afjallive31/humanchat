'use strict';
const I18N = {
  en: {
    tagline: 'A stranger could become your next friend.',
    heroBadge: 'Real people · Worldwide · 18+',
    chipNoLogin: '✓ No login', chipNoAds: '✓ No ads', chipFree: '✓ Free', chipInstant: '⚡ Talk to anyone',
    previewHi: 'Hi! Where are you from?', previewReply: 'Hello! Nice to meet you 👋', previewSeen: '✓✓ Seen',
    joinTitle: 'Your first hello is seconds away',
    featuresTitle: 'Why people love HumanChat',
    featNoLoginT: 'No login, ever', featNoLoginD: 'No account, no password, no profile. Just open and talk.',
    featNoAdsT: 'Zero ads', featNoAdsD: 'Nothing interrupting your conversation. Ever.',
    featFlagT: 'Country flags', featFlagD: 'See which country your partner is chatting from.',
    featReelsT: 'Share Reels', featReelsD: 'Send Reels links safely — phone numbers and photos stay blocked.',
    featSaveT: 'Save for 2 days', featSaveD: 'Both agree and the chat is kept for 2 days with a secret code. Unsaved history is removed when the chat ends.',
    featSeenT: 'Instant + seen', featSeenD: 'Messages arrive instantly, with ✓✓ seen receipts.',
    howTitle: 'How it works',
    step1T: 'Choose & confirm', step1D: 'Pick your gender and prove you are human.',
    step2T: 'Say hello to someone', step2D: 'See who is online — gender and country flag — tap anyone, and your private chat starts instantly.',
    step3T: 'Chat, save, return', step3D: 'Enjoy the conversation — save it together and resume within 2 days.',
    sub: 'No login. No ads. Someone, somewhere, is one hello away — choose your gender, prove you are human, and say it.',
    yourGender: 'Your gender', female: 'Woman', male: 'Man', nonbinary: 'Non-binary', other: 'Other',
    genderHint: 'Shown to your chat partner as the gender you chose. Without login it cannot be verified — please be honest.',
    adult: 'I am 18 years or older and I will treat people with respect.',
    humanLabel: 'Prove you are human',
    start: 'Start Chatting',
    peopleTitle: 'Who will you say hello to?',
    peopleHint: 'Tap anyone and say hello — your private chat starts instantly. No waiting, no matching.',
    peopleEmpty: 'No one else is online right now. Talk in the lobby below, or check back in a moment.',
    personOnline: 'Online', personBusy: 'Chatting now', tapToChat: 'Tap to chat',
    safetyHint: 'You can share Reels links, but phone numbers and photos are not allowed. Never share your address, passwords or money with a stranger. You can block and report anyone at any time.',
    privacyNote: 'Privacy: your country flag is shown to your chat partner. Chats are not end-to-end encrypted. Only reported chats may be reviewed for safety; action may be taken against anyone found guilty. When a chat ends, its history is automatically removed — unless you both save it, in which case it is kept for 2 days only.',
    fromCountry: (c) => 'from ' + c,
    savedChats: 'Your saved chats',
    home: 'Home', backToChat: 'Back to chat',
    backToChatWith: (g) => '💬 You have an ongoing chat with a ' + g + '.',
    oldFriends: 'Old friends',
    friendsHint: 'People you are chatting with, plus saved chats (kept for 2 days). Unsaved history is removed when a chat ends.',
    friendSaved: '💾 Saved', friendEnded: 'Ended', friendActive: 'Chatting now',
    friendMessages: (n) => n + (n === 1 ? ' message' : ' messages'),
    lastTalked: 'Last talked',
    resumeTitle: 'Resume a saved chat',
    resumeHint: 'Enter the secret code you received when you and your partner saved the chat. It works on any device, for 2 days from saving.',
    resumeBtn: 'Resume chat',
    resumeNote: 'The human check and 18+ confirmation above also apply when resuming.',
    lobbyTitle: 'Lobby',
    lobbyHint: 'Talk here with everyone who is online. Your gender and country flag are shown. Phone numbers and photos are blocked. Lobby messages are automatically removed after 2 days.',
    lobbyEmpty: 'No lobby messages yet — say hello! 👋',
    lobbyPlaceholder: 'Message the lobby…', lobbyYou: 'You', cancel: 'Cancel',
    bannedNotice: 'You are temporarily banned after repeated reports. Please try again later.',
    save: 'Save chat', report: 'Report', block: 'Block',
    newCode: 'New resume code', deleteChat: 'Delete saved chat', leave: 'Leave chat',
    codeIntro: 'Your secret resume code — keep it safe. Anyone with this code can reopen this chat as you. The saved chat is deleted after 2 days.',
    copy: 'Copy', copied: 'Copied!', savedIt: 'I saved it',
    send: 'Send', typeMessage: 'Type a message…',
    sentLabel: 'Sent', seenLabel: 'Seen',
    reply: 'Reply', cancelReply: 'Cancel reply',
    replyingToYou: 'Replying to yourself', replyingToPartner: 'Replying to your partner',
    replyingToLobby: 'Replying in the lobby',
    quotedYou: 'You', quotedPartner: 'Your partner',
    installApp: '📲 Install app',
    reportTitle: 'Report this person',
    reportHint: 'Your report and the last few messages will be stored for safety review.',
    rHarass: 'Harassment or abuse', rSexual: 'Sexual content', rSpam: 'Spam or scam', rMinor: 'Seems under 18',
    reportBlockLabel: 'Also block this person and end the chat', reportSend: 'Send report',
    footer: 'HumanChat · No login · No ads · 18+ only · Be kind',
    privacyLink: 'Privacy', termsLink: 'Terms',
    newQuestion: 'A new question is shown above — please answer it.',
    matchedTitle: '💬 New chat! Say hello',
    newMessageTitle: '💬 New message',
    partnerIs: (g) => 'Chatting with a ' + g,
    chosenGender: 'Gender chosen by them (not verified)',
    partnerOnline: 'Online', partnerOffline: 'Away right now',
    typing: 'typing…',
    sayHi: 'You are connected. Say hello! 👋',
    partnerLeft: 'Your partner left this chat.',
    youLeft: 'You left this chat.',
    saveAsk: 'Save this chat together? If you both agree, it is kept for 2 days and each of you gets a secret code to resume. Otherwise its history is removed when the chat ends.',
    saveWaitingPartner: 'You asked to save. Waiting for your partner to agree…',
    partnerWantsSave: 'Your partner wants to save this chat. Tap “Save chat” if you agree.',
    chatSaved: (date) => '✅ Chat saved for 2 days' + (date ? ' (deleted ' + date + ')' : '') + '. You can leave and resume with your code until then.',
    expiresOn: (date) => 'Deleted ' + date,
    confirmBlock: 'Block this person? They will not be able to chat with you again.',
    confirmDelete: 'Delete this saved chat for both of you? This cannot be undone.',
    watchReel: 'Watch reel',
    pickGender: 'Please choose your gender first.',
    needAdult: 'Please confirm you are 18 or older.',
    needHuman: 'Please answer the human check.',
    reportThanks: 'Thank you. Your report was saved.',
    unread: 'new',
    lastSeenSaved: 'Saved chat',
  },
  bn: {
    tagline: 'একজন অপরিচিতই হতে পারে তোমার পরের বন্ধু।',
    heroBadge: 'আসল মানুষ · সারা বিশ্ব · ১৮+',
    chipNoLogin: '✓ লগিন নেই', chipNoAds: '✓ বিজ্ঞাপন নেই', chipFree: '✓ ফ্রি', chipInstant: '⚡ যেকোনো কারো সঙ্গে কথা বলুন',
    previewHi: 'হাই! আপনি কোন দেশ থেকে?', previewReply: 'হ্যালো! পরিচিত হয়ে ভালো লাগলো 👋', previewSeen: '✓✓ দেখেছেন',
    joinTitle: 'তোমার প্রথম হ্যালো মাত্র কয়েক সেকেন্ড দূরে',
    featuresTitle: 'কেন মানুষ HumanChat পছন্দ করে',
    featNoLoginT: 'লগিনের ঝামেলা নেই', featNoLoginD: 'অ্যাকাউন্ট নেই, পাসওয়ার্ড নেই, প্রোফাইল নেই। ঢুকেই কথা শুরু।',
    featNoAdsT: 'বিজ্ঞাপন একদম নেই', featNoAdsD: 'কথার মাঝে কোনো বিরক্তি নেই। কখনোই না।',
    featFlagT: 'দেশের পতাকা', featFlagD: 'সঙ্গী কোন দেশ থেকে ম্যাসেজ করছেন, পতাকাসহ দেখুন।',
    featReelsT: 'রিলস শেয়ার করুন', featReelsD: 'নিরাপদে রিলসের লিংক পাঠান — ফোন নম্বর ও ছবি ব্লক থাকে।',
    featSaveT: '২ দিনের জন্য সেভ করুন', featSaveD: 'দুজনে রাজি হলে চ্যাটটা গোপন কোডসহ ২ দিন রাখা হবে। সেভ না করলে চ্যাট শেষ হলেই হিস্ট্রি মুছে যাবে।',
    featSeenT: 'সাথে সাথে + দেখেছেন', featSeenD: 'ম্যাসেজ পৌঁছায় সাথে সাথে, ✓✓ দেখেছেন চিহ্নসহ।',
    howTitle: 'কীভাবে কাজ করে',
    step1T: 'বেছে নিন ও নিশ্চিত করুন', step1D: 'নিজের জেন্ডার বেছে নিন, মানুষ কিনা প্রমাণ করুন।',
    step2T: 'কাউকে হ্যালো বলো', step2D: 'কে কে অনলাইনে আছে দেখো — জেন্ডার ও দেশের পতাকাসহ — যেকোনো একজনকে চাপ দিলেই সাথে সাথে প্রাইভেট চ্যাট।',
    step3T: 'চ্যাট করুন, সেভ করুন, ফিরে আসুন', step3D: 'গল্প জমুক — দুজনে সেভ করে ২ দিনের মধ্যে আবার ফিরে আসুন।',
    sub: 'লগিন নেই। বিজ্ঞাপন নেই। পৃথিবীর কোথাও একজন মানুষ তোমার একটা হ্যালোর দূরত্বে — জেন্ডার বেছে নাও, মানুষ কিনা প্রমাণ করো, আর হ্যালো বলো।',
    yourGender: 'আপনার জেন্ডার', female: 'নারী', male: 'পুরুষ', nonbinary: 'নন-বাইনারি', other: 'অন্যান্য',
    genderHint: 'আপনি যেটা বেছে নেবেন সেটাই সঙ্গীকে দেখানো হবে। লগিন ছাড়া যাচাই করা যায় না — অনুগ্রহ করে সত্যিটা বেছে নিন।',
    adult: 'আমার বয়স ১৮ বছর বা তার বেশি এবং আমি সবার সঙ্গে ভদ্র আচরণ করবো।',
    humanLabel: 'প্রমাণ করুন আপনি মানুষ',
    start: 'কথা শুরু করো',
    peopleTitle: 'কাকে হ্যালো বলবে?',
    peopleHint: 'যেকোনো একজনকে চাপ দিয়ে হ্যালো বলো — সাথে সাথে প্রাইভেট চ্যাট শুরু। অপেক্ষা নেই, ম্যাচিং নেই।',
    peopleEmpty: 'এখন আর কেউ অনলাইনে নেই। নিচের লবিতে কথা বলুন, অথবা একটু পরে আবার দেখুন।',
    personOnline: 'অনলাইনে আছেন', personBusy: 'এখন চ্যাটে আছেন', tapToChat: 'চ্যাট করতে চাপ দিন',
    safetyHint: 'রিলসের লিংক শেয়ার করতে পারবেন, কিন্তু ফোন নম্বর ও ছবি দেওয়া যাবে না। অপরিচিত কাউকে ঠিকানা, পাসওয়ার্ড বা টাকা দেবেন না। যেকোনো সময় ব্লক ও রিপোর্ট করতে পারবেন।',
    privacyNote: 'গোপনীয়তা: আপনার দেশের পতাকা চ্যাট সঙ্গীকে দেখানো হয়। চ্যাট এন্ড-টু-এন্ড এনক্রিপ্টেড নয়। শুধু রিপোর্ট করা চ্যাট নিরাপত্তার জন্য দেখা হতে পারে; দোষী হলে ব্যবস্থা নেওয়া হবে। চ্যাট শেষ হলেই হিস্ট্রি অটোমেটিক মুছে যাবে — তবে দুজনে সেভ করলে শুধু ২ দিন রাখা হবে।',
    fromCountry: (c) => c + ' থেকে',
    savedChats: 'আপনার সেভ করা চ্যাট',
    home: 'হোম', backToChat: 'চ্যাটে ফিরুন',
    backToChatWith: (g) => '💬 একজন ' + g + '-এর সঙ্গে আপনার চ্যাট চলছে।',
    oldFriends: 'পুরান বন্ধু',
    friendsHint: 'যাদের সঙ্গে চ্যাট চলছে, আর সেভ করা চ্যাট (২ দিন রাখা হয়)। সেভ না করা চ্যাট শেষ হলেই হিস্ট্রি মুছে যাবে।',
    friendSaved: '💾 সেভ করা', friendEnded: 'শেষ হয়েছে', friendActive: 'এখন চ্যাট চলছে',
    friendMessages: (n) => n + 'টি ম্যাসেজ',
    lastTalked: 'শেষ কথা',
    resumeTitle: 'সেভ করা চ্যাটে ফিরে যান',
    resumeHint: 'চ্যাট সেভ করার সময় পাওয়া গোপন কোডটা বসান। সেভ করার পর ২ দিন যেকোনো ডিভাইস থেকে কাজ করবে।',
    resumeBtn: 'চ্যাটে ফিরুন',
    resumeNote: 'ফিরে আসার সময়ও উপরের মানুষ-যাচাই ও ১৮+ নিশ্চিতকরণ লাগবে।',
    cancel: 'বাতিল',
    lobbyTitle: 'লবি',
    lobbyHint: 'অনলাইনে থাকা সবার সঙ্গে এখানে কথা বলুন। আপনার জেন্ডার ও দেশের পতাকা দেখানো হবে। ফোন নম্বর ও ছবি ব্লক থাকে। লবির ম্যাসেজ ২ দিন পর অটোমেটিক মুছে যায়।',
    lobbyEmpty: 'লবিতে এখনো কোনো ম্যাসেজ নেই — হ্যালো বলুন! 👋',
    lobbyPlaceholder: 'লবিতে ম্যাসেজ লিখুন…', lobbyYou: 'আপনি',
    bannedNotice: 'অনেক রিপোর্ট পাওয়ায় আপনি সাময়িকভাবে ব্যান হয়েছেন। পরে আবার চেষ্টা করুন।',
    save: 'চ্যাট সেভ', report: 'রিপোর্ট', block: 'ব্লক',
    newCode: 'নতুন কোড', deleteChat: 'সেভ করা চ্যাট মুছুন', leave: 'চ্যাট ছাড়ুন',
    codeIntro: 'আপনার গোপন কোড — যত্নে রাখুন। এই কোড যার কাছে থাকবে সে আপনার হয়ে এই চ্যাট খুলতে পারবে। সেভ করা চ্যাট ২ দিন পর মুছে যাবে।',
    copy: 'কপি', copied: 'কপি হয়েছে!', savedIt: 'সেভ করেছি',
    send: 'পাঠান', typeMessage: 'ম্যাসেজ লিখুন…',
    sentLabel: 'পাঠানো হয়েছে', seenLabel: 'দেখেছেন',
    reply: 'রিপ্লাই', cancelReply: 'রিপ্লাই বাতিল',
    replyingToYou: 'নিজের ম্যাসেজের রিপ্লাই', replyingToPartner: 'সঙ্গীর ম্যাসেজের রিপ্লাই',
    replyingToLobby: 'লবিতে রিপ্লাই',
    quotedYou: 'আপনি', quotedPartner: 'আপনার সঙ্গী',
    installApp: '📲 অ্যাপ ইনস্টল করুন',
    reportTitle: 'এই ব্যক্তিকে রিপোর্ট করুন',
    reportHint: 'আপনার রিপোর্ট ও শেষ কয়েকটি ম্যাসেজ নিরাপত্তা পর্যালোচনার জন্য রাখা হবে।',
    rHarass: 'হয়রানি বা গালাগালি', rSexual: 'যৌন বিষয়বস্তু', rSpam: 'স্প্যাম বা প্রতারণা', rMinor: 'বয়স ১৮-এর কম মনে হচ্ছে',
    reportBlockLabel: 'এই ব্যক্তিকে ব্লক করে চ্যাট শেষও করুন', reportSend: 'রিপোর্ট পাঠান',
    footer: 'HumanChat · লগিন নেই · বিজ্ঞাপন নেই · শুধু ১৮+ · ভদ্র থাকুন',
    privacyLink: 'গোপনীয়তা', termsLink: 'শর্তাবলি',
    newQuestion: 'উপরে নতুন প্রশ্ন দেওয়া হয়েছে — অনুগ্রহ করে উত্তর দিন।',
    matchedTitle: '💬 নতুন চ্যাট! হ্যালো বলুন',
    newMessageTitle: '💬 নতুন ম্যাসেজ',
    partnerIs: (g) => 'কথা হচ্ছে একজন ' + g + '-এর সঙ্গে',
    chosenGender: 'তাদের বেছে নেওয়া জেন্ডার (যাচাই করা নয়)',
    partnerOnline: 'অনলাইনে আছেন', partnerOffline: 'এখন দূরে আছেন',
    typing: 'লিখছেন…',
    sayHi: 'যুক্ত হয়েছেন। হ্যালো বলুন! 👋',
    partnerLeft: 'আপনার সঙ্গী চ্যাট ছেড়ে গেছেন।',
    youLeft: 'আপনি চ্যাট ছেড়েছেন।',
    saveAsk: 'দুজনে মিলে চ্যাটটা সেভ করবেন? দুজনে রাজি হলে চ্যাটটা ২ দিন রাখা হবে আর প্রত্যেকে ফিরে আসার গোপন কোড পাবেন। না হলে চ্যাট শেষ হলেই হিস্ট্রি মুছে যাবে।',
    saveWaitingPartner: 'আপনি সেভ করতে চেয়েছেন। সঙ্গীর সম্মতির অপেক্ষা…',
    partnerWantsSave: 'আপনার সঙ্গী চ্যাটটা সেভ করতে চান। রাজি হলে “চ্যাট সেভ” চাপুন।',
    chatSaved: (date) => '✅ চ্যাট ২ দিনের জন্য সেভ হয়েছে' + (date ? ' (' + date + ' মুছে যাবে)' : '') + '। ততদিন কোড দিয়ে ফিরে আসতে পারবেন।',
    expiresOn: (date) => date + ' মুছে যাবে',
    confirmBlock: 'এই ব্যক্তিকে ব্লক করবেন? এরপর তিনি আপনার সঙ্গে চ্যাট করতে পারবেন না।',
    confirmDelete: 'দুজনের জন্যই সেভ করা চ্যাটটা মুছে ফেলবেন? এটা ফেরানো যাবে না।',
    watchReel: 'রিলস দেখুন',
    pickGender: 'আগে আপনার জেন্ডার বেছে নিন।',
    needAdult: 'অনুগ্রহ করে নিশ্চিত করুন আপনার বয়স ১৮ বা তার বেশি।',
    needHuman: 'অনুগ্রহ করে মানুষ-যাচাইয়ের উত্তর দিন।',
    reportThanks: 'ধন্যবাদ। আপনার রিপোর্ট সেভ হয়েছে।',
    unread: 'নতুন',
    lastSeenSaved: 'সেভ করা চ্যাট',
  },
};

// First visit: follow the browser language (Bengali if bn, else
// English). After the user toggles, their choice is remembered.
let lang = localStorage.getItem('hc_lang') ||
  (((navigator.languages && navigator.languages[0]) || navigator.language || '')
    .toLowerCase().startsWith('bn') ? 'bn' : 'en');
let token = localStorage.getItem('hc_token') || null;
let selectedGender = localStorage.getItem('hc_gender') || null;
let challenge = null;
let turnstileSiteKey = null;
let turnstileToken = null;
let currentState = null;
let pollTimer = null;
let lastMessageCount = -1;
let renderedConvId = null;
let renderedCount = 0;
let renderedLastId = null;
let seenReceiptState = { id: null, seen: false }; // for seen pop animation
let endedShownFor = null;
let homeOverride = false; // viewing home while a chat is still active
let bannedNoticeShown = false;
let lastRenderSignature = null;
let reportReason = 'Harassment or abuse';
let eventSource = null;
let sseConnected = false;
let sseFailures = 0;
let sseReconnectTimer = null;
let sseGeneration = 0;
const pendingMessages = new Map(); // clientId -> optimistic message
let replyingTo = null; // {id, text, mine, convId} quote-reply target (private)
let lobbyReplyingTo = null; // {id, text, mine} quote-reply target (lobby)
let renderedLang = null; // rebuild bubbles when language flips (quote labels)

const $ = (id) => document.getElementById(id);
const t = () => I18N[lang];

// Keep --app-height equal to the REAL visible height. On some phone
// browsers 100dvh is taller than the visible screen, which pushed the
// composer below the fold; visualViewport.height is what the user can
// actually see, and it shrinks when the keyboard opens, so the composer
// stays visible above the keyboard like Messenger/WhatsApp.
let appHeightRaf = null;
function syncAppHeight() {
  appHeightRaf = null;
  const vv = window.visualViewport;
  const h = Math.round(vv ? vv.height : window.innerHeight);
  if (!h) return;
  const root = document.documentElement;
  const prev = parseFloat(root.style.getPropertyValue('--app-height')) || 0;
  if (Math.abs(h - prev) < 2) return; // ignore sub-pixel jitter: no jumpiness
  const box = $('messages');
  const wasNearBottom = box &&
    box.scrollHeight - box.scrollTop - box.clientHeight < 80;
  root.style.setProperty('--app-height', h + 'px');
  if (wasNearBottom && document.body.classList.contains('chatting')) {
    box.scrollTop = box.scrollHeight;
  }
}
function queueSyncAppHeight() {
  if (appHeightRaf === null) appHeightRaf = requestAnimationFrame(syncAppHeight);
}
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', queueSyncAppHeight);
  window.visualViewport.addEventListener('scroll', queueSyncAppHeight);
}
window.addEventListener('resize', queueSyncAppHeight);
window.addEventListener('orientationchange', queueSyncAppHeight);
syncAppHeight();

function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (typeof t()[key] === 'string') el.textContent = t()[key];
  });
  $('langToggleLabel').textContent = lang === 'en' ? 'বাংলা' : 'English';
  $('messageInput').placeholder = t().typeMessage;
  $('lobbyInput').placeholder = t().lobbyPlaceholder;
  $('sendBtn').setAttribute('aria-label', t().send);
  $('sendBtn').title = t().send;
  const installBtnEl = $('installBtn');
  if (installBtnEl) installBtnEl.textContent = t().installApp;
  renderedConvId = null; // force message list rebuild in the new language
  if (currentState) render(currentState);
}

async function api(pathname, options = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  const res = await fetch(pathname, {
    method: options.method || (options.body ? 'POST' : 'GET'),
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ||
    'কিছু একটা ভুল হয়েছে। আবার চেষ্টা করুন। / Something went wrong. Please try again.');
  return data;
}

async function loadChallenge() {
  if (turnstileSiteKey) return;
  try {
    challenge = await api('/api/challenge', { body: {} });
    $('captchaQuestion').textContent = challenge.question;
    $('captchaAnswer').value = '';
  } catch (e) { /* next poll will retry */ }
}

function humanBody() {
  return {
    challengeId: challenge ? challenge.challengeId : null,
    answer: $('captchaAnswer').value,
    honeypot: $('honeypot').value,
    turnstileToken,
  };
}

async function handleJoinError(errorId, e) {
  if (/Human check|মানুষ-যাচাই/.test(e.message || '')) {
    await loadChallenge(); // auto-fetch a fresh question
    showError(errorId, e.message + ' ' + t().newQuestion);
  } else {
    showError(errorId, e.message);
  }
}

function showError(id, msg) {
  const el = $(id);
  el.textContent = msg || '';
  el.hidden = !msg;
}

function genderLabel(g) {
  return { female: t().female, male: t().male, nonbinary: t().nonbinary, other: t().other }[g] || g;
}
function genderIcon(g) {
  return { female: '♀', male: '♂', nonbinary: '⚧', other: '●' }[g] || '●';
}

// Country flag from the ISO code (regional indicator symbols), e.g.
// BD -> 🇧🇩, AE -> 🇦🇪. Country name is shown as the server returns it.
function flagEmoji(code) {
  const c = String(code || '').trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(c)) return '';
  return String.fromCodePoint(...[...c].map((ch) => 0x1F1E6 + ch.charCodeAt(0) - 65));
}
function countryLabel(code, name) {
  const flag = flagEmoji(code);
  if (!flag) return '';
  return flag + ' ' + (name || String(code).toUpperCase());
}
function partnerCountryLabel(partner) {
  return partner ? countryLabel(partner.countryCode, partner.countryName) : '';
}
// Saved chats are kept 2 days from saving; show when they delete.
function expiryDateLabel(expiresAt) {
  if (!expiresAt) return '';
  return new Date(expiresAt).toLocaleString(lang === 'bn' ? 'bn-BD' : [],
    { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function renderSignature(state) {
  const conv = state.conversation;
  const msgs = conv ? conv.messages : [];
  const last = msgs[msgs.length - 1];
  return JSON.stringify([
    lang, state.status, homeOverride, state.bannedUntil || null,
    (state.people || []).map((p) => [p.key, p.gender, p.countryCode, p.busy, p.unread]),
    state.me ? state.me.countryCode : null,
    (state.lobby || []).map((m) => [m.id, m.mine, m.gender, m.countryCode, m.replyTo && m.replyTo.id]),
    (state.savedChats || []).map((c) => [c.id, c.unread, c.lastActivity, c.lastMessage,
      c.partnerCountryCode, c.expiresAt]),
    (state.friends || []).map((f) => [f.id, f.saved, f.status, f.messageCount,
      f.lastActivity, f.unread, f.partnerOnline, f.partnerCountryCode, f.canOpen,
      f.expiresAt]),
    conv ? [conv.id, conv.status, conv.saved, conv.expiresAt, conv.iRequestedSave,
      conv.partnerRequestedSave, conv.myResumeCode, conv.partner.gender,
      conv.partner.online, conv.partner.typing, conv.partner.countryCode,
      conv.partnerReadAt || 0, msgs.length,
      last ? last.id : null, last ? !!last.pending : false] : null,
  ]);
}

function msgCursor() {
  const conv = currentState && currentState.conversation;
  if (!conv) return {};
  for (let i = conv.messages.length - 1; i >= 0; i--) {
    if (!conv.messages[i].pending) {
      return { convId: conv.id, sinceMsgId: conv.messages[i].id };
    }
  }
  return { convId: conv.id };
}

// Gentle match/new-message notification: a soft WebAudio beep (no
// external file) and a flashing tab title while the tab is hidden.
// Browsers only allow sound after a user interaction, so the audio
// context is created/resumed on the first tap/keypress.
let audioCtx = null;
function unlockAudio() {
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  } catch (e) { /* sound is best-effort */ }
}
document.addEventListener('pointerdown', unlockAudio);
document.addEventListener('keydown', unlockAudio);
function beep() {
  if (!audioCtx || audioCtx.state !== 'running') return;
  try {
    const t0 = audioCtx.currentTime;
    [880, 1174.66].forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t0 + i * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.12, t0 + i * 0.16 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.16 + 0.15);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(t0 + i * 0.16);
      osc.stop(t0 + i * 0.16 + 0.16);
    });
  } catch (e) { /* sound is best-effort */ }
}
const baseTitle = document.title;
let titleFlashTimer = null;
function flashTitle(text) {
  if (!document.hidden) return;
  stopTitleFlash();
  let on = false;
  titleFlashTimer = setInterval(() => {
    on = !on;
    document.title = on ? text + ' — HumanChat' : baseTitle;
  }, 1000);
  document.title = text + ' — HumanChat';
}
function stopTitleFlash() {
  if (titleFlashTimer) { clearInterval(titleFlashTimer); titleFlashTimer = null; }
  document.title = baseTitle;
}
function notify(kind) {
  beep();
  flashTitle(kind === 'matched' ? t().matchedTitle : t().newMessageTitle);
}
// Detect a fresh match / new incoming messages by comparing with the
// previous state. The very first render never notifies.
function detectNotifications(prev, next) {
  if (!prev || !next) return;
  // Someone tapped you: a direct chat appeared while you were on home.
  if (prev.status !== 'chatting' && next.status === 'chatting' && next.conversation &&
      (!prev.conversation || prev.conversation.id !== next.conversation.id)) {
    notify('matched');
    return;
  }
  const pc = prev.conversation;
  const nc = next.conversation;
  if (pc && nc && pc.id === nc.id) {
    const prevTheirs = pc.messages.filter((m) => !m.mine).length;
    const nextTheirs = nc.messages.filter((m) => !m.mine).length;
    if (nextTheirs > prevTheirs) notify('message');
  }
}

function render(state) {
  // Incremental poll responses carry only newer messages: merge them into
  // the history we already have instead of replacing it.
  const incoming = state.conversation;
  const existing = currentState && currentState.conversation;
  if (incoming && incoming.messagesPartial && existing && existing.id === incoming.id) {
    const seen = new Set(existing.messages.map((m) => m.id));
    incoming.messages = existing.messages.concat(
      incoming.messages.filter((m) => !seen.has(m.id)));
  }
  if (incoming) {
    // Reconcile optimistic sends: drop the instant bubble once the
    // confirmed message (same clientId) arrives via SSE or the send
    // response; keep still-pending bubbles if a state refresh lands
    // while the send is in flight.
    const confirmed = new Set(incoming.messages.map((m) => m.clientId).filter(Boolean));
    incoming.messages = incoming.messages.filter(
      (m) => !(m.pending && confirmed.has(m.clientId)));
    for (const [clientId, pending] of pendingMessages) {
      if (confirmed.has(clientId)) pendingMessages.delete(clientId);
      else if (pending.convId === incoming.id &&
          !incoming.messages.some((m) => m.id === pending.id)) {
        incoming.messages.push(pending);
      }
    }
    incoming.messages.sort((a, b) => a.ts - b.ts);
  }
  if (incoming) delete incoming.messagesPartial;
  // Chat polls don't carry the home lists; keep the last ones we got so
  // the home screen doesn't blank out between home polls.
  if (existing && state.status === 'chatting' && !(state.friends || []).length &&
      (currentState.friends || []).length) {
    state.friends = currentState.friends;
    state.savedChats = currentState.savedChats;
  }
  if (state.status !== 'chatting') homeOverride = false;
  detectNotifications(currentState, state);
  currentState = state;
  const signature = renderSignature(state);
  if (signature === lastRenderSignature) return; // nothing changed: skip DOM work
  lastRenderSignature = signature;
  // Home can be viewed mid-chat without leaving it: the chat keeps
  // polling in the background and the banner leads back to it.
  const showHome = state.status === 'idle' ||
    (homeOverride && state.status === 'chatting');
  const showChat = state.status === 'chatting' && !homeOverride;
  $('view-home').hidden = !showHome;
  $('view-chat').hidden = !showChat;
  renderLobby(state);
  if (state.bannedUntil && state.bannedUntil > Date.now() && state.status === 'idle') {
    showError('joinError', t().bannedNotice);
    bannedNoticeShown = true;
  } else if (bannedNoticeShown) {
    showError('joinError', '');
    bannedNoticeShown = false;
  }
  document.body.classList.toggle('chatting', showChat);
  if (!showChat) closeChatMenu();
  const backBanner = $('backToChatBanner');
  backBanner.hidden = !(homeOverride && state.status === 'chatting' && state.conversation);
  if (!backBanner.hidden) {
    const backCountry = partnerCountryLabel(state.conversation.partner);
    $('backToChatText').textContent =
      t().backToChatWith(genderLabel(state.conversation.partner.gender)) +
      (backCountry ? ' ' + t().fromCountry(backCountry) : '');
  }
  // People online: tap anyone to start a private chat directly.
  const people = state.people || [];
  const peopleCard = $('peopleCard');
  if (peopleCard) {
    peopleCard.hidden = !token || !showHome;
    $('peopleEmpty').hidden = people.length > 0;
    const peopleList = $('peopleList');
    peopleList.textContent = '';
    people.forEach((person) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'saved-item person-item';
      const main = document.createElement('span');
      main.className = 'friend-main';
      const title = document.createElement('span');
      const personCountry = countryLabel(person.countryCode, person.countryName);
      title.textContent = '🟢 ' + genderIcon(person.gender) + ' ' +
        genderLabel(person.gender) +
        (personCountry ? ' · ' + personCountry : '');
      const meta = document.createElement('span');
      meta.className = 'friend-meta';
      meta.textContent = (person.busy ? t().personBusy : t().personOnline) +
        ' · ' + t().tapToChat;
      main.append(title, meta);
      const right = document.createElement('span');
      if (person.unread > 0) {
        const badge = document.createElement('span');
        badge.className = 'badge';
        badge.textContent = person.unread + ' ' + t().unread;
        right.appendChild(badge);
      }
      btn.append(main, right);
      btn.onclick = async () => {
        btn.disabled = true;
        showError('peopleError', '');
        try {
          homeOverride = false;
          render(await api('/api/people/' + person.key + '/chat', { body: {} }));
          $('messageInput').focus({ preventScroll: true });
        } catch (e) { showError('peopleError', e.message); }
        finally { btn.disabled = false; }
      };
      peopleList.appendChild(btn);
    });
  }

  // saved chats on home
  const saved = state.savedChats || [];
  $('savedCard').hidden = saved.length === 0;
  const list = $('savedList');
  list.textContent = '';
  saved.forEach((chat) => {
    const btn = document.createElement('button');
    btn.className = 'saved-item';
    const left = document.createElement('span');
    const savedCountry = countryLabel(chat.partnerCountryCode, chat.partnerCountryName);
    left.textContent = genderIcon(chat.partnerGender) + ' ' + genderLabel(chat.partnerGender) +
      (savedCountry ? ' · ' + savedCountry : '') +
      (chat.lastMessage ? ' — ' + chat.lastMessage : '') +
      (chat.expiresAt ? ' · ⏳ ' + t().expiresOn(expiryDateLabel(chat.expiresAt)) : '');
    const right = document.createElement('span');
    if (chat.unread > 0) {
      const badge = document.createElement('span');
      badge.className = 'badge';
      badge.textContent = chat.unread + ' ' + t().unread;
      right.appendChild(badge);
    }
    btn.append(left, right);
    btn.onclick = async () => {
      try {
        homeOverride = false;
        render(await api('/api/conversations/' + chat.id + '/open', { body: {} }));
      } catch (e) { showError('joinError', e.message); }
    };
    list.appendChild(btn);
  });

  // Old friends: current partners + saved chats. Unsaved history is
  // removed when a chat ends, so ended unsaved chats never list here.
  const friends = state.friends || [];
  $('friendsCard').hidden = friends.length === 0;
  const friendList = $('friendsList');
  friendList.textContent = '';
  friends.forEach((friend) => {
    const canOpen = friend.saved || friend.canOpen;
    const item = document.createElement(canOpen ? 'button' : 'div');
    item.className = 'saved-item friend-item';
    if (canOpen) item.type = 'button';
    const main = document.createElement('span');
    main.className = 'friend-main';
    const title = document.createElement('span');
    const friendCountry = countryLabel(friend.partnerCountryCode, friend.partnerCountryName);
    title.textContent = genderIcon(friend.partnerGender) + ' ' +
      genderLabel(friend.partnerGender) +
      (friendCountry ? ' · ' + friendCountry : '') +
      (friend.partnerOnline ? ' 🟢' : '');
    const meta = document.createElement('span');
    meta.className = 'friend-meta';
    meta.textContent = t().friendMessages(friend.messageCount) + ' · ' +
      t().lastTalked + ' ' + new Date(friend.lastActivity).toLocaleString([],
        { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) +
      (friend.saved && friend.expiresAt
        ? ' · ⏳ ' + t().expiresOn(expiryDateLabel(friend.expiresAt)) : '');
    main.append(title, meta);
    const right = document.createElement('span');
    if (friend.unread > 0) {
      const badge = document.createElement('span');
      badge.className = 'badge';
      badge.textContent = friend.unread + ' ' + t().unread;
      right.appendChild(badge);
    }
    const pill = document.createElement('span');
    pill.className = 'friend-status' + (friend.saved ? ' is-saved' : '');
    pill.textContent = friend.status === 'active' && state.conversation &&
        friend.id === state.conversation.id
      ? t().friendActive
      : friend.saved ? t().friendSaved : t().friendEnded;
    right.appendChild(pill);
    item.append(main, right);
    if (canOpen) {
      item.onclick = async () => {
        try {
          homeOverride = false;
          render(await api('/api/conversations/' + friend.id + '/open', { body: {} }));
        } catch (e) { showError('joinError', e.message); }
      };
    }
    friendList.appendChild(item);
  });

  if (showChat && state.conversation) renderChat(state.conversation);
}

// Reels/short-video links render as a tappable card (no embedded players or
// trackers). Other links stay as plain text, as before.
function reelPlatform(url) {
  let u;
  try { u = new URL(url.startsWith('www.') ? 'https://' + url : url); } catch (e) { return null; }
  const host = u.hostname.replace(/^(www\.|m\.)/, '');
  const path = u.pathname;
  if ((host === 'facebook.com' && /^\/(reel|share\/r)\//.test(path)) || host === 'fb.watch') return 'Facebook';
  if (host === 'instagram.com' && /^\/(reel|reels)\//.test(path)) return 'Instagram';
  if (host === 'youtube.com' && /^\/shorts\//.test(path)) return 'YouTube';
  if ((host === 'tiktok.com' && (/^\/@[^/]+\/video\//.test(path) || /^\/t\//.test(path))) ||
      host === 'vm.tiktok.com' || host === 'vt.tiktok.com') return 'TikTok';
  return null;
}

function appendMessageText(div, text) {
  const urlRe = /(?:https?:\/\/|www\.)[^\s<>"']+/gi;
  let last = 0;
  let match;
  while ((match = urlRe.exec(text)) !== null) {
    const raw = match[0];
    const clean = raw.replace(/[),.!?;:'"”’]+$/, '');
    const platform = reelPlatform(clean);
    if (!platform) continue; // ordinary link: stays part of the plain text
    if (match.index > last) div.appendChild(document.createTextNode(text.slice(last, match.index)));
    const card = document.createElement('a');
    card.className = 'reel-card';
    card.href = clean.startsWith('www.') ? 'https://' + clean : clean;
    card.target = '_blank';
    card.rel = 'noopener noreferrer';
    const title = document.createElement('span');
    title.className = 'reel-card-title';
    title.textContent = '▶ ' + t().watchReel;
    const domain = document.createElement('span');
    domain.className = 'reel-card-domain';
    domain.textContent = platform;
    card.append(title, domain);
    div.appendChild(card);
    last = match.index + clean.length;
  }
  if (last < text.length) div.appendChild(document.createTextNode(text.slice(last)));
}

// Tell the server I am looking at this chat so my partner's messages
// show ✓✓ seen. Once per newest incoming message, only while visible.
let lastReadMark = '';
function markChatRead(conv) {
  if (document.hidden || homeOverride) return;
  const theirs = [...conv.messages].reverse().find((m) => !m.mine);
  if (!theirs) return;
  const mark = conv.id + ':' + theirs.id;
  if (mark === lastReadMark) return;
  lastReadMark = mark;
  api('/api/conversations/' + conv.id + '/read', { body: {} }).catch(() => {
    lastReadMark = ''; // retry on next render
  });
}


// ------------------------------------------------------- quote-reply ---
// Tap, long-press, swipe right, or the ↩ button on a specific message
// to reply to it (Messenger style). The composer shows the quoted
// message with a cancel ✕; the sent bubble shows the quote above the
// reply text, and tapping the quote scrolls to + highlights the
// original. Works in private chat and in the lobby.
function quoteSnippet(text) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  return clean.length > 120 ? clean.slice(0, 120) + '…' : clean;
}
function makeQuoteBlock(replyTo, container) {
  const quote = document.createElement('button');
  quote.type = 'button';
  quote.className = 'quote-block';
  quote.dataset.quoteId = replyTo.id;
  const who = document.createElement('span');
  who.className = 'quote-who';
  who.textContent = '↩ ' + (replyTo.mine ? t().quotedYou : t().quotedPartner);
  const snippet = document.createElement('span');
  snippet.className = 'quote-text';
  snippet.textContent = quoteSnippet(replyTo.text);
  quote.append(who, snippet);
  quote.onclick = (e) => {
    e.stopPropagation();
    const original = container.querySelector(
      '[data-msg-id="' + CSS.escape(replyTo.id) + '"]');
    if (!original) return; // older than loaded history: quote still shows
    original.scrollIntoView({ behavior: 'smooth', block: 'center' });
    original.classList.remove('msg-highlight');
    void original.offsetWidth; // restart the highlight animation
    original.classList.add('msg-highlight');
    setTimeout(() => original.classList.remove('msg-highlight'), 1800);
  };
  return quote;
}
function makeReplyButton(onReply) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'reply-btn';
  btn.textContent = '↩';
  btn.title = t().reply;
  btn.setAttribute('aria-label', t().reply);
  btn.onclick = (e) => { e.stopPropagation(); onReply(); };
  return btn;
}
// Tap / long-press / swipe-right on a bubble sets it as the reply
// target. Links (reel cards), the quote block and the ↩ button keep
// their own behaviour.
function attachReplyGestures(el, onReply) {
  let pressTimer = null;
  let startX = null;
  let swiped = false;
  const cancelPress = () => { if (pressTimer) clearTimeout(pressTimer); pressTimer = null; };
  el.addEventListener('pointerdown', (e) => {
    startX = e.clientX; swiped = false;
    cancelPress();
    pressTimer = setTimeout(() => { pressTimer = null; onReply(); }, 450);
  });
  el.addEventListener('pointermove', (e) => {
    if (startX !== null && e.clientX - startX > 55 && !swiped) {
      swiped = true; cancelPress(); onReply();
    }
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) =>
    el.addEventListener(ev, cancelPress));
  el.addEventListener('click', (e) => {
    if (swiped) return;
    if (e.target.closest('a, button')) return;
    // Don't hijack a text selection the user just made.
    const sel = window.getSelection && window.getSelection();
    if (sel && String(sel).trim()) return;
    onReply();
  });
}
function renderReplyPreview() {
  const preview = $('replyPreview');
  if (!preview) return; // stale shell without the preview markup
  if (!replyingTo) { preview.hidden = true; return; }
  $('replyLabel').textContent = '↩ ' +
    (replyingTo.mine ? t().replyingToYou : t().replyingToPartner);
  $('replyText').textContent = quoteSnippet(replyingTo.text);
  $('replyCancel').title = t().cancelReply;
  $('replyCancel').setAttribute('aria-label', t().cancelReply);
  preview.hidden = false;
}
function setReplyingTo(m, convIdForReply) {
  if (!m || m.pending) return;
  replyingTo = { id: m.id, text: m.text, mine: !!m.mine, convId: convIdForReply };
  renderReplyPreview();
  $('messageInput').focus({ preventScroll: true });
}
function clearReplyingTo() {
  replyingTo = null;
  renderReplyPreview();
}
function renderLobbyReplyPreview() {
  const preview = $('lobbyReplyPreview');
  if (!preview) return; // stale shell without the preview markup
  if (!lobbyReplyingTo) { preview.hidden = true; return; }
  $('lobbyReplyLabel').textContent = '↩ ' + t().replyingToLobby;
  $('lobbyReplyText').textContent = quoteSnippet(lobbyReplyingTo.text);
  $('lobbyReplyCancel').title = t().cancelReply;
  $('lobbyReplyCancel').setAttribute('aria-label', t().cancelReply);
  preview.hidden = false;
}
function setLobbyReplyingTo(m) {
  if (!m) return;
  lobbyReplyingTo = { id: m.id, text: m.text, mine: !!m.mine };
  renderLobbyReplyPreview();
  $('lobbyInput').focus({ preventScroll: true });
}
function clearLobbyReplyingTo() {
  lobbyReplyingTo = null;
  renderLobbyReplyPreview();
}

function renderLobby(state) {
  const show = !!token && state.status !== 'chatting' && Array.isArray(state.lobby);
  $('lobbyCard').hidden = !show;
  if (!show) return;
  const box = $('lobbyMessages');
  const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
  box.textContent = '';
  (state.lobby || []).forEach((m) => {
    const row = document.createElement('div');
    row.className = 'lobby-msg' + (m.mine ? ' mine' : '');
    const meta = document.createElement('div');
    meta.className = 'lobby-meta';
    const country = countryLabel(m.countryCode, m.countryName);
    meta.textContent = (m.mine ? t().lobbyYou : genderIcon(m.gender) + ' ' + genderLabel(m.gender)) +
      (country ? ' · ' + country : '');
    const bubble = document.createElement('div');
    bubble.className = 'lobby-bubble';
    bubble.dataset.msgId = m.id;
    if (m.replyTo) bubble.appendChild(makeQuoteBlock(m.replyTo, box));
    appendMessageText(bubble, m.text);
    bubble.appendChild(makeReplyButton(() => setLobbyReplyingTo(m)));
    attachReplyGestures(bubble, () => setLobbyReplyingTo(m));
    row.append(meta, bubble);
    box.appendChild(row);
  });
  $('lobbyEmpty').hidden = (state.lobby || []).length > 0;
  if (nearBottom) box.scrollTop = box.scrollHeight;
}

function renderChat(conv) {
  if (replyingTo && replyingTo.convId !== conv.id) clearReplyingTo();
  else renderReplyPreview(); // keep label language current
  const partnerCountry = partnerCountryLabel(conv.partner);
  $('partnerTitle').textContent = genderIcon(conv.partner.gender) + ' ' +
    t().partnerIs(genderLabel(conv.partner.gender)) +
    (partnerCountry ? ' · ' + t().fromCountry(partnerCountry) : '');
  $('partnerSub').textContent = t().chosenGender + ' · ' +
    (conv.partner.online ? '🟢 ' + t().partnerOnline : '⚪ ' + t().partnerOffline) +
    (conv.saved ? ' · 💾 ' + t().lastSeenSaved : '');
  $('saveBtn').hidden = conv.saved;
  $('regenCodeBtn').hidden = !conv.saved;
  $('deleteChatBtn').hidden = !conv.saved;

  const banner = $('saveBanner');
  if (conv.saved) { banner.textContent = t().chatSaved(expiryDateLabel(conv.expiresAt)); banner.hidden = false; }
  else if (conv.iRequestedSave) { banner.textContent = t().saveWaitingPartner; banner.hidden = false; }
  else if (conv.partnerRequestedSave) { banner.textContent = t().partnerWantsSave; banner.hidden = false; }
  else banner.hidden = true;

  const codeBanner = $('codeBanner');
  if (conv.myResumeCode) {
    $('myCode').textContent = conv.myResumeCode;
    codeBanner.hidden = false;
  } else codeBanner.hidden = true;

  const box = $('messages');
  const count = conv.messages.length;
  // Append-only rendering: a typing toggle or one new message must not
  // rebuild the whole message list (that was visible jank on phones).
  const canAppend = renderedConvId === conv.id && renderedLang === lang &&
    count >= renderedCount &&
    (renderedCount === 0 ||
      (conv.messages[renderedCount - 1] &&
        conv.messages[renderedCount - 1].id === renderedLastId));
  if (!canAppend) {
    box.textContent = '';
    renderedCount = 0;
    renderedLastId = null;
    endedShownFor = null;
    if (count === 0) {
      const sys = document.createElement('div');
      sys.className = 'system-msg';
      sys.id = 'sayHiMsg';
      sys.textContent = t().sayHi;
      box.appendChild(sys);
    }
  }
  if (count > 0) {
    const hi = $('sayHiMsg');
    if (hi) hi.remove();
  }
  for (let i = renderedCount; i < count; i++) {
    const m = conv.messages[i];
    const div = document.createElement('div');
    div.className = 'msg ' + (m.mine ? 'mine' : 'theirs') + (m.pending ? ' pending' : '');
    div.dataset.msgId = m.id;
    if (m.replyTo) div.appendChild(makeQuoteBlock(m.replyTo, box));
    appendMessageText(div, m.text);
    if (!m.pending) {
      div.appendChild(makeReplyButton(() => setReplyingTo(m, conv.id)));
      attachReplyGestures(div, () => setReplyingTo(m, conv.id));
    }
    const time = document.createElement('span');
    time.className = 'time';
    time.textContent = m.pending ? '🕐'
      : new Date(m.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    div.appendChild(time);
    box.appendChild(div);
  }
  // Seen receipt: stylish pill badge under my last message — grey
  // single-check SVG + "পাঠানো হয়েছে / Sent", flipping to a blue
  // gradient double-check + "দেখেছেন / Seen" when the partner reads
  // it. partnerReadAt is in the render signature and pushed via SSE,
  // so this flips instantly without rebuilding the message list. The
  // row is removed/re-appended each render so it always sits at the
  // end; the pop animation only plays on the sent -> seen flip (or a
  // brand-new receipt), not on every re-render.
  const oldSeenRow = box.querySelector('#seenRow');
  if (oldSeenRow) oldSeenRow.remove();
  const lastMsg = conv.messages[conv.messages.length - 1];
  if (lastMsg && lastMsg.mine && !lastMsg.pending) {
    const isSeen = !!lastMsg.seen ||
      (conv.partnerReadAt && conv.partnerReadAt >= lastMsg.ts);
    const label = isSeen ? t().seenLabel : t().sentLabel;
    const seenRow = document.createElement('div');
    seenRow.id = 'seenRow';
    seenRow.className = 'seen-row' + (isSeen ? ' is-seen' : '');
    seenRow.setAttribute('role', 'status');
    seenRow.setAttribute('aria-label', (isSeen ? '✓✓ ' : '✓ ') + label);
    const justFlipped = seenReceiptState.id === lastMsg.id &&
      !seenReceiptState.seen && isSeen;
    const isNewReceipt = seenReceiptState.id !== lastMsg.id;
    if (justFlipped) seenRow.classList.add('just-seen');
    else if (isNewReceipt) seenRow.classList.add('seen-enter');
    seenReceiptState = { id: lastMsg.id, seen: isSeen };
    seenRow.innerHTML = isSeen
      ? '<svg class="seen-icon" viewBox="0 0 22 14" fill="none" aria-hidden="true">' +
        '<defs><linearGradient id="seenCheckGrad" x1="0" y1="0" x2="22" y2="14" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0" stop-color="#38bdf8"/><stop offset="1" stop-color="#2563eb"/>' +
        '</linearGradient></defs>' +
        '<path class="check-path check-first" d="M1.5 7.5 5 11 12 2.5" stroke="url(#seenCheckGrad)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path class="check-path check-second" d="M8.5 7.5 12 11 19 2.5" stroke="url(#seenCheckGrad)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>'
      : '<svg class="seen-icon" viewBox="0 0 22 14" fill="none" aria-hidden="true">' +
        '<path class="check-path" d="M5 7.5 8.5 11 15.5 2.5" stroke="#94a3b8" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>';
    const seenText = document.createElement('span');
    seenText.className = 'seen-text';
    seenText.textContent = label;
    seenRow.appendChild(seenText);
    box.appendChild(seenRow);
  } else {
    seenReceiptState = { id: null, seen: false };
  }
  markChatRead(conv);
  renderedConvId = conv.id;
  renderedLang = lang;
  renderedCount = count;
  renderedLastId = count ? conv.messages[count - 1].id : null;
  if (conv.status === 'ended' && endedShownFor !== conv.id) {
    endedShownFor = conv.id;
    const sys = document.createElement('div');
    sys.className = 'system-msg';
    sys.textContent = conv.partnerLeft ? t().partnerLeft : t().youLeft;
    box.appendChild(sys);
  }
  $('typingRow').hidden = !conv.partner.typing;
  $('typingRow').textContent = conv.partner.typing ? t().typing : '';
  if (count !== lastMessageCount) {
    lastMessageCount = count;
    box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' });
  }
}

let pollInFlight = false;
let pollFailures = 0;

function pollDelay() {
  if (!token) return 10000; // nothing to fetch until joined; just re-check
  if (sseConnected) return 30000; // SSE is instant; poll is only a safety net
  const status = currentState ? currentState.status : 'idle';
  // On the home screen mid-chat, poll a little slower: the banner and
  // lists don't need chat-speed updates.
  let delay = status === 'chatting' ? (homeOverride ? 3000 : 1500) : 4000;
  if (pollFailures > 0) delay = Math.min(delay * 2 ** pollFailures, 20000);
  return delay;
}

function schedulePoll() {
  if (pollTimer) clearTimeout(pollTimer);
  const status = currentState ? currentState.status : 'idle';
  if (document.hidden && !sseConnected &&
      !(token && status === 'chatting')) {
    return; // paused; visibilitychange resumes
  }
  // While hidden but chatting without SSE, poll slower (5s) —
  // just enough for the new-message title flash to fire. With SSE
  // live, events arrive instantly even hidden; poll is a 30s safety net.
  const delay = document.hidden && !sseConnected
    ? Math.max(pollDelay(), 5000) : pollDelay();
  pollTimer = setTimeout(poll, delay);
}

async function poll() {
  if (pollInFlight) return;
  if (!token) { schedulePoll(); return; } // counts are not public: no stats polling
  pollInFlight = true;
  try {
    const cursor = msgCursor();
    const params = new URLSearchParams();
    if (cursor.convId) {
      params.set('conv', cursor.convId);
      params.set('since', cursor.sinceMsgId);
    }
    if (homeOverride) params.set('home', '1'); // saved chats + old friends
    const qs = params.toString() ? '?' + params.toString() : '';
    render(await api('/api/state' + qs));
    pollFailures = 0;
  } catch (e) {
    pollFailures += 1;
    if (/Session expired/.test(e.message)) {
      token = null; localStorage.removeItem('hc_token');
      disconnectEvents();
      lastRenderSignature = null;
      render({ status: 'idle', savedChats: [], friends: [] });
    }
  } finally {
    pollInFlight = false;
    schedulePoll();
  }
}

// ------------------------------------------------------ real-time (SSE) --
// Instant delivery: the server pushes state the moment a direct chat, message
// or typing happens. EventSource cannot send an Authorization header, so
// we fetch a short-lived single-use ticket first (the long-lived token
// never goes in a URL). Any SSE failure falls back to adaptive polling
// and reconnects with backoff.
function disconnectEvents(invalidate = true) {
  if (invalidate) sseGeneration += 1;
  if (sseReconnectTimer) { clearTimeout(sseReconnectTimer); sseReconnectTimer = null; }
  if (eventSource) { eventSource.close(); eventSource = null; }
  sseConnected = false;
}
function scheduleSseReconnect() {
  if (!token || sseReconnectTimer) return;
  const delay = Math.min(1000 * 2 ** sseFailures, 30000);
  sseFailures += 1;
  sseReconnectTimer = setTimeout(() => {
    sseReconnectTimer = null;
    connectEvents();
  }, delay);
}
async function connectEvents() {
  if (!token || typeof EventSource === 'undefined') return;
  const generation = ++sseGeneration;
  disconnectEvents(false);
  let ticket;
  try {
    ticket = (await api('/api/events/ticket', { body: {} })).ticket;
  } catch (e) {
    if (/Session expired/.test(e.message)) {
      token = null; localStorage.removeItem('hc_token');
      lastRenderSignature = null;
      render({ status: 'idle', savedChats: [], friends: [] });
      return;
    }
    scheduleSseReconnect();
    schedulePoll(); // polling fallback while SSE is down
    return;
  }
  if (!token || generation !== sseGeneration) return; // superseded
  const params = new URLSearchParams({ ticket });
  const cursor = msgCursor();
  if (cursor.convId) {
    params.set('conv', cursor.convId);
    if (cursor.sinceMsgId) params.set('since', cursor.sinceMsgId);
  }
  if (homeOverride) params.set('home', '1');
  const source = new EventSource('/api/events?' + params.toString());
  eventSource = source;
  source.onopen = () => {
    sseConnected = true;
    sseFailures = 0;
    schedulePoll(); // relax polling to the 30s safety net
  };
  source.addEventListener('state', (event) => {
    try { render(JSON.parse(event.data)); } catch (e) { /* ignore bad frame */ }
  });
  source.onerror = () => {
    if (eventSource === source) eventSource = null;
    sseConnected = false;
    source.close();
    poll(); // catch up immediately via the polling fallback
    scheduleSseReconnect();
  };
}

function startPolling() {
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      stopTitleFlash();
      if (token && !sseConnected) connectEvents();
      poll();
    }
  });
  schedulePoll();
}

// ------------------------------------------------------------- events ------
document.querySelectorAll('#genderRow .choice').forEach((btn) => {
  if (btn.dataset.gender === selectedGender) btn.classList.add('selected');
  btn.onclick = () => {
    selectedGender = btn.dataset.gender;
    localStorage.setItem('hc_gender', selectedGender);
    document.querySelectorAll('#genderRow .choice').forEach((b) => b.classList.toggle('selected', b === btn));
  };
});
$('captchaRefresh').onclick = loadChallenge;
$('langToggle').onclick = () => {
  lang = lang === 'en' ? 'bn' : 'en';
  localStorage.setItem('hc_lang', lang);
  applyLang();
};

function validateJoin() {
  if (!selectedGender) throw new Error(t().pickGender);
  if (!$('adultCheck').checked) throw new Error(t().needAdult);
  if (!turnstileSiteKey && !$('captchaAnswer').value.trim()) throw new Error(t().needHuman);
}

$('startBtn').onclick = async () => {
  showError('joinError', '');
  try {
    validateJoin();
    $('startBtn').disabled = true;
    const joined = await api('/api/join', {
      body: { gender: selectedGender, adult: true, ...humanBody() },
    });
    if (joined.token) { token = joined.token; localStorage.setItem('hc_token', token); }
    homeOverride = false;
    render(joined.state);
    connectEvents();
    loadChallenge();
  } catch (e) {
    await handleJoinError('joinError', e);
  } finally { $('startBtn').disabled = false; }
};

$('resumeBtn').onclick = async () => {
  showError('resumeError', '');
  try {
    if (!$('adultCheck').checked) throw new Error(t().needAdult);
    if (!turnstileSiteKey && !$('captchaAnswer').value.trim()) throw new Error(t().needHuman);
    const resumed = await api('/api/resume', {
      body: { code: $('resumeCode').value, adult: true, ...humanBody() },
    });
    token = resumed.token;
    localStorage.setItem('hc_token', token);
    homeOverride = false;
    render(resumed.state);
    connectEvents();
    loadChallenge();
  } catch (e) {
    await handleJoinError('resumeError', e);
  }
};

// Guarded: a stale cached shell may not have the reply preview yet.
const replyCancelEl = $('replyCancel');
if (replyCancelEl) replyCancelEl.onclick = () => clearReplyingTo();
const lobbyReplyCancelEl = $('lobbyReplyCancel');
if (lobbyReplyCancelEl) lobbyReplyCancelEl.onclick = () => clearLobbyReplyingTo();
$('lobbyForm').onsubmit = async (e) => {
  e.preventDefault();
  const input = $('lobbyInput');
  const text = input.value.trim();
  if (!text) return;
  showError('lobbyError', '');
  $('lobbySendBtn').disabled = true;
  const lobbyReply = lobbyReplyingTo;
  try {
    render(await api('/api/lobby/messages', {
      body: { text, ...(lobbyReply ? { replyToId: lobbyReply.id } : {}) },
    }));
    clearLobbyReplyingTo();
    input.value = '';
    const box = $('lobbyMessages');
    box.scrollTop = box.scrollHeight;
  } catch (err) {
    showError('lobbyError', err.message);
  } finally { $('lobbySendBtn').disabled = false; input.focus(); }
};

function convId() { return currentState && currentState.conversation && currentState.conversation.id; }
async function convAction(action, body = {}) {
  const id = convId();
  if (!id) return;
  try {
    showError('chatError', '');
    render(await api('/api/conversations/' + id + '/' + action,
      { body: { ...msgCursor(), ...body } }));
    return true;
  } catch (e) { showError('chatError', e.message); return false; }
}

// Home mid-chat: switch to the home view WITHOUT leaving the chat, then
// fetch the home lists (saved chats + old friends) for it.
$('homeBtn').onclick = async () => {
  closeChatMenu();
  homeOverride = true;
  if (currentState) render(currentState);
  connectEvents(); // home lists (saved/friends) pushed while on home
  window.scrollTo(0, 0);
  try {
    const cursor = msgCursor();
    const params = new URLSearchParams({ home: '1' });
    if (cursor.convId) {
      params.set('conv', cursor.convId);
      params.set('since', cursor.sinceMsgId);
    }
    render(await api('/api/state?' + params.toString()));
  } catch (e) { /* next poll retries with home=1 */ }
};
$('backToChatBtn').onclick = () => {
  homeOverride = false;
  if (currentState) render(currentState);
  connectEvents();
  $('messageInput').focus({ preventScroll: true });
};
$('saveBtn').onclick = () => convAction('save');
$('ackCodeBtn').onclick = () => convAction('save/ack');
$('copyCodeBtn').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('myCode').textContent);
    $('copyCodeBtn').textContent = t().copied;
    setTimeout(() => { $('copyCodeBtn').textContent = t().copy; }, 1500);
  } catch (e) { /* user can copy manually */ }
};
// Chat options menu: dropdown anchored under the ⋮ button (top-right of
// the chat header). Closes on outside click, Escape, or choosing an item.
function closeChatMenu() {
  const menu = $('chatMenu');
  if (menu && !menu.hidden) menu.hidden = true;
  const btn = $('menuBtn');
  if (btn) btn.setAttribute('aria-expanded', 'false');
}
function toggleChatMenu() {
  const menu = $('chatMenu');
  const opening = menu.hidden;
  menu.hidden = !opening;
  $('menuBtn').setAttribute('aria-expanded', opening ? 'true' : 'false');
  if (opening) {
    const first = menu.querySelector('button:not([hidden])');
    if (first) first.focus({ preventScroll: true });
  }
}
$('menuBtn').onclick = (e) => { e.stopPropagation(); toggleChatMenu(); };
document.addEventListener('click', (e) => {
  if (!$('chatMenu').contains(e.target) && !$('menuBtn').contains(e.target)) closeChatMenu();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('chatMenu').hidden) {
    closeChatMenu();
    $('menuBtn').focus({ preventScroll: true });
  }
});
$('leaveBtn').onclick = () => { closeChatMenu(); convAction('leave', {}); };
$('blockBtn').onclick = () => {
  closeChatMenu();
  if (confirm(t().confirmBlock)) convAction('block');
};
$('regenCodeBtn').onclick = () => { closeChatMenu(); convAction('code/regenerate'); };
$('deleteChatBtn').onclick = () => {
  closeChatMenu();
  if (confirm(t().confirmDelete)) convAction('delete');
};

$('reportBtn').onclick = () => { closeChatMenu(); $('reportModal').hidden = false; };
$('reportCancel').onclick = () => { $('reportModal').hidden = true; };
document.querySelectorAll('#reportReasons .choice').forEach((btn) => {
  btn.onclick = () => {
    reportReason = btn.dataset.reason;
    document.querySelectorAll('#reportReasons .choice').forEach((b) => b.classList.toggle('selected', b === btn));
  };
});
$('reportSend').onclick = async () => {
  $('reportModal').hidden = true;
  await convAction('report', { reason: reportReason, block: $('reportBlock').checked });
  showError('chatError', '');
  alert(t().reportThanks);
};


let typingSentAt = 0;
// When the keyboard opens, re-measure the visible height (visualViewport
// resize also fires) and keep the latest messages in view above it.
$('messageInput').addEventListener('focus', () => {
  queueSyncAppHeight();
  setTimeout(() => {
    queueSyncAppHeight();
    const box = $('messages');
    if (box) box.scrollTop = box.scrollHeight;
  }, 300);
});
$('messageInput').addEventListener('input', () => {
  const id = convId();
  if (id && Date.now() - typingSentAt > 2000) {
    typingSentAt = Date.now();
    api('/api/conversations/' + id + '/typing', { body: {} }).catch(() => {});
  }
});

$('sendForm').onsubmit = async (e) => {
  e.preventDefault();
  const input = $('messageInput');
  const text = input.value.trim();
  const id = convId();
  if (!text || !id) return;
  // Optimistic send: the bubble appears instantly (🕐), then the
  // confirmed message replaces it when the server responds / pushes.
  const clientId = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  const replyTarget = replyingTo && replyingTo.convId === id ? replyingTo : null;
  const pending = {
    id: 'tmp-' + clientId, clientId, convId: id,
    mine: true, text, ts: Date.now(), pending: true,
    ...(replyTarget ? {
      replyTo: { id: replyTarget.id, text: replyTarget.text, mine: replyTarget.mine },
    } : {}),
  };
  pendingMessages.set(clientId, pending);
  if (currentState && currentState.conversation) {
    currentState.conversation.messages.push(pending);
    render(currentState);
  }
  input.value = '';
  clearReplyingTo();
  input.focus();
  const ok = await convAction('messages', {
    text, clientId,
    ...(replyTarget ? { replyToId: replyTarget.id } : {}),
  });
  if (!ok) {
    pendingMessages.delete(clientId);
    if (currentState && currentState.conversation) {
      currentState.conversation.messages =
        currentState.conversation.messages.filter((m) => m.id !== pending.id);
      lastRenderSignature = null;
      render(currentState);
    }
    if (!input.value) input.value = text; // let them retry without retyping
    if (replyTarget) { replyingTo = replyTarget; renderReplyPreview(); }
  }
};

// --------------------------------------------------------------- PWA -----
// Installable app shell: service worker caches static files only (never
// API/admin/chat data — see sw.js), so realtime is unaffected. The
// install button appears only when the browser offers installation.
let deferredInstallPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  $('installBtn').hidden = false;
});
window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  $('installBtn').hidden = true;
});
$('installBtn').onclick = async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice.catch(() => {});
  deferredInstallPrompt = null;
  $('installBtn').hidden = true;
};
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((reg) => reg.update()).catch(() => { /* optional */ });
  });
}

// --------------------------------------------------------------- init ------
(async function init() {
  applyLang();
  let bootstrapped = false;
  try {
    const boot = await api('/api/bootstrap');
    turnstileSiteKey = boot.turnstileSiteKey;
    if (boot.challenge) {
      challenge = boot.challenge;
      $('captchaQuestion').textContent = challenge.question;
      $('captchaAnswer').value = '';
    }
    if (boot.state) render(boot.state);
    bootstrapped = true;
  } catch (e) { /* fall through to the old multi-request path */ }
  if (turnstileSiteKey) {
    document.querySelector('.captcha-row').hidden = true;
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    script.onload = () => {
      window.turnstile.render('#turnstileBox', {
        sitekey: turnstileSiteKey,
        callback: (tok) => { turnstileToken = tok; },
      });
    };
    document.head.appendChild(script);
  } else if (!bootstrapped || !challenge) {
    loadChallenge();
  }
  if (!bootstrapped) await poll();
  if (token) connectEvents();
  startPolling();
})();
