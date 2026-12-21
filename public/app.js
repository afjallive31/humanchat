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
    featNoHistoryT: 'No history unless both save', featNoHistoryD: 'Chats are deleted when you leave them — unless you both agree to save: then the chat is kept on HumanChat for only 2 days, in your Saved friends list. Only a reported chat is kept longer, for safety review.',
    featSeenT: 'Instant + seen', featSeenD: 'Messages arrive instantly, with ✓✓ seen receipts.',
    howTitle: 'How it works',
    step1T: 'Choose & confirm', step1D: 'Pick your gender and prove you are human — every time you enter, for safety.',
    step2T: 'Start chatting', step2D: 'Press Start Chatting and you are connected automatically with someone online. Nobody online? Wait here — the next person joins you.',
    step3T: 'Chat freely', step3D: 'Enjoy the conversation — when you leave, the chat is deleted, unless you both agree to save it for 2 days as Saved friends.',
    sub: 'No login. No ads. Someone, somewhere, is one hello away — choose your gender, prove you are human, and say it.',
    yourGender: 'Your gender', female: 'Woman', male: 'Man', nonbinary: 'Non-binary', other: 'Other',
    genderHint: 'Shown to your chat partner as the gender you chose. Without login it cannot be verified — please be honest.',
    adult: 'I am 18 years or older and I will treat people with respect.',
    humanLabel: 'Prove you are human',
    humanVerifiedNote: '✓ Human check done for this visit.',
    start: 'Start Chatting', startHint: 'One tap — you connect with someone online and can message right away.', joining: 'Joining…', loadingPeople: 'Finding people online…',
    peopleTitle: 'Who will you say hello to?',
    peopleHint: 'Start Chatting connects you automatically with someone online. You can also tap anyone here to chat with them directly.',
    peopleEmpty: 'No one else is online right now. Stay here — as soon as someone comes, your chat starts automatically. Or talk in the lobby below.',
    autoWaiting: '⏳ Waiting for someone to come online — your chat will start automatically.',
    personOnline: 'Online', personBusy: 'Chatting now', tapToChat: 'Tap to chat',
    safetyHint: 'You can share Reels links, but phone numbers and photos are not allowed. Never share your address, passwords or money with a stranger. You can block and report anyone at any time.',
    privacyNote: 'Privacy: your country flag is shown to your chat partner. Chats are not end-to-end encrypted. Chats are deleted when you leave them — unless you both agree to save: then the chat is kept on HumanChat for only 2 days, in your Saved friends list, and either of you can unsave/delete it anytime. Only a reported chat is kept longer, for safety review. You must be 18 or older to use this site. Action may be taken against anyone found guilty.',
    fromCountry: (c) => 'from ' + c,
    home: 'Home', backToChat: 'Back to chat',
    navChat: 'Chat', navFriends: 'Friends', navSettings: 'Settings',
    yourFriends: 'Your friends',
    friendsCount: (n) => n + (n === 1 ? ' friend' : ' friends'),
    friendsViewHint: 'Strangers you both chose to keep for 2 days. Names you give them stay on this phone.',
    friendsNeedHuman: 'Prove you are human first — your saved friends will appear here.',
    friendOnline: 'Online', friendOffline: 'Offline', chatBtn: 'Chat',
    friendDefaultName: (n) => 'Friend ' + n,
    renameFriend: 'Rename friend',
    renamePrompt: 'Name for this friend (only on this phone):',
    settingsClose: 'Close settings',
    backToChatWith: (g) => '💬 You have an ongoing chat with a ' + g + '.',
    oldFriends: 'Your chats',
    savedFriends: (n) => '💾 Saved friends (' + n + ')',
    friendsHint: 'Saved for 2 days. Tap one to reopen.',
    savedFriendsEmpty: 'No saved friends yet. In a chat, open ⋮ → Save chat for 2 days — if you both agree, they will appear here.',
    tapToReopen: 'Tap to reopen',
    seeOnHome: 'See on home',
    friendActive: 'Chatting now',
    friendSaved: '💾 Saved',
    friendMessages: (n) => n + (n === 1 ? ' message' : ' messages'),
    lastTalked: 'Last talked',
    lobbyTitle: 'Lobby',
    lobbyHint: 'Talk here with everyone who is online. Your gender and country flag are shown. Phone numbers and photos are blocked. Lobby messages are automatically removed after 1 day.',
    lobbyEmpty: 'No lobby messages yet — say hello! 👋',
    lobbyPlaceholder: 'Message the lobby…', lobbyYou: 'You', cancel: 'Cancel',
    bannedNotice: 'You are temporarily banned after repeated reports. Please try again later.',
    report: 'Report', block: 'Block', leave: 'Leave chat', nextPerson: 'Next',
    send: 'Send', typeMessage: 'Type a message…',
    sentLabel: 'Sent', seenLabel: 'Seen',
    reply: 'Reply', cancelReply: 'Cancel reply',
    react: 'React', reactWith: (e) => 'React with ' + e,
    removeReaction: 'Remove my reaction',
    reactionsLabel: (list) => 'Reactions: ' + list,
    replyingToYou: 'Replying to you', replyingToStranger: 'Replying to Stranger',
    quotedYou: 'You', quotedStranger: 'Stranger',
    installApp: '📲 Install app',
    copySiteLink: 'Copy site link', linkCopied: 'Link copied',
    themeDark: 'Dark', themeLight: 'Light', themeToggle: 'Dark or light mode',
    soundOn: 'Sound on', soundOff: 'Sound off', soundToggle: 'Message sound on or off',
    saveChat: 'Save chat for 2 days',
    unsaveChat: 'Unsave chat',
    saveWaiting: 'Save requested — waiting for partner…',
    saveRequestText: '💾 Your partner wants to save this chat for 2 days. It is kept only if you both agree.',
    saveAccept: 'Accept', saveDecline: 'Decline',
    savePendingMine: '💾 Save requested — waiting for your partner to accept. If they decline or do not answer in 10 minutes, the chat is not saved.',
    saveDeclinedText: 'Your partner declined to save this chat. It will be deleted when you leave.',
    saveExpiredText: 'The save request expired — the chat was not saved.',
    savedBanner: (when) => '💾 Saved friends — kept until ' + when + ', then auto-deleted. Find it on your home page, in Saved friends.',
    savedUntil: (when) => 'Saved until ' + when,
    confirmUnsaveDelete: 'Unsave and delete this chat for both of you?',
    reportTitle: 'Report this person',
    reportHint: 'Your report and the last few messages will be stored for safety review.',
    rHarass: 'Harassment or abuse', rSexual: 'Sexual content', rSpam: 'Spam or scam', rMinor: 'Seems under 18',
    reportBlockLabel: 'Also block this person and end the chat', reportSend: 'Send report',
    footer: 'HumanChat · No login · No ads · 18+ only · Be kind',
    privacyLink: 'Privacy', termsLink: 'Terms',
    newQuestion: 'A new question is shown above — please answer it.',
    matchedTitle: '💬 New chat! Say hello',
    newMessageTitle: '💬 New message',
    partnerIs: (g) => 'Chatting with ' + g,
    chosenGender: 'Gender chosen by them (not verified)',
    partnerOnline: 'Online', partnerOffline: 'Away right now',
    typing: 'typing…',
    sayHi: 'You are now chatting with a stranger. Say hi!',
    safetyTipDismiss: 'Dismiss safety tip',
    lateNightTip: 'Late night tip: never share your phone number or home address, and never agree to meet a stranger alone.',
    partnerLeft: 'Your partner left this chat.',
    strangerLeft: 'Stranger left',
    strangerLeftChat: 'Stranger left the chat.',
    chatOverTitle: 'Chat over. Talk to someone new?',
    newChat: 'New chat',
    youLeft: 'You left this chat.',
    confirmBlock: 'Block this person? They will not be able to chat with you again.',
    watchReel: 'Watch reel',
    pickGender: 'Please choose your gender first.',
    needAdult: 'Please confirm you are 18 or older.',
    needHuman: 'Please answer the human check.',
    reportThanks: 'Thank you. Your report was sent.',
    unread: 'new',
    updateAvailable: 'A new version of HumanChat is ready.', updateNow: 'Refresh now',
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
    featNoHistoryT: 'দুজনে রাজি না হলে হিস্ট্রি নেই', featNoHistoryD: 'চ্যাট ছাড়লেই চ্যাট মুছে যায় — তবে দুজনে রাজি হয়ে সেভ করলে চ্যাটটা HumanChat-এ শুধু ২ দিনের জন্য থাকে, আপনার বন্ধু তালিকায়। শুধু রিপোর্ট করা চ্যাট নিরাপত্তা পর্যালোচনার জন্য এর বেশি রাখা হয়।',
    featSeenT: 'সাথে সাথে + দেখেছেন', featSeenD: 'ম্যাসেজ পৌঁছায় সাথে সাথে, ✓✓ দেখেছেন চিহ্নসহ।',
    howTitle: 'কীভাবে কাজ করে',
    step1T: 'বেছে নিন ও নিশ্চিত করুন', step1D: 'নিজের জেন্ডার বেছে নিন, মানুষ কিনা প্রমাণ করুন — নিরাপত্তার জন্য প্রতিবার ঢোকার সময়।',
    step2T: 'কথা শুরু করো', step2D: 'Start Chatting চাপলেই অনলাইনে থাকা কারো সঙ্গে অটোমেটিক যুক্ত হয়ে যাবে। কেউ অনলাইনে না থাকলে এখানে অপেক্ষা করো — পরের জনই তোমার সঙ্গে যুক্ত হবে।',
    step3T: 'নিশ্চিন্তে চ্যাট করুন', step3D: 'গল্প জমুক — চ্যাট ছাড়লেই চ্যাটটা মুছে যাবে, তবে দুজনে রাজি হলে ২ দিনের জন্য বন্ধু তালিকায় সেভ রাখতে পারবেন।',
    sub: 'লগিন নেই। বিজ্ঞাপন নেই। পৃথিবীর কোথাও একজন মানুষ তোমার একটা হ্যালোর দূরত্বে — জেন্ডার বেছে নাও, মানুষ কিনা প্রমাণ করো, আর হ্যালো বলো।',
    yourGender: 'আপনার জেন্ডার', female: 'নারী', male: 'পুরুষ', nonbinary: 'নন-বাইনারি', other: 'অন্যান্য',
    genderHint: 'আপনি যেটা বেছে নেবেন সেটাই সঙ্গীকে দেখানো হবে। লগিন ছাড়া যাচাই করা যায় না — অনুগ্রহ করে সত্যিটা বেছে নিন।',
    adult: 'আমার বয়স ১৮ বছর বা তার বেশি এবং আমি সবার সঙ্গে ভদ্র আচরণ করবো।',
    humanLabel: 'প্রমাণ করুন আপনি মানুষ',
    humanVerifiedNote: '✓ এইবারের মানুষ-যাচাই হয়ে গেছে।',
    start: 'কথা শুরু করো', startHint: 'এক চাপেই অনলাইনে থাকা কারো সঙ্গে যুক্ত হয়ে সরাসরি ম্যাসেজ করতে পারবে।', joining: 'যোগ দিচ্ছি…', loadingPeople: 'অনলাইনে কারা আছে খুঁজছি…',
    peopleTitle: 'কাকে হ্যালো বলবে?',
    peopleHint: 'Start Chatting চাপলেই অনলাইনে থাকা কারো সঙ্গে অটোমেটিক যুক্ত হয়ে যাবে। চাইলে এখান থেকে যেকোনো একজনকে চাপ দিয়ে সরাসরিও কথা বলতে পারো।',
    peopleEmpty: 'এখন আর কেউ অনলাইনে নেই। এখানেই থাকুন — কেউ এলেই আপনার চ্যাট অটোমেটিক শুরু হয়ে যাবে। অথবা নিচের লবিতে কথা বলুন।',
    autoWaiting: '⏳ কেউ অনলাইনে আসার অপেক্ষা — এলেই আপনার চ্যাট অটোমেটিক শুরু হয়ে যাবে।',
    personOnline: 'অনলাইনে আছেন', personBusy: 'এখন চ্যাটে আছেন', tapToChat: 'চ্যাট করতে চাপ দিন',
    safetyHint: 'রিলসের লিংক শেয়ার করতে পারবেন, কিন্তু ফোন নম্বর ও ছবি দেওয়া যাবে না। অপরিচিত কাউকে ঠিকানা, পাসওয়ার্ড বা টাকা দেবেন না। যেকোনো সময় ব্লক ও রিপোর্ট করতে পারবেন।',
    privacyNote: 'গোপনীয়তা: আপনার দেশের পতাকা চ্যাট সঙ্গীকে দেখানো হয়। চ্যাট এন্ড-টু-এন্ড এনক্রিপ্টেড নয়। চ্যাট ছাড়লেই চ্যাট মুছে যায় — তবে দুজনে রাজি হয়ে সেভ করলে চ্যাটটা HumanChat-এ শুধু ২ দিনের জন্য থাকে, আপনার বন্ধু তালিকায়, আর যেকোনো একজন যেকোনো সময় আনসেভ/মুছে দিতে পারবেন। শুধু রিপোর্ট করা চ্যাট নিরাপত্তা পর্যালোচনার জন্য এর বেশি রাখা হয়। এই সাইট ব্যবহার করতে আপনার বয়স ১৮ বছর বা তার বেশি হতে হবে। দোষী হলে ব্যবস্থা নেওয়া হবে।',
    fromCountry: (c) => c + ' থেকে',
    home: 'হোম', backToChat: 'চ্যাটে ফিরুন',
    navChat: 'চ্যাট', navFriends: 'বন্ধু', navSettings: 'সেটিংস',
    yourFriends: 'তোমার বন্ধু',
    friendsCount: (n) => n + ' জন বন্ধু',
    friendsViewHint: 'যাদের দুজনে মিলে ২ দিনের জন্য রেখেছো। তুমি যে নাম দেবে, তা শুধু এই ফোনেই থাকবে।',
    friendsNeedHuman: 'আগে মানুষ কিনা প্রমাণ করো — তোমার সেভ করা বন্ধুরা এখানে আসবে।',
    friendOnline: 'অনলাইন', friendOffline: 'অফলাইন', chatBtn: 'চ্যাট',
    friendDefaultName: (n) => 'বন্ধু ' + n,
    renameFriend: 'বন্ধুর নাম বদলাও',
    renamePrompt: 'এই বন্ধুর নাম (শুধু এই ফোনে থাকবে):',
    settingsClose: 'সেটিংস বন্ধ করো',
    backToChatWith: (g) => '💬 একজন ' + g + '-এর সঙ্গে আপনার চ্যাট চলছে।',
    oldFriends: 'আপনার চ্যাট',
    savedFriends: (n) => '💾 বন্ধু তালিকা (' + n + ')',
    friendsHint: '২ দিনের জন্য সেভ করা। আবার খুলতে চাপ দিন।',
    savedFriendsEmpty: 'এখনো কোনো বন্ধু সেভ করা নেই। চ্যাটে ⋮ → ২ দিনের জন্য চ্যাট সেভ করুন চাপুন — দুজনে রাজি হলেই তিনি এখানে আসবেন।',
    tapToReopen: 'আবার খুলতে চাপ দিন',
    seeOnHome: 'হোমে দেখুন',
    friendActive: 'এখন চ্যাট চলছে',
    friendSaved: '💾 সেভ করা',
    friendMessages: (n) => n + 'টি ম্যাসেজ',
    lastTalked: 'শেষ কথা',
    cancel: 'বাতিল',
    lobbyTitle: 'লবি',
    lobbyHint: 'অনলাইনে থাকা সবার সঙ্গে এখানে কথা বলুন। আপনার জেন্ডার ও দেশের পতাকা দেখানো হবে। ফোন নম্বর ও ছবি ব্লক থাকে। লবির ম্যাসেজ ১ দিন পর অটোমেটিক মুছে যায়।',
    lobbyEmpty: 'লবিতে এখনো কোনো ম্যাসেজ নেই — হ্যালো বলুন! 👋',
    lobbyPlaceholder: 'লবিতে ম্যাসেজ লিখুন…', lobbyYou: 'আপনি',
    bannedNotice: 'অনেক রিপোর্ট পাওয়ায় আপনি সাময়িকভাবে ব্যান হয়েছেন। পরে আবার চেষ্টা করুন।',
    report: 'রিপোর্ট', block: 'ব্লক', leave: 'চ্যাট ছাড়ুন', nextPerson: 'পরের জন',
    send: 'পাঠান', typeMessage: 'ম্যাসেজ লিখুন…',
    sentLabel: 'পাঠানো হয়েছে', seenLabel: 'দেখেছেন',
    reply: 'রিপ্লাই', cancelReply: 'রিপ্লাই বাতিল',
    react: 'রিএকশন', reactWith: (e) => e + ' রিএকশন দিন',
    removeReaction: 'আমার রিএকশন সরান',
    reactionsLabel: (list) => 'রিএকশন: ' + list,
    replyingToYou: 'তোমার ম্যাসেজের রিপ্লাই', replyingToStranger: 'অপরিচিতের ম্যাসেজের রিপ্লাই',
    quotedYou: 'তুমি', quotedStranger: 'অপরিচিত',
    installApp: '📲 অ্যাপ ইনস্টল করুন',
    copySiteLink: 'সাইটের লিংক কপি করুন', linkCopied: 'লিংক কপি হয়েছে',
    themeDark: 'ডার্ক', themeLight: 'লাইট', themeToggle: 'ডার্ক বা লাইট মোড',
    soundOn: 'সাউন্ড চালু', soundOff: 'সাউন্ড বন্ধ', soundToggle: 'ম্যাসেজের সাউন্ড চালু বা বন্ধ',
    saveChat: '২ দিনের জন্য চ্যাট সেভ করুন',
    unsaveChat: 'চ্যাট আনসেভ করুন',
    saveWaiting: 'সেভের অনুরোধ পাঠানো হয়েছে — সঙ্গীর উত্তরের অপেক্ষা…',
    saveRequestText: '💾 আপনার সঙ্গী এই চ্যাটটা ২ দিনের জন্য সেভ করতে চান। দুজনে রাজি হলেই শুধু রাখা হবে।',
    saveAccept: 'রাজি', saveDecline: 'রাজি নই',
    savePendingMine: '💾 সেভের অনুরোধ পাঠানো হয়েছে — সঙ্গী রাজি হওয়ার অপেক্ষা। তিনি রাজি না হলে বা ১০ মিনিটে উত্তর না দিলে চ্যাট সেভ হবে না।',
    saveDeclinedText: 'আপনার সঙ্গী চ্যাট সেভ করতে রাজি হননি। চ্যাট ছাড়লেই এটি মুছে যাবে।',
    saveExpiredText: 'সেভের অনুরোধের সময় শেষ — চ্যাট সেভ হয়নি।',
    savedBanner: (when) => '💾 বন্ধু তালিকায় সেভ করা — ' + when + ' পর্যন্ত থাকবে, তারপর অটোমেটিক মুছে যাবে। হোম পেজে বন্ধু তালিকায় পাবেন।',
    savedUntil: (when) => when + ' পর্যন্ত সেভ করা',
    confirmUnsaveDelete: 'আনসেভ করে দুজনের জন্যই এই চ্যাট মুছে দেবেন?',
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
    sayHi: 'তুমি এখন একজন অপরিচিতের সঙ্গে চ্যাট করছো। হাই বলো!',
    safetyTipDismiss: 'নিরাপত্তা টিপ বন্ধ করো',
    lateNightTip: 'গভীর রাতের টিপ: ফোন নম্বর বা বাসার ঠিকানা কখনো দিও না, আর অপরিচিত কারো সঙ্গে একা দেখা করতে রাজি হয়ো না।',
    partnerLeft: 'আপনার সঙ্গী চ্যাট ছেড়ে গেছেন।',
    strangerLeft: 'অপরিচিত চলে গেছেন',
    strangerLeftChat: 'অপরিচিত চ্যাট ছেড়ে গেছেন।',
    chatOverTitle: 'চ্যাট শেষ। নতুন কারো সাথে কথা বলবে?',
    newChat: 'নতুন চ্যাট',
    youLeft: 'আপনি চ্যাট ছেড়েছেন।',
    confirmBlock: 'এই ব্যক্তিকে ব্লক করবেন? এরপর তিনি আপনার সঙ্গে চ্যাট করতে পারবেন না।',
    watchReel: 'রিলস দেখুন',
    pickGender: 'আগে আপনার জেন্ডার বেছে নিন।',
    needAdult: 'অনুগ্রহ করে নিশ্চিত করুন আপনার বয়স ১৮ বা তার বেশি।',
    needHuman: 'অনুগ্রহ করে মানুষ-যাচাইয়ের উত্তর দিন।',
    reportThanks: 'ধন্যবাদ। আপনার রিপোর্ট পাঠানো হয়েছে।',
    unread: 'নতুন',
    updateAvailable: 'HumanChat-এর নতুন সংস্করণ তৈরি।', updateNow: 'এখনই রিফ্রেশ করুন',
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
// Human check on EVERY entry: a stored identity token alone
// unlocks nothing on a fresh page load. humanVerified starts
// false every load; solving the check at join issues a per-visit
// entry token kept in memory only (never localStorage), so a
// reload or new tab must prove human again before Start Chatting,
// the people list or any chat. Within this page visit the entry
// session lasts until leave/reload — no repeat check.
let humanVerified = false;
let entryToken = null; // memory only, on purpose
let genderSyncedFromState = false;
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
let dismissedSafetyTips = new Set(); // per chat, memory only — never stored
let renderedEnded = false; // message list currently shows the ended card state
// Stranger left: the server has already deleted the unsaved chat, so
// this is only the copy already on this screen (memory only, never
// stored) kept long enough to show "Stranger left" + Home / New chat.
let endedChat = null;
let suppressEndedCardFor = null; // chat I ended myself (leave/next/block…)
let homeOverride = false; // viewing home while a chat is still active
// Bottom nav (screenshot): Chat / Friends / Settings. Chat is the
// home/chat view, Friends is the saved-friends view (viewing it
// never leaves an active chat), Settings opens a panel with the
// same options as the ⋮ menus. No online count anywhere in it.
let activeTab = 'chat'; // 'chat' | 'friends'
let settingsOpen = false;
let friendNames = {}; // convId -> name, this phone only (localStorage)
try { friendNames = JSON.parse(localStorage.getItem('hc_friend_names') || '{}') || {}; }
catch (e) { friendNames = {}; }
function saveFriendName(id, name) {
  if (name) friendNames[id] = name; else delete friendNames[id];
  try { localStorage.setItem('hc_friend_names', JSON.stringify(friendNames)); }
  catch (e) { /* private mode: name lasts this visit only */ }
}
function updateBottomNav(savedCount) {
  const nav = $('bottomNav');
  if (!nav) return; // stale cached shell
  const active = settingsOpen ? 'settings' : activeTab;
  [['navChatBtn', 'chat'], ['navFriendsBtn', 'friends'],
   ['navSettingsBtn', 'settings']].forEach(([id, tab]) => {
    const btn = $(id);
    if (!btn) return;
    btn.classList.toggle('is-active', active === tab);
    if (active === tab) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });
  const settingsBtn = $('navSettingsBtn');
  if (settingsBtn) settingsBtn.setAttribute('aria-expanded',
    settingsOpen ? 'true' : 'false');
  if (typeof savedCount === 'number') {
    const badge = $('navFriendsBadge');
    if (badge) {
      badge.textContent = String(savedCount);
      badge.hidden = savedCount === 0;
    }
  }
}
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
let bootstrapPromise = null; // in-flight /api/bootstrap (challenge + state)
let joining = false; // Start Chatting in flight: optimistic loading UI shown
let bootState = null; // state from this visit's join, for instant re-Start
let bootStateAt = 0;
let prefetchedTicket = null; // SSE ticket from bootstrap/join (skips a POST)
let autoCancelInFlight = false; // lobby typing cancels auto-wait once
// Own client version, from the versioned /app.js?v=<hash> script URL.
// The server sends its current version in every state; a mismatch
// means this tab/PWA is stuck on an old cached shell (old menu!).
const ownAppVersion = (() => {
  const el = document.querySelector('script[src*="/app.js"]');
  const m = el && el.getAttribute('src').match(/[?&]v=([a-f0-9]+)/);
  return m ? m[1] : null;
})();
let updateBannerShownFor = null;
let prefetchedTicketAt = 0;
function rememberTicket(ticket) {
  prefetchedTicket = ticket || null;
  prefetchedTicketAt = Date.now();
}

const $ = (id) => document.getElementById(id);
const t = () => I18N[lang];

// Dark / light mode: default follows the system, the toggle choice is
// remembered on this device. boot.js already applied it pre-paint.
// The toggle itself lives inside the ⋮ menus (home + chat).
let themePref = localStorage.getItem('hc_theme'); // 'dark'|'light'|null=system
function resolvedTheme() {
  if (themePref) return themePref;
  return window.matchMedia &&
    matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}
function applyTheme() {
  const theme = resolvedTheme();
  document.documentElement.dataset.theme = theme;
  document.documentElement.dataset.themePref = themePref || 'system';
  // Theme shortcut lives in both ⋮ menus (home + chat); keep in sync.
  [['themeToggle', 'themeToggleLabel'],
   ['chatThemeToggle', 'chatThemeToggleLabel'],
   ['settingsThemeBtn', 'settingsThemeLabel']].forEach(([btnId, labelId]) => {
    const btn = $(btnId);
    if (btn) {
      btn.setAttribute('aria-label', t().themeToggle);
      btn.title = t().themeToggle;
      btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      if (btn.firstChild) btn.firstChild.textContent =
        (theme === 'dark' ? '🌙 ' : '☀️ ');
    }
    const label = $(labelId);
    if (label) label.textContent = theme === 'dark' ? t().themeDark : t().themeLight;
  });
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#0f172a' : '#f1f5f9');
}

// Message sound on/off: remembered on this device, default on.
// The toggle lives inside both ⋮ menus (home + chat), like theme.
let soundOn = localStorage.getItem('hc_sound') !== 'off';
function applySound() {
  [['soundToggle', 'soundToggleLabel'],
   ['chatSoundToggle', 'chatSoundToggleLabel'],
   ['settingsSoundBtn', 'settingsSoundLabel']].forEach(([btnId, labelId]) => {
    const btn = $(btnId);
    if (btn) {
      btn.setAttribute('aria-label', t().soundToggle);
      btn.title = t().soundToggle;
      btn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
      if (btn.firstChild) btn.firstChild.textContent = soundOn ? '🔊 ' : '🔇 ';
    }
    const label = $(labelId);
    if (label) label.textContent = soundOn ? t().soundOn : t().soundOff;
  });
}
function toggleSound() {
  soundOn = !soundOn;
  localStorage.setItem('hc_sound', soundOn ? 'on' : 'off');
  applySound();
  if (soundOn) { unlockAudio(); beep(); } // hear that it is back on
}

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
  const langLabel = lang === 'en' ? 'বাংলা' : 'English';
  const langLabelEl = $('langToggleLabel');
  if (langLabelEl) langLabelEl.textContent = langLabel;
  const chatLangLabel = $('chatLangToggleLabel');
  if (chatLangLabel) chatLangLabel.textContent = langLabel;
  const settingsLangLabel = $('settingsLangLabel');
  if (settingsLangLabel) settingsLangLabel.textContent = langLabel;
  const settingsCloseBtn = $('settingsCloseBtn');
  if (settingsCloseBtn) {
    settingsCloseBtn.title = t().settingsClose;
    settingsCloseBtn.setAttribute('aria-label', t().settingsClose);
  }
  updateBottomNav();
  applyTheme();
  applySound();
  $('messageInput').placeholder = t().typeMessage;
  $('lobbyInput').placeholder = t().lobbyPlaceholder;
  $('sendBtn').setAttribute('aria-label', t().send);
  $('sendBtn').title = t().send;
  const installBtnEl = $('installBtn');
  if (installBtnEl) installBtnEl.textContent = t().installApp;
  const settingsInstallBtnEl = $('settingsInstallBtn');
  if (settingsInstallBtnEl) settingsInstallBtnEl.textContent = t().installApp;
  renderedConvId = null; // force message list rebuild in the new language
  if (currentState) render(currentState);
}

async function api(pathname, options = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  if (entryToken) headers['x-entry-token'] = entryToken;
  const res = await fetch(pathname, {
    method: options.method || (options.body ? 'POST' : 'GET'),
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok && data.code === 'human_check_required') handleEntryExpired();
  if (!res.ok) throw new Error(data.error ||
    'কিছু একটা ভুল হয়েছে। আবার চেষ্টা করুন। / Something went wrong. Please try again.');
  return data;
}

function setHumanVerified(verified) {
  const wasVerified = humanVerified;
  humanVerified = !!verified;
  const check = $('humanCheck');
  if (check) check.hidden = humanVerified;
  const note = $('humanVerifiedNote');
  if (note) note.hidden = !humanVerified;
  if (humanVerified && !wasVerified) {
    // 18+ was confirmed alongside this visit's human check.
    const adult = $('adultCheck');
    if (adult) adult.checked = true;
    challenge = null;
    turnstileToken = null;
  }
}

// Entry session gone (server pruned it / restart with no record):
// back to the human check, but keep the identity token so the
// same person (and any saved friends) return after re-proving.
function handleEntryExpired() {
  if (!humanVerified && !entryToken) return;
  entryToken = null;
  bootState = null;
  prefetchedTicket = null;
  endedChat = null;
  suppressEndedCardFor = null;
  setHumanVerified(false);
  disconnectEvents();
  lastRenderSignature = null;
  render({ status: 'idle', friends: [] });
  loadChallenge();
}

function expireSession() {
  endedChat = null;
  suppressEndedCardFor = null;
  entryToken = null;
  bootState = null;
  prefetchedTicket = null;
  token = null;
  localStorage.removeItem('hc_token');
  genderSyncedFromState = false;
  setHumanVerified(false); // a fresh identity must prove human
  disconnectEvents();
  lastRenderSignature = null;
  render({ status: 'idle', friends: [] });
  loadChallenge();
}

async function loadChallenge() {
  if (humanVerified || turnstileSiteKey) return;
  try {
    challenge = await api('/api/challenge', { body: {} });
    $('captchaQuestion').textContent = challenge.question;
    $('captchaAnswer').value = '';
  } catch (e) { /* next poll will retry */ }
}

function humanBody() {
  if (humanVerified) return {}; // already proved human this visit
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
// "🇧🇩 From Bangladesh" / "🇧🇩 Bangladesh থেকে" for the ended header.
// Deliberately no online count here (counts stay owner-only).
function partnerFromLabel(partner) {
  if (!partner) return '';
  const flag = flagEmoji(partner.countryCode);
  if (!flag) return '';
  const name = partner.countryName || String(partner.countryCode).toUpperCase();
  return flag + ' ' + (lang === 'bn' ? name + ' থেকে' : 'From ' + name);
}
// The ended card's 💾 Save button is the existing MUTUAL 2-day save,
// never a save-on-this-phone/download. It is only offered while that
// flow can still work: the conversation must still exist on the
// server as an active chat (partner still there to accept). Once the
// stranger has left, the unsaved chat is deleted server-side and
// mutual save is impossible, so the button stays hidden.
function endedSaveEligible() {
  const conv = currentState && currentState.conversation;
  return !!(endedChat && conv && conv.id === endedChat.id &&
    conv.status === 'active' &&
    ((conv.save || {}).status || 'none') !== 'saved');
}
// Homepage ⋮ also carries Leave chat while a chat is still active
// (Afjal: Home and Leave inside the three dots). The ongoing chat
// wins; otherwise the most recent current chat ("Your chats") is the
// one Leave ends, named by gender + flag so it is never ambiguous.
// No active chat -> the item stays hidden.
function activeChatForLeave(state) {
  if (!state) return null;
  if (state.status === 'chatting' && state.conversation) {
    const partner = state.conversation.partner || {};
    return {
      id: state.conversation.id,
      label: genderLabel(partner.gender) +
        (partnerCountryLabel(partner) ? ' · ' + partnerCountryLabel(partner) : ''),
    };
  }
  const friend = (state.friends || []).find((f) => f.canOpen && f.id);
  if (!friend) return null;
  const country = countryLabel(friend.partnerCountryCode, friend.partnerCountryName);
  return {
    id: friend.id,
    label: genderLabel(friend.partnerGender) + (country ? ' · ' + country : ''),
  };
}
function updateHomeMenuChatItems(state) {
  const leaveBtn = $('homeLeaveBtn');
  if (!leaveBtn) return; // stale cached shell without the item
  const active = activeChatForLeave(state);
  leaveBtn.hidden = !active;
  if (active) {
    leaveBtn.dataset.convId = active.id;
    const label = $('homeLeaveLabel');
    if (label) label.textContent = t().leave + ' (' + active.label + ')';
  } else {
    delete leaveBtn.dataset.convId;
  }
  // Save chat (home ⋮ + chat ⋮): mutual save for 2 days. The item
  // follows the chat's save state: Save -> waiting -> Unsave.
  const conv = state && state.conversation;
  const friend = !conv && (state.friends || [])[0];
  const saveTarget = conv
    ? { id: conv.id, status: (conv.save || {}).status || 'none',
        partner: conv.partner || {} }
    : friend
      ? { id: friend.id, status: friend.saved ? 'saved'
            : (friend.saveStatus || 'none'),
          partner: { gender: friend.partnerGender,
            countryCode: friend.partnerCountryCode,
            countryName: friend.partnerCountryName } }
      : null;
  const saveLabelFor = (status) => status === 'saved' ? t().unsaveChat
    : status === 'pending_mine' ? t().saveWaiting
    : status === 'pending_partner' ? t().saveChat + ' ✓'
    : t().saveChat;
  const saveBtn = $('homeSaveBtn');
  if (saveBtn) {
    saveBtn.hidden = !saveTarget;
    if (saveTarget) {
      saveBtn.dataset.convId = saveTarget.id;
      saveBtn.dataset.saveStatus = saveTarget.status;
      const country = partnerCountryLabel(saveTarget.partner);
      const label = $('homeSaveLabel');
      if (label) label.textContent = saveLabelFor(saveTarget.status) + ' (' +
        genderLabel(saveTarget.partner.gender) +
        (country ? ' · ' + country : '') + ')';
    } else {
      delete saveBtn.dataset.convId;
      delete saveBtn.dataset.saveStatus;
    }
  }
  const chatSaveBtn = $('saveChatBtn');
  if (chatSaveBtn) {
    // Always visible in the chat ⋮ menu — except on the ended card,
    // where the stranger is gone and mutual save cannot work.
    chatSaveBtn.hidden = !!endedChat && !endedSaveEligible();
    if (conv) {
      const status = (conv.save || {}).status || 'none';
      chatSaveBtn.dataset.saveStatus = status;
      const label = chatSaveBtn.querySelector('[data-i18n="saveChat"]') ||
        chatSaveBtn.querySelector('span');
      if (label) label.textContent = saveLabelFor(status);
    }
  }
  // Ended card: Report/Block/Leave have nobody left to act on.
  ['reportBtn', 'blockBtn', 'leaveBtn'].forEach((id) => {
    const el = $(id);
    if (el) el.hidden = !!endedChat;
  });
}
function renderSignature(state) {
  const conv = state.conversation;
  const msgs = conv ? conv.messages : [];
  const last = msgs[msgs.length - 1];
  return JSON.stringify([
    lang, state.status, homeOverride, activeTab, friendNames,
    state.bannedUntil || null,
    !!state.autoWaiting,
    endedChat ? [endedChat.id, endedSaveEligible(),
      (endedChat.save || {}).status || 'none'] : null,
    (state.people || []).map((p) => [p.key, p.gender, p.countryCode, p.busy, p.unread]),
    state.me ? state.me.countryCode : null,
    (state.lobby || []).map((m) => [m.id, m.mine, m.gender, m.countryCode, m.replyTo && m.replyTo.id,
      (m.reactions || []).map((r) => r.emoji + r.count + (r.mine ? '*' : ''))]),
    state.savedFriendsCount || 0,
    (state.friends || []).map((f) => [f.id, f.status, f.messageCount,
      f.lastActivity, f.unread, f.partnerOnline, f.partnerCountryCode, f.canOpen,
      f.saved, f.savedUntil, f.saveStatus]),
    conv ? [conv.id, conv.status, conv.partner.gender,
      conv.partner.online, conv.partner.typing, conv.partner.countryCode,
      conv.partnerReadAt || 0,
      conv.save ? [conv.save.status, conv.save.savedUntil || 0,
        conv.save.requestExpiresAt || 0] : null, msgs.length,
      last ? last.id : null, last ? !!last.pending : false,
      Object.entries(conv.reactions || {}).map(([id, rs]) =>
        id + ':' + rs.map((r) => r.emoji + r.count + (r.mine ? '*' : '')).join(','))] : null,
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
  if (!soundOn) return; // ⋮ menu sound toggle (remembered on device)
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
    activeTab = 'chat'; // a new chat always lands on the Chat tab
    homeOverride = false;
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

// Stale-shell guard: if the server is serving a newer app.js than the
// one this tab loaded (old cached HTML/SW shell — e.g. a chat menu
// missing its newer items), refresh to the new version. Auto-refresh
// only when it cannot lose anything (idle/home, nothing typed);
// mid-chat or mid-sentence, show a bilingual refresh banner instead.
// A sessionStorage guard prevents reload loops if the shell somehow
// still comes back old after refreshing.
function inputsEmpty() {
  const msg = $('messageInput');
  const lobby = $('lobbyInput');
  return !(msg && msg.value.trim()) && !(lobby && lobby.value.trim());
}
function showUpdateBanner(version) {
  if (updateBannerShownFor === version) return;
  updateBannerShownFor = version;
  const banner = $('updateBanner');
  if (!banner) return;
  $('updateBannerText').textContent = t().updateAvailable;
  $('updateBtn').textContent = t().updateNow;
  banner.hidden = false;
}
function reloadForUpdate(version) {
  try { sessionStorage.setItem('hc_reloaded_for', version); } catch (e) { /* private mode */ }
  location.reload();
}
function checkAppVersion(state) {
  const version = state && state.appVersion;
  if (!version || !ownAppVersion || version === ownAppVersion) return;
  let alreadyReloaded = false;
  try { alreadyReloaded = sessionStorage.getItem('hc_reloaded_for') === version; }
  catch (e) { /* private mode */ }
  if (!alreadyReloaded && state.status !== 'chatting' && !endedChat &&
      inputsEmpty() && !joining) {
    reloadForUpdate(version);
    return;
  }
  showUpdateBanner(version);
}

function render(state) {
  // Any authenticated state means this visit's human check was
  // passed: keep it hidden and restore the chosen gender.
  if (state.me) {
    setHumanVerified(true);
    if (!genderSyncedFromState && state.me.gender) {
      genderSyncedFromState = true;
      selectedGender = state.me.gender;
      localStorage.setItem('hc_gender', selectedGender);
      document.querySelectorAll('#genderRow .choice').forEach(
        (b) => b.classList.toggle('selected', b.dataset.gender === selectedGender));
      const adult = $('adultCheck');
      if (adult) adult.checked = true;
    }
  }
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
  if (incoming && incoming.reactions) {
    // Incremental polls carry only newer messages; the reaction map
    // covers the whole chat, so merge it into the loaded history.
    for (const m of incoming.messages) {
      m.reactions = incoming.reactions[m.id] || m.reactions || [];
    }
  }
  if (incoming) delete incoming.messagesPartial;
  // Chat polls don't carry the home lists; keep the last ones we got so
  // the home screen doesn't blank out between home polls.
  if (existing && state.status === 'chatting' && !(state.friends || []).length &&
      (currentState.friends || []).length) {
    state.friends = currentState.friends;
  }
  // Stranger left / chat ended under me: the unsaved chat is already
  // deleted on the server and this state is simply idle, so keep the
  // copy already on screen (memory only) and show the ended card
  // instead of silently dropping home. Chats I ended myself
  // (leave/next/block/report/unsave-delete) are suppressed, and so is
  // a partner leaving while I am visiting home mid-chat.
  if (incoming && state.status === 'chatting') {
    if (!endedChat || endedChat.id !== incoming.id) endedChat = null;
  } else if (!incoming && existing && currentState &&
      currentState.status === 'chatting' && existing.status === 'active' &&
      !homeOverride && token && suppressEndedCardFor !== existing.id) {
    endedChat = {
      ...existing,
      status: 'ended',
      partnerLeft: true,
      partner: { ...existing.partner, online: false, typing: false },
      messages: existing.messages.filter((m) => !m.pending),
    };
    clearReplyingTo();
  }
  if (suppressEndedCardFor &&
      (!incoming || incoming.id !== suppressEndedCardFor)) {
    suppressEndedCardFor = null;
  }
  if (state.status !== 'chatting') homeOverride = false;
  checkAppVersion(state);
  detectNotifications(currentState, state);
  currentState = state;
  // Before the signature shortcut: the homepage ⋮ Leave item must
  // track the active chat even when nothing else on screen changed.
  updateHomeMenuChatItems(state);
  const signature = renderSignature(state);
  if (signature === lastRenderSignature) return; // nothing changed: skip DOM work
  lastRenderSignature = signature;
  // Home can be viewed mid-chat without leaving it: the chat keeps
  // polling in the background and the banner leads back to it.
  const showHome = activeTab === 'chat' &&
    ((state.status === 'idle' && !endedChat) ||
    (homeOverride && state.status === 'chatting'));
  const showChat = activeTab === 'chat' &&
    ((state.status === 'chatting' && !homeOverride) || !!endedChat);
  const showFriends = activeTab === 'friends';
  $('view-home').hidden = !showHome;
  $('view-chat').hidden = !showChat;
  const friendsView = $('view-friends');
  if (friendsView) friendsView.hidden = !showFriends;
  renderLobby(state);
  if (state.bannedUntil && state.bannedUntil > Date.now() && state.status === 'idle') {
    showError('joinError', t().bannedNotice);
    bannedNoticeShown = true;
  } else if (bannedNoticeShown) {
    showError('joinError', '');
    bannedNoticeShown = false;
  }
  document.body.classList.toggle('chatting', showChat);
  document.body.classList.toggle('chat-ended', !!endedChat);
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
    peopleCard.hidden = !humanVerified || !showHome;
    const peopleEmptyEl = $('peopleEmpty');
    peopleEmptyEl.textContent = state.autoWaiting ? t().autoWaiting : t().peopleEmpty;
    peopleEmptyEl.hidden = people.length > 0 && !state.autoWaiting;
    const peopleList = $('peopleList');
    peopleList.textContent = '';
    people.forEach((person) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'list-item person-item';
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
      right.className = 'person-right';
      const chatIcon = document.createElement('span');
      chatIcon.className = 'person-chat-icon';
      chatIcon.textContent = '💬';
      chatIcon.setAttribute('aria-hidden', 'true');
      right.appendChild(chatIcon);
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
          activeTab = 'chat';
          render(await api('/api/people/' + person.key + '/chat', { body: {} }));
          $('messageInput').focus({ preventScroll: true });
        } catch (e) { showError('peopleError', e.message); }
        finally { btn.disabled = false; }
      };
      peopleList.appendChild(btn);
    });
  }

  // 💾 Saved friends: compact card below Start + people online
  // (Afjal: keep saved chats small on home, messaging first).
  // Still always shown to a joined/returning user — count included
  // even when it is 0, with a short empty-state line. Saved entries
  // first (tap to reopen, expiry shown); still-going unsaved chats
  // follow under "Your chats". Ended/expired chats are deleted.
  const friends = state.friends || [];
  const friendsCard = $('friendsCard');
  if (friendsCard) friendsCard.hidden = !humanVerified || !showHome;
  const savedFriends = friends.filter((f) => f.saved);
  const activeFriends = friends.filter((f) => !f.saved);
  const savedCount = Math.max(state.savedFriendsCount || 0,
    savedFriends.length);
  const friendsTitle = $('friendsTitle');
  if (friendsTitle) friendsTitle.textContent = t().savedFriends(savedCount);
  const savedBadge = $('savedFriendsCountBadge');
  if (savedBadge) savedBadge.textContent = String(savedCount);
  const savedEmpty = $('savedFriendsEmpty');
  if (savedEmpty) savedEmpty.hidden = savedFriends.length > 0;
  const activeTitle = $('activeChatsTitle');
  if (activeTitle) activeTitle.hidden = activeFriends.length === 0;
  const friendList = $('friendsList');
  friendList.textContent = '';
  const activeList = $('activeChatsList');
  if (activeList) activeList.textContent = '';
  friends.forEach((friend) => {
    const canOpen = !!friend.canOpen;
    const item = document.createElement('div');
    item.className = 'list-item friend-item' + (friend.saved ? ' friend-saved' : '');
    const openBtn = document.createElement(canOpen ? 'button' : 'div');
    openBtn.className = 'friend-open';
    if (canOpen) openBtn.type = 'button';
    const main = document.createElement('span');
    main.className = 'friend-main';
    const title = document.createElement('span');
    const friendCountry = countryLabel(friend.partnerCountryCode, friend.partnerCountryName);
    title.textContent = (friend.saved ? '💾 ' : '') +
      genderIcon(friend.partnerGender) + ' ' +
      genderLabel(friend.partnerGender) +
      (friendCountry ? ' · ' + friendCountry : '') +
      (friend.partnerOnline ? ' 🟢' : '');
    const meta = document.createElement('span');
    meta.className = 'friend-meta';
    meta.textContent = t().friendMessages(friend.messageCount) + ' · ' +
      t().lastTalked + ' ' + new Date(friend.lastActivity).toLocaleString([],
        { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) +
      (friend.saved && friend.savedUntil
        ? ' · ⏰ ' + t().savedUntil(new Date(friend.savedUntil).toLocaleString([],
            { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })) +
          (canOpen ? ' · ' + t().tapToReopen : '')
        : '');
    main.append(title, meta);
    openBtn.appendChild(main);
    if (canOpen) {
      openBtn.onclick = async () => {
        try {
          homeOverride = false;
          activeTab = 'chat';
          render(await api('/api/conversations/' + friend.id + '/open', { body: {} }));
        } catch (e) { showError('joinError', e.message); }
      };
    }
    const right = document.createElement('span');
    right.className = 'friend-actions';
    if (friend.unread > 0) {
      const badge = document.createElement('span');
      badge.className = 'badge';
      badge.textContent = friend.unread + ' ' + t().unread;
      right.appendChild(badge);
    }
    const pill = document.createElement('span');
    pill.className = 'friend-status' + (friend.saved ? ' friend-status--saved' : '');
    pill.textContent = friend.saved ? t().friendSaved : t().friendActive;
    right.appendChild(pill);
    if (friend.saved) {
      const unsaveBtn = document.createElement('button');
      unsaveBtn.type = 'button';
      unsaveBtn.className = 'friend-unsave';
      unsaveBtn.textContent = '✕';
      unsaveBtn.title = t().unsaveChat;
      unsaveBtn.setAttribute('aria-label', t().unsaveChat);
      unsaveBtn.onclick = () => unsaveChatById(friend.id, 'joinError', true);
      right.appendChild(unsaveBtn);
    }
    item.append(openBtn, right);
    // Saved friends in the compact list; unsaved ongoing chats
    // under their own heading below it (stale shell: one list only).
    if (friend.saved || !activeList) friendList.appendChild(item);
    else activeList.appendChild(item);
  });

  renderFriendsView(savedFriends, activeFriends, savedCount);
  updateBottomNav(savedCount);
  if (showChat && endedChat) renderChat(endedChat, true);
  else if (showChat && state.conversation) renderChat(state.conversation);
  renderEndedCard();
}

// Friends tab (bottom nav, screenshot): "Your friends" + count,
// one row per mutually saved friend — local name (rename ✏️, kept
// on this phone only in localStorage; default Friend 1, Friend 2…),
// Online/Offline, gender + country flag, and a Chat button that
// reopens the saved chat. Still-going unsaved chats follow under
// "Your chats". Same saved data as the compact home card; viewing
// this tab never leaves an active chat. No online count.
function renderFriendsView(savedFriends, activeFriends, savedCount) {
  const view = $('view-friends');
  if (!view) return; // stale cached shell
  const title = $('friendsViewTitle');
  if (title) title.textContent = t().yourFriends;
  const count = $('friendsViewCount');
  if (count) count.textContent = t().friendsCount(savedCount);
  const empty = $('friendsViewEmpty');
  if (empty) {
    empty.hidden = humanVerified && savedFriends.length > 0;
    empty.textContent = humanVerified ? t().savedFriendsEmpty
      : t().friendsNeedHuman;
  }
  const makeRow = (friend, index) => {
    const canOpen = !!friend.canOpen;
    const row = document.createElement('div');
    row.className = 'friend-view-row';
    const dot = document.createElement('span');
    dot.className = 'friend-view-dot' +
      (friend.partnerOnline ? ' is-online' : '');
    dot.setAttribute('aria-hidden', 'true');
    const main = document.createElement('span');
    main.className = 'friend-main';
    const name = document.createElement('span');
    name.className = 'friend-view-name';
    name.textContent = friendNames[friend.id] ||
      (friend.saved ? t().friendDefaultName(index + 1)
        : genderIcon(friend.partnerGender) + ' ' +
          genderLabel(friend.partnerGender));
    const meta = document.createElement('span');
    meta.className = 'friend-meta';
    const country = countryLabel(friend.partnerCountryCode,
      friend.partnerCountryName);
    meta.textContent =
      (friend.partnerOnline ? t().friendOnline : t().friendOffline) +
      ' · ' + genderIcon(friend.partnerGender) + ' ' +
      genderLabel(friend.partnerGender) +
      (country ? ' · ' + country : '') +
      ' · ' + t().friendMessages(friend.messageCount) +
      (friend.saved && friend.savedUntil
        ? ' · ⏰ ' + t().savedUntil(new Date(friend.savedUntil)
            .toLocaleString([], { day: 'numeric', month: 'short',
              hour: '2-digit', minute: '2-digit' }))
        : '');
    main.append(name, meta);
    const actions = document.createElement('span');
    actions.className = 'friend-actions';
    if (friend.unread > 0) {
      const badge = document.createElement('span');
      badge.className = 'badge';
      badge.textContent = friend.unread + ' ' + t().unread;
      actions.appendChild(badge);
    }
    const renameBtn = document.createElement('button');
    renameBtn.type = 'button';
    renameBtn.className = 'friend-rename';
    renameBtn.textContent = '✏️';
    renameBtn.title = t().renameFriend;
    renameBtn.setAttribute('aria-label', t().renameFriend);
    renameBtn.onclick = () => {
      const next = window.prompt(t().renamePrompt,
        friendNames[friend.id] || '');
      if (next === null) return;
      saveFriendName(friend.id, next.trim().slice(0, 40));
      lastRenderSignature = null;
      if (currentState) render(currentState);
    };
    actions.appendChild(renameBtn);
    const chatBtn = document.createElement('button');
    chatBtn.type = 'button';
    chatBtn.className = 'friend-view-chat';
    chatBtn.textContent = t().chatBtn;
    chatBtn.disabled = !canOpen;
    chatBtn.onclick = async () => {
      chatBtn.disabled = true;
      try {
        homeOverride = false;
        activeTab = 'chat';
        render(await api('/api/conversations/' + friend.id + '/open',
          { body: {} }));
        $('messageInput').focus({ preventScroll: true });
      } catch (e) { showError('joinError', e.message); }
      finally { chatBtn.disabled = false; }
    };
    actions.appendChild(chatBtn);
    if (friend.saved) {
      const unsaveBtn = document.createElement('button');
      unsaveBtn.type = 'button';
      unsaveBtn.className = 'friend-unsave';
      unsaveBtn.textContent = '✕';
      unsaveBtn.title = t().unsaveChat;
      unsaveBtn.setAttribute('aria-label', t().unsaveChat);
      unsaveBtn.onclick = () => unsaveChatById(friend.id, 'joinError', true);
      actions.appendChild(unsaveBtn);
    }
    row.append(dot, main, actions);
    return row;
  };
  const list = $('friendsViewList');
  if (list) {
    list.textContent = '';
    savedFriends.forEach((friend, i) => list.appendChild(makeRow(friend, i)));
  }
  const activeTitle = $('friendsViewActiveTitle');
  if (activeTitle) activeTitle.hidden = activeFriends.length === 0;
  const activeList = $('friendsViewActiveList');
  if (activeList) {
    activeList.textContent = '';
    activeFriends.forEach((friend, i) =>
      activeList.appendChild(makeRow(friend, i)));
  }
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


// -------------------------------------------------------- reactions ---
// Messenger-style reactions on a partner's message: double-tap =
// instant ❤️ with a pop animation (double-tap again removes it),
// single tap / long-press (or the ☺ button) opens a floating glass
// pill picker ❤️ 😂 😮 😢 👍 above the bubble. The badge pill overlaps
// the bubble's bottom corner; both sides see it instantly via SSE.
// Picking another emoji changes my reaction, picking the same one
// again (or ✕) removes it. Swipe-right and the ↩ button still
// quote-reply; the picker also carries a ↩ reply option.
const REACTION_EMOJIS = ['❤️', '😂', '😮', '😢', '👍'];
let reactionPicker = null;
function closeReactionPicker() {
  if (!reactionPicker) return;
  const picker = reactionPicker;
  reactionPicker = null;
  picker.classList.add('closing');
  setTimeout(() => picker.remove(), 150);
}
document.addEventListener('pointerdown', (e) => {
  if (reactionPicker && !reactionPicker.contains(e.target)) closeReactionPicker();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeReactionPicker();
});
function myReaction(m) {
  const mine = (m.reactions || []).find((r) => r.mine);
  return mine ? mine.emoji : null;
}
// Remember the aggregated reactions on the bubble itself, so gesture
// handlers on append-only bubbles always act on the latest state
// (their render-time message object goes stale when a reaction lands).
function stampReactionState(el, m) {
  el.dataset.myReaction = myReaction(m) || '';
  el.dataset.reactionState = JSON.stringify(m.reactions || []);
}
function stampedReactions(el) {
  try { return JSON.parse(el.dataset.reactionState || '[]'); }
  catch { return []; }
}
function reactionBadge(m, onReact) {
  const reactions = m.reactions || [];
  if (!reactions.length) return null;
  const badge = document.createElement(onReact ? 'button' : 'span');
  if (onReact) badge.type = 'button';
  badge.className = 'reaction-badge' + (myReaction(m) ? ' mine' : '');
  for (const r of reactions) {
    const emoji = document.createElement('span');
    emoji.className = 'reaction-emoji';
    emoji.textContent = r.emoji;
    badge.appendChild(emoji);
    if (r.count > 1) {
      const count = document.createElement('span');
      count.className = 'reaction-count';
      count.textContent = r.count;
      badge.appendChild(count);
    }
  }
  const label = t().reactionsLabel(reactions.map((r) =>
    r.emoji + (r.count > 1 ? ' ×' + r.count : '')).join(', '));
  badge.setAttribute('aria-label', label);
  badge.title = label;
  if (onReact) {
    badge.onclick = (e) => { e.stopPropagation(); onReact(badge); };
  }
  return badge;
}
// Keep badges on already-rendered bubbles current (append-only chat
// rendering never rebuilds old bubbles when a reaction lands).
function syncReactionBadges(box, messages, onReactFor) {
  for (const m of messages) {
    if (m.pending) continue;
    const bubble = box.querySelector('[data-msg-id="' + CSS.escape(m.id) + '"]');
    if (!bubble) continue;
    stampReactionState(bubble, m);
    const old = bubble.querySelector(':scope > .reaction-badge');
    const onReact = onReactFor ? onReactFor(m) : null;
    const badge = reactionBadge(m, onReact);
    if (old && badge && old.textContent === badge.textContent &&
        old.className === badge.className) {
      // Unchanged: keep the element so its pop animation doesn't replay
      // on every render; just refresh the click handler.
      if (onReact) old.onclick = (e) => { e.stopPropagation(); onReact(old); };
    } else if (old && badge) {
      badge.classList.add('badge-pop');
      old.replaceWith(badge);
    } else if (old) old.remove();
    else if (badge) { badge.classList.add('badge-pop'); bubble.appendChild(badge); }
    bubble.classList.toggle('has-reaction', !!badge);
  }
}
function makeReactButton(onReact) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'react-btn';
  btn.textContent = '☺';
  btn.title = t().react;
  btn.setAttribute('aria-label', t().react);
  btn.onclick = (e) => { e.stopPropagation(); onReact(btn); };
  return btn;
}
// anchor: element the picker floats above. send(emoji|null) posts it.
function openReactionPicker(anchor, m, send, onReply) {
  closeReactionPicker();
  const picker = document.createElement('div');
  picker.className = 'reaction-picker';
  picker.setAttribute('role', 'menu');
  picker.setAttribute('aria-label', t().react);
  const current = myReaction(m);
  REACTION_EMOJIS.forEach((emoji, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'reaction-option' + (emoji === current ? ' selected' : '');
    btn.style.animationDelay = (i * 28) + 'ms'; // staggered spring-in
    btn.textContent = emoji;
    btn.title = emoji === current ? t().removeReaction : t().reactWith(emoji);
    btn.setAttribute('aria-label', btn.title);
    btn.setAttribute('aria-pressed', emoji === current ? 'true' : 'false');
    btn.onclick = (e) => {
      e.stopPropagation();
      btn.classList.add('picked'); // little celebration pop, then close
      setTimeout(() => {
        closeReactionPicker();
        send(emoji === current ? null : emoji);
      }, 130);
    };
    picker.appendChild(btn);
  });
  if (current) {
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'reaction-option reaction-remove';
    remove.textContent = '✕';
    remove.title = t().removeReaction;
    remove.setAttribute('aria-label', t().removeReaction);
    remove.onclick = (e) => {
      e.stopPropagation();
      closeReactionPicker();
      send(null);
    };
    picker.appendChild(remove);
  }
  if (onReply) {
    const reply = document.createElement('button');
    reply.type = 'button';
    reply.className = 'reaction-option reaction-reply';
    reply.textContent = '↩';
    reply.title = t().reply;
    reply.setAttribute('aria-label', t().reply);
    reply.onclick = (e) => {
      e.stopPropagation();
      closeReactionPicker();
      onReply();
    };
    picker.appendChild(reply);
  }
  document.body.appendChild(picker);
  reactionPicker = picker;
  const rect = anchor.getBoundingClientRect();
  const pw = picker.offsetWidth;
  const ph = picker.offsetHeight;
  let left = rect.left + rect.width / 2 - pw / 2;
  left = Math.max(8, Math.min(left, window.innerWidth - pw - 8));
  let top = rect.top - ph - 10;
  const below = top < 8;
  if (below) top = Math.min(rect.bottom + 10, window.innerHeight - ph - 8);
  picker.classList.toggle('below', below);
  picker.style.left = left + 'px';
  picker.style.top = top + 'px';
  // Grow out of the bubble: origin + tail point at the anchor's centre.
  const anchorX = Math.max(24, Math.min(rect.left + rect.width / 2 - left, pw - 24));
  picker.style.transformOrigin = anchorX + 'px ' + (below ? '0' : '100%');
  picker.style.setProperty('--tail-x', anchorX + 'px');
  const first = picker.querySelector('.reaction-option');
  if (first) first.focus({ preventScroll: true });
}
async function sendReaction(pathname, messageId, emoji, onFail) {
  try {
    render(await api(pathname, { body: { messageId, emoji, ...msgCursor() } }));
  } catch (e) {
    if (onFail) onFail(); // roll back the optimistic badge
    /* next SSE/poll refresh shows the true state */
  }
}
// Big ❤️ burst where the finger landed (Messenger double-tap feel),
// plus a gentle bubble pulse and a tiny haptic tick on phones.
function popHeart(el, e, removing) {
  const rect = el.getBoundingClientRect();
  const heart = document.createElement('span');
  heart.className = 'heart-pop' + (removing ? ' removing' : '');
  heart.textContent = '❤️';
  heart.setAttribute('aria-hidden', 'true');
  const x = e && e.clientX ? e.clientX - rect.left : rect.width / 2;
  const y = e && e.clientY ? e.clientY - rect.top : rect.height / 2;
  heart.style.left = x + 'px';
  heart.style.top = y + 'px';
  el.appendChild(heart);
  el.classList.remove('heart-pulse');
  void el.offsetWidth; // restart the pulse
  el.classList.add('heart-pulse');
  if (navigator.vibrate) navigator.vibrate(removing ? 8 : 16);
  setTimeout(() => { heart.remove(); el.classList.remove('heart-pulse'); }, 720);
}
// Optimistically repaint the badge pill for my new reaction (emoji or
// null) before the server answers; returns a rollback for failures.
function optimisticReaction(el, emoji, onReact) {
  const before = stampedReactions(el);
  const next = [];
  for (const r of before) {
    const count = r.count - (r.mine ? 1 : 0);
    if (count > 0) next.push({ emoji: r.emoji, count, mine: false });
  }
  if (emoji) {
    const found = next.find((r) => r.emoji === emoji);
    if (found) { found.count += 1; found.mine = true; }
    else next.push({ emoji, count: 1, mine: true });
  }
  const paint = (reactions) => {
    stampReactionState(el, { reactions });
    const old = el.querySelector(':scope > .reaction-badge');
    const badge = reactionBadge({ reactions }, onReact);
    if (old && badge) { badge.classList.add('badge-pop'); old.replaceWith(badge); }
    else if (old) old.remove();
    else if (badge) { badge.classList.add('badge-pop'); el.appendChild(badge); }
    el.classList.toggle('has-reaction', !!badge);
  };
  paint(next);
  return () => paint(before);
}
// open(anchor): floating picker. heart(el, e): double-tap ❤️ toggle.
function makeReactionHandlers(m, pathname, onReply) {
  const send = (emoji, onFail) => sendReaction(pathname, m.id, emoji, onFail);
  const open = (anchor) => {
    const bubble = anchor.closest ? anchor.closest('[data-msg-id]') : null;
    const fresh = bubble && bubble.dataset.reactionState
      ? { ...m, reactions: stampedReactions(bubble) } : m;
    openReactionPicker(anchor, fresh, (emoji) => send(emoji), onReply);
  };
  const heart = (el, e) => {
    if (!el.isConnected) return;
    const removing = el.dataset.myReaction === '❤️';
    popHeart(el, e, removing);
    const rollback = optimisticReaction(el, removing ? null : '❤️', open);
    send(removing ? null : '❤️', rollback);
  };
  return { open, heart };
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
  // Quoted sender is just Stranger / You — no partner/gender label.
  // (Country flag stays in the chat header / lobby message meta.)
  who.textContent = '↩ ' + (replyTo.mine ? t().quotedYou : t().quotedStranger);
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
function attachReplyGestures(el, onReply, onReact, onHeart) {
  // Partner messages: double-tap = instant ❤️, single tap (after a
  // short double-tap window) or long-press opens the reaction picker
  // (which also offers ↩ reply); swipe-right still quote-replies.
  // My own messages keep tap / long-press = quote-reply.
  const onTap = onReact ? () => onReact(el) : onReply;
  let pressTimer = null;
  let tapTimer = null;
  let startX = null;
  let startY = null;
  let swiped = false;
  let longPressed = false;
  const cancelPress = () => { if (pressTimer) clearTimeout(pressTimer); pressTimer = null; };
  const cancelTap = () => { if (tapTimer) clearTimeout(tapTimer); tapTimer = null; };
  el.addEventListener('pointerdown', (e) => {
    startX = e.clientX; startY = e.clientY; swiped = false; longPressed = false;
    cancelPress();
    pressTimer = setTimeout(() => {
      pressTimer = null; longPressed = true; cancelTap();
      if (navigator.vibrate) navigator.vibrate(10);
      if (el.isConnected) onTap();
    }, 420);
  });
  el.addEventListener('pointermove', (e) => {
    if (startX === null) return;
    if (Math.abs(e.clientX - startX) > 10 || Math.abs(e.clientY - startY) > 10) {
      cancelPress(); // scrolling / dragging, not a press
    }
    if (e.clientX - startX > 55 && !swiped && !longPressed) {
      swiped = true; cancelPress(); cancelTap(); onReply();
    }
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) =>
    el.addEventListener(ev, cancelPress));
  el.addEventListener('click', (e) => {
    if (swiped) return;
    if (longPressed) { longPressed = false; return; } // picker already open
    if (e.target.closest('a, button')) return;
    // Don't hijack a text selection the user just made.
    const sel = window.getSelection && window.getSelection();
    if (sel && String(sel).trim()) return;
    if (!onHeart) { onTap(); return; }
    if (tapTimer) { // second tap inside the window: ❤️, no picker
      cancelTap();
      onHeart(el, e);
      return;
    }
    tapTimer = setTimeout(() => {
      tapTimer = null;
      if (el.isConnected) onTap();
    }, 280);
  });
}
function renderReplyPreview() {
  const preview = $('replyPreview');
  if (!preview) return; // stale shell without the preview markup
  if (!replyingTo) { preview.hidden = true; return; }
  $('replyLabel').textContent = '↩ ' +
    (replyingTo.mine ? t().replyingToYou : t().replyingToStranger);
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
  $('lobbyReplyLabel').textContent = '↩ ' +
    (lobbyReplyingTo.mine ? t().replyingToYou : t().replyingToStranger);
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
  const show = humanVerified && !endedChat && activeTab === 'chat' &&
    state.status !== 'chatting' && Array.isArray(state.lobby);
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
    stampReactionState(bubble, m);
    const lobbyReact = m.mine ? null
      : makeReactionHandlers(m, '/api/lobby/react', () => setLobbyReplyingTo(m));
    const lobbyBadge = reactionBadge(m, lobbyReact && lobbyReact.open);
    if (lobbyBadge) { bubble.appendChild(lobbyBadge); bubble.classList.add('has-reaction'); }
    bubble.appendChild(makeReplyButton(() => setLobbyReplyingTo(m)));
    if (lobbyReact) bubble.appendChild(makeReactButton(lobbyReact.open));
    attachReplyGestures(bubble, () => setLobbyReplyingTo(m),
      lobbyReact && lobbyReact.open, lobbyReact && lobbyReact.heart);
    row.append(meta, bubble);
    box.appendChild(row);
  });
  $('lobbyEmpty').hidden = (state.lobby || []).length > 0;
  if (nearBottom) box.scrollTop = box.scrollHeight;
}

function renderSaveBanner(conv) {
  const banner = $('saveBanner');
  if (!banner) return; // stale cached shell
  const save = conv.save || { status: 'none' };
  const text = $('saveBannerText');
  const acceptBtn = $('saveAcceptBtn');
  const declineBtn = $('saveDeclineBtn');
  const seeHomeBtn = $('saveSeeHomeBtn');
  const fmt = (ts) => new Date(ts).toLocaleString([],
    { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  let message = '';
  if (save.status === 'pending_partner') message = t().saveRequestText;
  else if (save.status === 'pending_mine') message = t().savePendingMine;
  else if (save.status === 'saved') message = t().savedBanner(fmt(save.savedUntil));
  else if (save.status === 'declined') message = t().saveDeclinedText;
  else if (save.status === 'expired') message = t().saveExpiredText;
  banner.hidden = !message;
  if (text) text.textContent = message;
  const answering = save.status === 'pending_partner';
  if (acceptBtn) {
    acceptBtn.hidden = !answering;
    acceptBtn.textContent = '✓ ' + t().saveAccept;
  }
  if (declineBtn) {
    declineBtn.hidden = !answering;
    declineBtn.textContent = '✕ ' + t().saveDecline;
  }
  // Saved: one tap takes them home, where the compact Saved friends
  // first card at the top — no hunting/scrolling to find it.
  if (seeHomeBtn) {
    seeHomeBtn.hidden = save.status !== 'saved';
    seeHomeBtn.textContent = '🏠 ' + t().seeOnHome;
  }
}
// In-chat ended card (screenshot): "Chat over. Talk to someone new?"
// with Home + New chat side by side, and the mutual-save button
// full-width below ONLY while mutual save can still work (see
// endedSaveEligible) — after the stranger leaves it stays hidden;
// there is no save-on-this-phone.
function renderEndedCard() {
  const card = $('chatEndedCard');
  if (!card) return; // stale cached shell
  card.hidden = !endedChat;
  if (!endedChat) return;
  const title = $('chatEndedTitle');
  if (title) title.textContent = t().chatOverTitle;
  const homeBtn = $('endedHomeBtn');
  if (homeBtn) homeBtn.textContent = t().home;
  const newBtn = $('endedNewChatBtn');
  if (newBtn && !newBtn.disabled) newBtn.textContent = t().newChat;
  const saveBtn = $('endedSaveBtn');
  if (saveBtn) {
    const eligible = endedSaveEligible();
    saveBtn.hidden = !eligible;
    if (eligible) {
      const status = (currentState.conversation.save || {}).status || 'none';
      saveBtn.dataset.convId = endedChat.id;
      saveBtn.dataset.saveStatus = status;
      saveBtn.textContent = '🔖 ' + (status === 'pending_mine'
        ? t().saveWaiting
        : status === 'pending_partner' ? t().saveChat + ' ✓' : t().saveChat);
    } else {
      delete saveBtn.dataset.convId;
      delete saveBtn.dataset.saveStatus;
    }
  }
}

// Safety tip card at the start of a private chat (screenshot):
// "You are now chatting with a stranger. Say hi!" always, plus a
// small late-night safety tip box ONLY at night in the visitor's
// own local time, 22:00-05:59 (Afjal, 2026-12-21 — superseding
// the earlier always-on instruction). The tip is dismissible
// with ✕ for that chat (the Say hi line stays); no online count.
function isLateNight(now = new Date()) {
  const hour = now.getHours(); // visitor's local hour, not UTC
  return hour >= 22 || hour < 6;
}
function safetyTipText() {
  return t().lateNightTip;
}
function makeSafetyTipBox(conv) {
  const tip = document.createElement('div');
  tip.className = 'safety-tip';
  tip.setAttribute('role', 'note');
  const text = document.createElement('span');
  text.className = 'safety-tip-text';
  text.textContent = '🛡️ ' + safetyTipText();
  tip.appendChild(text);
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'safety-tip-close';
  close.textContent = '✕';
  close.title = t().safetyTipDismiss;
  close.setAttribute('aria-label', t().safetyTipDismiss);
  close.onclick = () => { dismissedSafetyTips.add(conv.id); tip.remove(); };
  tip.appendChild(close);
  return tip;
}
function makeSafetyTipCard(conv) {
  const wrap = document.createElement('div');
  wrap.className = 'chat-start-card';
  wrap.id = 'safetyTipCard';
  const sys = document.createElement('div');
  sys.className = 'system-msg chat-start-msg';
  sys.id = 'sayHiMsg';
  sys.textContent = t().sayHi;
  wrap.appendChild(sys);
  if (isLateNight() && !dismissedSafetyTips.has(conv.id)) {
    wrap.appendChild(makeSafetyTipBox(conv));
  }
  return wrap;
}
// A chat that stays open across 22:00 / 06:00 gains or loses the
// tip on its next render; the Say hi line is never touched.
function syncSafetyTipCard(conv) {
  const wrap = $('safetyTipCard');
  if (!wrap) return;
  const tip = wrap.querySelector('.safety-tip');
  const show = isLateNight() && !dismissedSafetyTips.has(conv.id);
  if (show && !tip) wrap.appendChild(makeSafetyTipBox(conv));
  else if (!show && tip) tip.remove();
}
function renderChat(conv, ended = false) {
  if (ended) {
    const banner = $('saveBanner');
    if (banner) banner.hidden = true;
    clearReplyingTo();
  } else {
    renderSaveBanner(conv);
    if (replyingTo && replyingTo.convId !== conv.id) clearReplyingTo();
    else renderReplyPreview(); // keep label language current
  }
  const avatar = $('partnerAvatar');
  if (avatar) avatar.classList.toggle('is-left', ended);
  if (ended) {
    // Screenshot header: red/green dots, "Stranger left", flag +
    // From country — and no online count (owner-only).
    $('partnerTitle').textContent = t().strangerLeft;
    $('partnerSub').textContent = partnerFromLabel(conv.partner);
  } else {
    const partnerCountry = partnerCountryLabel(conv.partner);
    // Compact header: full title wraps (never truncated) — EN
    // "Chatting with Woman from 🇵🇰 Pakistan", BN equivalent with
    // the flag + country kept on the same wrapping line.
    $('partnerTitle').textContent = genderIcon(conv.partner.gender) + ' ' +
      t().partnerIs(genderLabel(conv.partner.gender)) +
      (partnerCountry ? ' ' + t().fromCountry(partnerCountry) : '');
    $('partnerSub').textContent = t().chosenGender + ' · ' +
      (conv.partner.online ? '🟢 ' + t().partnerOnline : '⚪ ' + t().partnerOffline);
  }

  const box = $('messages');
  const count = conv.messages.length;
  // Append-only rendering: a typing toggle or one new message must not
  // rebuild the whole message list (that was visible jank on phones).
  const canAppend = renderedConvId === conv.id && renderedLang === lang &&
    renderedEnded === ended && count >= renderedCount &&
    (renderedCount === 0 ||
      (conv.messages[renderedCount - 1] &&
        conv.messages[renderedCount - 1].id === renderedLastId));
  if (!canAppend) {
    box.textContent = '';
    renderedCount = 0;
    renderedLastId = null;
    endedShownFor = null;
    if (!ended) {
      box.appendChild(makeSafetyTipCard(conv));
    }
  } else if (!ended) {
    syncSafetyTipCard(conv);
  }
  for (let i = renderedCount; i < count; i++) {
    const m = conv.messages[i];
    const div = document.createElement('div');
    div.className = 'msg ' + (m.mine ? 'mine' : 'theirs') + (m.pending ? ' pending' : '');
    div.dataset.msgId = m.id;
    if (m.replyTo) div.appendChild(makeQuoteBlock(m.replyTo, box));
    appendMessageText(div, m.text);
    if (!m.pending) {
      stampReactionState(div, m);
      // Ended chat is read-only: badges stay, reply/react controls go.
      const chatReact = ended || m.mine ? null : makeReactionHandlers(
        m, '/api/conversations/' + conv.id + '/react',
        () => setReplyingTo(m, conv.id));
      const badge = reactionBadge(m, chatReact && chatReact.open);
      if (badge) { div.appendChild(badge); div.classList.add('has-reaction'); }
      if (!ended) {
        div.appendChild(makeReplyButton(() => setReplyingTo(m, conv.id)));
        if (chatReact) div.appendChild(makeReactButton(chatReact.open));
        attachReplyGestures(div, () => setReplyingTo(m, conv.id),
          chatReact && chatReact.open, chatReact && chatReact.heart);
      }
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
  // Reactions on older bubbles (append-only list): refresh badges.
  if (!ended) {
    syncReactionBadges(box, conv.messages, (m) => (m.mine || m.pending ? null
      : makeReactionHandlers(m, '/api/conversations/' + conv.id + '/react',
        () => setReplyingTo(m, conv.id)).open));
    markChatRead(conv);
  }
  renderedConvId = conv.id;
  renderedLang = lang;
  renderedEnded = ended;
  renderedCount = count;
  renderedLastId = count ? conv.messages[count - 1].id : null;
  if (conv.status === 'ended' && endedShownFor !== conv.id) {
    endedShownFor = conv.id;
    const sys = document.createElement('div');
    sys.className = 'system-msg' + (ended ? ' stranger-left-msg' : '');
    sys.setAttribute('role', 'status');
    sys.textContent = ended ? t().strangerLeftChat
      : conv.partnerLeft ? t().partnerLeft : t().youLeft;
    box.appendChild(sys);
  }
  $('typingRow').hidden = ended || !conv.partner.typing;
  $('typingRow').textContent = !ended && conv.partner.typing ? t().typing : '';
  if (ended || count !== lastMessageCount) {
    lastMessageCount = count;
    box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' });
  }
}

let pollInFlight = false;
let pollFailures = 0;

function pollDelay() {
  if (!token || !humanVerified) return 10000; // nothing until this visit's check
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
  if (!token || !humanVerified || !entryToken) { schedulePoll(); return; }
  pollInFlight = true;
  try {
    const cursor = msgCursor();
    const params = new URLSearchParams();
    if (cursor.convId) {
      params.set('conv', cursor.convId);
      params.set('since', cursor.sinceMsgId);
    }
    if (homeOverride) params.set('home', '1'); // people + current chats
    const qs = params.toString() ? '?' + params.toString() : '';
    render(await api('/api/state' + qs));
    pollFailures = 0;
  } catch (e) {
    pollFailures += 1;
    if (/Session expired/.test(e.message)) expireSession();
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
  if (!token || !humanVerified || !entryToken || sseReconnectTimer) return;
  const delay = Math.min(1000 * 2 ** sseFailures, 30000);
  sseFailures += 1;
  sseReconnectTimer = setTimeout(() => {
    sseReconnectTimer = null;
    connectEvents();
  }, delay);
}
async function connectEvents() {
  if (!token || !humanVerified || !entryToken || typeof EventSource === 'undefined') return;
  const generation = ++sseGeneration;
  disconnectEvents(false);
  let ticket = null;
  if (prefetchedTicket && Date.now() - prefetchedTicketAt < 50000) {
    ticket = prefetchedTicket; // from bootstrap/join: no extra round trip
  }
  prefetchedTicket = null; // single-use either way
  try {
    if (!ticket) ticket = (await api('/api/events/ticket', { body: {} })).ticket;
  } catch (e) {
    if (/Session expired/.test(e.message)) {
      expireSession();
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
      if (token && humanVerified && !sseConnected) connectEvents();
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
function toggleTheme() {
  themePref = resolvedTheme() === 'dark' ? 'light' : 'dark';
  localStorage.setItem('hc_theme', themePref);
  applyTheme();
}
const themeToggleEl = $('themeToggle');
if (themeToggleEl) themeToggleEl.onclick = () => { closeHomeMenu(); toggleTheme(); };
const chatThemeToggleEl = $('chatThemeToggle');
if (chatThemeToggleEl) chatThemeToggleEl.onclick = () => { closeChatMenu(); toggleTheme(); };
const soundToggleEl = $('soundToggle');
if (soundToggleEl) soundToggleEl.onclick = () => { closeHomeMenu(); toggleSound(); };
const chatSoundToggleEl = $('chatSoundToggle');
if (chatSoundToggleEl) chatSoundToggleEl.onclick = () => { closeChatMenu(); toggleSound(); };
if (window.matchMedia) {
  const mq = matchMedia('(prefers-color-scheme: light)');
  const onSystemTheme = () => { if (!themePref) applyTheme(); };
  if (mq.addEventListener) mq.addEventListener('change', onSystemTheme);
}
function toggleLang() {
  lang = lang === 'en' ? 'bn' : 'en';
  localStorage.setItem('hc_lang', lang);
  applyLang();
}
const langToggleEl = $('langToggle');
if (langToggleEl) langToggleEl.onclick = () => { closeHomeMenu(); toggleLang(); };
const chatLangToggleEl = $('chatLangToggle');
if (chatLangToggleEl) chatLangToggleEl.onclick = () => { closeChatMenu(); toggleLang(); };

function validateJoin() {
  if (!selectedGender) throw new Error(t().pickGender);
  if (!$('adultCheck').checked) throw new Error(t().needAdult);
  if (!humanVerified && !turnstileSiteKey && !$('captchaAnswer').value.trim()) throw new Error(t().needHuman);
}

// Optimistic join: the tap must FEEL instant even on a long-haul
// connection (Dubai -> US East is a few hundred ms). Show the loading
// state and the people/lobby skeleton immediately, before the request;
// render() replaces the skeleton with real data when it lands, and a
// failure restores the form exactly as it was.
function setJoiningUi(on) {
  joining = on;
  const btn = $('startBtn');
  btn.disabled = on;
  btn.classList.toggle('is-joining', on);
  btn.setAttribute('aria-busy', on ? 'true' : 'false');
  btn.textContent = on ? t().joining : t().start;
  const peopleCard = $('peopleCard');
  const lobbyCard = $('lobbyCard');
  if (on) {
    if (peopleCard) {
      peopleCard.hidden = false;
      $('peopleEmpty').hidden = true;
      $('peopleList').innerHTML =
        '<div class="skeleton-row" aria-hidden="true"></div>' +
        '<div class="skeleton-row" aria-hidden="true"></div>' +
        '<p class="hint joining-note" role="status"></p>';
      peopleCard.querySelector('.joining-note').textContent = t().loadingPeople;
      peopleCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    if (lobbyCard) lobbyCard.hidden = false;
  } else if (!humanVerified) {
    if (peopleCard) peopleCard.hidden = true;
    if (lobbyCard) lobbyCard.hidden = true;
  }
}
$('startBtn').onclick = async () => {
  if (joining) return;
  showError('joinError', '');
  try {
    // Clicked before bootstrap landed: wait for the challenge instead
    // of sending a join with no answer (which failed and cost a whole
    // extra round trip + retyping the answer).
    if (!humanVerified && !challenge && bootstrapPromise) {
      setJoiningUi(true);
      await bootstrapPromise.catch(() => {});
    }
    validateJoin();
    // Instant re-Start within this visit: the human check was
    // already passed on this page load and gender is unchanged, so
    // there is nothing to wait for — render now, connect SSE, and
    // auto-connect. (A fresh page load never reaches here: it has
    // no entry session and must solve the check + join first.)
    if (token && humanVerified && entryToken && bootState &&
        bootState.me && bootState.me.gender === selectedGender) {
      homeOverride = false;
      lastRenderSignature = null;
      render(bootState);
      connectEvents();
      if (bootState.status === 'chatting') return; // already in a chat
      // Auto-connect: Start directly opens a chat with someone online
      // (or waits, and the next Start joins us). One request, in
      // parallel with the instant home paint above.
      setJoiningUi(true);
      try {
        const autoState = await api('/api/auto-chat', { body: {} });
        bootState = autoState; bootStateAt = Date.now();
        lastRenderSignature = null;
        render(autoState);
        if (autoState.status === 'chatting') {
          $('messageInput').focus({ preventScroll: true });
        } else {
          const peopleCard = $('peopleCard');
          if (peopleCard) peopleCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      } catch (e) { showError('joinError', e.message); }
      finally {
        setJoiningUi(false);
        if (currentState) { lastRenderSignature = null; render(currentState); }
      }
      return;
    }
    setJoiningUi(true);
    const joined = await api('/api/join', {
      // auto: Start Chatting directly connects with someone online
      // (or waits for the next person if nobody is around).
      body: { gender: selectedGender, adult: true, auto: true, ...humanBody() },
    });
    if (joined.token) { token = joined.token; localStorage.setItem('hc_token', token); }
    if (joined.entryToken) entryToken = joined.entryToken; // memory only
    rememberTicket(joined.eventsTicket);
    bootState = joined.state; bootStateAt = Date.now();
    setHumanVerified(true); // proved for this visit; reload asks again
    homeOverride = false;
    lastRenderSignature = null; // replace the skeleton even if state matches
    render(joined.state);
    connectEvents(); // parallel: never blocks the first paint
    if (joined.state.status === 'chatting') {
      $('messageInput').focus({ preventScroll: true });
    }
  } catch (e) {
    await handleJoinError('joinError', e);
  } finally {
    setJoiningUi(false);
    if (humanVerified && currentState) { lastRenderSignature = null; render(currentState); }
  }
};

// Guarded: a stale cached shell may not have the reply preview yet.
const replyCancelEl = $('replyCancel');
if (replyCancelEl) replyCancelEl.onclick = () => clearReplyingTo();
const lobbyReplyCancelEl = $('lobbyReplyCancel');
if (lobbyReplyCancelEl) lobbyReplyCancelEl.onclick = () => clearLobbyReplyingTo();
const lobbyInputEl = $('lobbyInput');
if (lobbyInputEl) {
  lobbyInputEl.addEventListener('input', () => {
    if (!currentState || !currentState.autoWaiting ||
        !lobbyInputEl.value.trim() || autoCancelInFlight) return;
    autoCancelInFlight = true;
    currentState.autoWaiting = false; // optimistic: stop the waiting note
    api('/api/auto-chat/cancel', { body: {} })
      .then((state) => { lastRenderSignature = null; render(state); })
      .catch(() => { /* server also clears it on lobby send */ })
      .finally(() => { autoCancelInFlight = false; });
  });
}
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
  // I ended it myself: no "Stranger left" card for my own action.
  if (action === 'leave' || action === 'next' || action === 'block' ||
      (action === 'report' && body.block)) {
    suppressEndedCardFor = id;
  }
  try {
    showError('chatError', '');
    render(await api('/api/conversations/' + id + '/' + action,
      { body: { ...msgCursor(), ...body } }));
    return true;
  } catch (e) {
    if (suppressEndedCardFor === id) suppressEndedCardFor = null;
    showError('chatError', e.message);
    return false;
  }
}

// Ended card -> Home: drop the on-screen copy and show the idle
// home state the server already sent (people, lobby, Saved friends).
function dismissEndedChat() {
  activeTab = 'chat';
  endedChat = null;
  endedShownFor = null;
  renderedEnded = false;
  lastRenderSignature = null;
  if (currentState) render(currentState);
  window.scrollTo(0, 0);
}

// Home: switch to the home view WITHOUT leaving any chat, then fetch
// the home lists (people + current chats) for it. Used by 🏠 Home in
// both ⋮ menus — from the chat menu it goes home mid-chat; from the
// homepage menu it returns to the top of home and refreshes the lists.
async function goHome() {
  activeTab = 'chat';
  closeSettings();
  closeAllMenus();
  if (endedChat) { dismissEndedChat(); return; }
  // Already on home (idle, or home mid-chat): just back to the top —
  // SSE/polling already keep the lists fresh, no extra round trip.
  if (!currentState || currentState.status !== 'chatting' || homeOverride) {
    window.scrollTo(0, 0);
    return;
  }
  homeOverride = true;
  render(currentState);
  connectEvents(); // home lists (people/friends) pushed while on home
  window.scrollTo(0, 0);
  if (!token) return;
  try {
    const cursor = msgCursor();
    const params = new URLSearchParams({ home: '1' });
    if (cursor.convId) {
      params.set('conv', cursor.convId);
      params.set('since', cursor.sinceMsgId);
    }
    render(await api('/api/state?' + params.toString()));
  } catch (e) { /* next poll retries with home=1 */ }
}
if ($('homeBtn')) $('homeBtn').onclick = goHome;
const homeMenuHomeBtnEl = $('homeMenuHomeBtn');
if (homeMenuHomeBtnEl) homeMenuHomeBtnEl.onclick = goHome;
// Leave chat: unsaved chats are deleted for both sides; a mutually
// saved chat is only exited and stays in Saved friends for 2 days.
// From the chat ⋮ it leaves the open chat; from the homepage ⋮ it
// leaves the active chat named in the item, without reopening it.
async function leaveChatById(id, errorId) {
  if (!id) return;
  suppressEndedCardFor = id; // my own leave: no ended card
  closeAllMenus();
  try {
    showError(errorId, '');
    homeOverride = false;
    clearReplyingTo();
    render(await api('/api/conversations/' + id + '/leave',
      { body: { ...msgCursor() } }));
    window.scrollTo(0, 0);
  } catch (e) {
    if (suppressEndedCardFor === id) suppressEndedCardFor = null;
    showError(errorId, e.message);
  }
}
$('backToChatBtn').onclick = () => {
  activeTab = 'chat';
  homeOverride = false;
  if (currentState) render(currentState);
  connectEvents();
  $('messageInput').focus({ preventScroll: true });
};
// ⋮ dropdown menus: every shortcut lives inside the three dots.
// Home/topbar ⋮: Home, Save chat + Leave chat (only while a chat is
// active), theme, sound, language, install, Privacy, Terms (topbar
// itself stays clean — brand + ⋮ only). Chat ⋮: Home, theme, sound,
// language, copy site link, Save chat (mutual, 2 days), Report, Block,
// Leave. Anchored under button;
// close on outside click, Escape, or choosing an item; arrow keys
// move between items.
const DROPDOWN_MENUS = [
  { btnId: 'homeMenuBtn', menuId: 'homeMenu' },
  { btnId: 'menuBtn', menuId: 'chatMenu' },
];
function closeMenu(btnId, menuId) {
  const menu = $(menuId);
  if (menu && !menu.hidden) menu.hidden = true;
  const btn = $(btnId);
  if (btn) btn.setAttribute('aria-expanded', 'false');
}
function closeHomeMenu() { closeMenu('homeMenuBtn', 'homeMenu'); }
function closeChatMenu() { closeMenu('menuBtn', 'chatMenu'); }
function closeAllMenus() { DROPDOWN_MENUS.forEach((m) => closeMenu(m.btnId, m.menuId)); }
function menuItems(menu) {
  return [...menu.querySelectorAll('[role="menuitem"]:not([hidden])')];
}
function toggleMenu(btnId, menuId) {
  const menu = $(menuId);
  const opening = menu.hidden;
  closeAllMenus();
  if (!opening) return;
  menu.hidden = false;
  $(btnId).setAttribute('aria-expanded', 'true');
  const first = menuItems(menu)[0];
  if (first) first.focus({ preventScroll: true });
}
DROPDOWN_MENUS.forEach(({ btnId, menuId }) => {
  if (!$(btnId) || !$(menuId)) return; // stale cached shell: skip, never crash
  $(btnId).onclick = (e) => { e.stopPropagation(); toggleMenu(btnId, menuId); };
  $(menuId).addEventListener('keydown', (e) => {
    const items = menuItems($(menuId));
    const i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = e.key === 'ArrowDown'
        ? items[(i + 1) % items.length]
        : items[(i - 1 + items.length) % items.length];
      if (next) next.focus({ preventScroll: true });
    } else if (e.key === 'Home' && items[0]) {
      e.preventDefault(); items[0].focus({ preventScroll: true });
    } else if (e.key === 'End' && items.length) {
      e.preventDefault(); items[items.length - 1].focus({ preventScroll: true });
    } else if (e.key === 'Tab') {
      closeMenu(btnId, menuId);
    }
  });
});
document.addEventListener('click', (e) => {
  DROPDOWN_MENUS.forEach(({ btnId, menuId }) => {
    if ($(menuId) && $(btnId) &&
        !$(menuId).contains(e.target) && !$(btnId).contains(e.target)) {
      closeMenu(btnId, menuId);
    }
  });
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  DROPDOWN_MENUS.forEach(({ btnId, menuId }) => {
    if ($(menuId) && !$(menuId).hidden) {
      closeMenu(btnId, menuId);
      $(btnId).focus({ preventScroll: true });
    }
  });
});
// Bottom nav: Chat / Friends / Settings (screenshot). Chat shows
// the home/chat view (back into the active chat if there is one),
// Friends shows the saved-friends view without leaving any chat,
// Settings opens a panel with the same options as the ⋮ menus
// (theme, sound, language, install, copy link, Privacy, Terms).
// The active tab is a green pill; no online count is shown.
function closeSettings() {
  settingsOpen = false;
  const sheet = $('settingsSheet');
  if (sheet) sheet.hidden = true;
  const backdrop = $('settingsBackdrop');
  if (backdrop) backdrop.hidden = true;
  updateBottomNav();
}
function openSettings() {
  closeAllMenus();
  settingsOpen = true;
  const sheet = $('settingsSheet');
  if (sheet) sheet.hidden = false;
  const backdrop = $('settingsBackdrop');
  if (backdrop) backdrop.hidden = false;
  updateBottomNav();
  const closeBtn = $('settingsCloseBtn');
  if (closeBtn) closeBtn.focus({ preventScroll: true });
}
async function setActiveTab(tab) {
  activeTab = tab;
  closeSettings();
  closeAllMenus();
  lastRenderSignature = null;
  if (currentState) render(currentState);
  else updateBottomNav();
  window.scrollTo(0, 0);
  // Friends while chatting: refresh the home lists (saved friends
  // included) without leaving the chat.
  if (tab === 'friends' && token && humanVerified && currentState &&
      currentState.status === 'chatting') {
    try {
      const cursor = msgCursor();
      const params = new URLSearchParams({ home: '1' });
      if (cursor.convId) {
        params.set('conv', cursor.convId);
        params.set('since', cursor.sinceMsgId);
      }
      render(await api('/api/state?' + params.toString()));
    } catch (e) { /* next poll retries */ }
  }
}
const navChatBtnEl = $('navChatBtn');
if (navChatBtnEl) navChatBtnEl.onclick = () => {
  // Back into the active/ended chat if there is one, else home.
  if (currentState && currentState.status === 'chatting') {
    homeOverride = false;
  }
  setActiveTab('chat');
  if (currentState && currentState.status === 'chatting' && !endedChat) {
    $('messageInput').focus({ preventScroll: true });
  }
};
const navFriendsBtnEl = $('navFriendsBtn');
if (navFriendsBtnEl) navFriendsBtnEl.onclick = () => setActiveTab('friends');
const navSettingsBtnEl = $('navSettingsBtn');
if (navSettingsBtnEl) navSettingsBtnEl.onclick = () => {
  if (settingsOpen) closeSettings(); else openSettings();
};
const settingsCloseBtnEl = $('settingsCloseBtn');
if (settingsCloseBtnEl) settingsCloseBtnEl.onclick = () => {
  closeSettings();
  if (navSettingsBtnEl) navSettingsBtnEl.focus({ preventScroll: true });
};
const settingsBackdropEl = $('settingsBackdrop');
if (settingsBackdropEl) settingsBackdropEl.onclick = closeSettings;
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && settingsOpen) closeSettings();
});
const settingsThemeBtnEl = $('settingsThemeBtn');
if (settingsThemeBtnEl) settingsThemeBtnEl.onclick = () => toggleTheme();
const settingsSoundBtnEl = $('settingsSoundBtn');
if (settingsSoundBtnEl) settingsSoundBtnEl.onclick = () => toggleSound();
const settingsLangBtnEl = $('settingsLangBtn');
if (settingsLangBtnEl) settingsLangBtnEl.onclick = () => toggleLang();
const settingsCopyLinkBtnEl = $('settingsCopyLinkBtn');
if (settingsCopyLinkBtnEl) settingsCopyLinkBtnEl.onclick = () => {
  closeSettings();
  copySiteLink();
};

// Copy site link (⋮ menus, home + chat): copies the short public
// link so people can paste it e.g. in a Facebook comment. Clipboard
// API first, hidden-textarea fallback for older/insecure browsers,
// manual-copy prompt as a last resort. Toast confirms bilingually.
const SITE_LINK = 'https://is.gd/humanchat';
let toastTimer = null;
function showToast(msg) {
  const el = $('toast');
  if (!el) return; // stale cached shell: never crash
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2500);
}
async function copySiteLink() {
  closeAllMenus();
  let copied = false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(SITE_LINK);
      copied = true;
    }
  } catch (e) { copied = false; }
  if (!copied) {
    try {
      const ta = document.createElement('textarea');
      ta.value = SITE_LINK;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, SITE_LINK.length);
      copied = document.execCommand('copy');
      ta.remove();
    } catch (e) { copied = false; }
  }
  if (copied) showToast('🔗 ' + t().linkCopied);
  else window.prompt(t().copySiteLink, SITE_LINK);
}
['homeCopyLinkBtn', 'chatCopyLinkBtn'].forEach((id) => {
  const el = $(id);
  if (el) el.onclick = copySiteLink; // stale shell guard
});
// Save chat (⋮ menus): MUTUAL save on the site for 2 days — not a
// download. One partner taps Save, the other gets an Accept/Decline
// banner; only if both agree is the chat kept, in both partners'
// Saved friends list, auto-deleted after 2 days. Either can unsave.
async function saveActionById(id, action, errorId, extraBody) {
  if (!id) return;
  closeAllMenus();
  try {
    showError(errorId, '');
    render(await api('/api/conversations/' + id + '/' + action,
      { body: { ...msgCursor(), ...(extraBody || {}) } }));
  } catch (e) { showError(errorId, e.message); }
}
async function unsaveChatById(id, errorId, confirmDelete) {
  if (!id) return;
  if (confirmDelete && !confirm(t().confirmUnsaveDelete)) return;
  await saveActionById(id, 'unsave', errorId,
    confirmDelete ? { delete: true } : null);
}
function handleSaveTap(id, status, errorId) {
  if (!id) return;
  if (status === 'saved') {
    // In the open chat unsave just removes the save; from home with
    // no open chat it deletes the saved chat (confirm first).
    const inThisChat = currentState && currentState.conversation &&
      currentState.conversation.id === id && !homeOverride;
    unsaveChatById(id, errorId, !inThisChat);
  } else if (status === 'pending_partner') {
    saveActionById(id, 'save-accept', errorId);
  } else if (status === 'pending_mine') {
    saveActionById(id, 'save-decline', errorId); // cancel my request
  } else {
    saveActionById(id, 'save-request', errorId);
  }
}
const saveChatBtnEl = $('saveChatBtn');
if (saveChatBtnEl) {
  saveChatBtnEl.onclick = () =>
    handleSaveTap(convId(), saveChatBtnEl.dataset.saveStatus, 'chatError');
}
const homeSaveBtnEl = $('homeSaveBtn');
if (homeSaveBtnEl) {
  homeSaveBtnEl.onclick = () => handleSaveTap(
    homeSaveBtnEl.dataset.convId, homeSaveBtnEl.dataset.saveStatus, 'joinError');
}
const saveAcceptBtnEl = $('saveAcceptBtn');
if (saveAcceptBtnEl) {
  saveAcceptBtnEl.onclick = () => saveActionById(convId(), 'save-accept', 'chatError');
}
const saveDeclineBtnEl = $('saveDeclineBtn');
if (saveDeclineBtnEl) {
  saveDeclineBtnEl.onclick = () => saveActionById(convId(), 'save-decline', 'chatError');
}
const saveSeeHomeBtnEl = $('saveSeeHomeBtn');
if (saveSeeHomeBtnEl) {
  saveSeeHomeBtnEl.onclick = async () => {
    await goHome(); // home mid-chat; compact Saved friends is on home
    const card = $('friendsCard');
    if (!card) return;
    card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    card.classList.remove('saved-friends-highlight');
    void card.offsetWidth; // restart the highlight animation
    card.classList.add('saved-friends-highlight');
    setTimeout(() => card.classList.remove('saved-friends-highlight'), 2200);
  };
}
const leaveBtnEl = $('leaveBtn');
if (leaveBtnEl) leaveBtnEl.onclick = () => leaveChatById(convId(), 'chatError');
const homeLeaveBtnEl = $('homeLeaveBtn');
if (homeLeaveBtnEl) {
  homeLeaveBtnEl.onclick = () =>
    leaveChatById(homeLeaveBtnEl.dataset.convId, 'joinError');
}
// Quick Next / পরের জন: one tap, no confirmation. The server ends and
// deletes this chat, then auto-opens a chat with another online person
// (or returns the online-people list if nobody else is around). The
// visit's entry session covers it, so there is no check again.
$('nextBtn').onclick = async () => {
  closeChatMenu();
  const btn = $('nextBtn');
  if (btn.disabled) return;
  btn.disabled = true;
  homeOverride = false;
  clearReplyingTo();
  try {
    await convAction('next', {});
    if (currentState && currentState.status === 'chatting') {
      $('messageInput').focus({ preventScroll: true });
    } else {
      window.scrollTo(0, 0); // online-people list
    }
  } finally { btn.disabled = false; }
};
// Ended card buttons: Home dismisses to the home screen; New chat
// auto-connects with someone new (never the stranger who just left —
// their opaque person key is excluded server-side). Nobody else
// online -> home in auto-waiting, next Start joins automatically.
// Save (only rendered while mutual save can still work) reuses the
// existing mutual 2-day save flow; it is never a local download.
const endedHomeBtnEl = $('endedHomeBtn');
if (endedHomeBtnEl) endedHomeBtnEl.onclick = () => dismissEndedChat();
const endedNewChatBtnEl = $('endedNewChatBtn');
if (endedNewChatBtnEl) endedNewChatBtnEl.onclick = async () => {
  if (endedNewChatBtnEl.disabled || !endedChat) return;
  endedNewChatBtnEl.disabled = true;
  endedNewChatBtnEl.textContent = t().joining;
  showError('chatError', '');
  try {
    const excludePersonKey = endedChat.partner && endedChat.partner.key;
    const state = await api('/api/auto-chat', {
      body: excludePersonKey ? { excludePersonKey } : {},
    });
    endedChat = null;
    endedShownFor = null;
    renderedEnded = false;
    homeOverride = false;
    lastRenderSignature = null;
    render(state);
    if (state.status === 'chatting') {
      $('messageInput').focus({ preventScroll: true });
    } else {
      window.scrollTo(0, 0); // waiting / online-people list
    }
  } catch (e) { showError('chatError', e.message); }
  finally {
    endedNewChatBtnEl.disabled = false;
    endedNewChatBtnEl.textContent = t().newChat;
  }
};
const endedSaveBtnEl = $('endedSaveBtn');
if (endedSaveBtnEl) endedSaveBtnEl.onclick = () => {
  if (!endedSaveEligible()) { renderEndedCard(); return; }
  handleSaveTap(endedSaveBtnEl.dataset.convId,
    endedSaveBtnEl.dataset.saveStatus, 'chatError');
};
const blockBtnEl = $('blockBtn');
if (blockBtnEl) blockBtnEl.onclick = () => {
  closeChatMenu();
  if (confirm(t().confirmBlock)) convAction('block');
};

const reportBtnEl = $('reportBtn');
if (reportBtnEl) reportBtnEl.onclick = () => { closeChatMenu(); $('reportModal').hidden = false; };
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
function setInstallButtonsHidden(hidden) {
  ['installBtn', 'settingsInstallBtn'].forEach((id) => {
    const btn = $(id);
    if (btn) btn.hidden = hidden;
  });
}
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  setInstallButtonsHidden(false);
});
window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  setInstallButtonsHidden(true);
});
async function installApp() {
  closeHomeMenu();
  closeSettings();
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice.catch(() => {});
  deferredInstallPrompt = null;
  setInstallButtonsHidden(true);
}
const installBtnEl2 = $('installBtn');
if (installBtnEl2) installBtnEl2.onclick = installApp;
const settingsInstallBtnEl2 = $('settingsInstallBtn');
if (settingsInstallBtnEl2) settingsInstallBtnEl2.onclick = installApp;
if ('serviceWorker' in navigator) {
  // updateViaCache 'none': the SW script itself is never served from
  // HTTP cache, so a deploy is noticed on the next check instead of
  // the tab/PWA staying on an old shell (old menu) indefinitely.
  let swRegistration = null;
  const checkForSwUpdate = () => {
    if (swRegistration) swRegistration.update().catch(() => { /* optional */ });
  };
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
      .then((reg) => { swRegistration = reg; checkForSwUpdate(); })
      .catch(() => { /* optional */ });
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) checkForSwUpdate();
  });
  setInterval(checkForSwUpdate, 30 * 60 * 1000);
  // A new SW took over (deploy): refresh to the new shell when it
  // cannot lose typed text; otherwise the version banner handles it.
  let swControllerSeen = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!swControllerSeen) { swControllerSeen = true; return; } // first install
    if (inputsEmpty() && !(currentState && currentState.status === 'chatting')) {
      location.reload();
    } else if (currentState) {
      checkAppVersion({ ...currentState, appVersion: 'sw-updated' });
    }
  });
}
// Update banner button (shown when a newer shell is ready mid-chat).
const updateBtnEl = $('updateBtn');
if (updateBtnEl) {
  updateBtnEl.onclick = () => reloadForUpdate(updateBannerShownFor || 'manual');
}

// --------------------------------------------------------------- init ------
(async function init() {
  applyLang();
  setHumanVerified(false); // every page load starts with the human check
  let bootstrapped = false;
  // boot.js started this fetch in <head>, in parallel with CSS/app.js.
  bootstrapPromise = window.__hcBootstrap
    ? window.__hcBootstrap.then((r) => {
        if (!r || !r.ok) throw new Error('bootstrap failed');
        return r.data;
      })
    : api('/api/bootstrap');
  try {
    const boot = await bootstrapPromise;
    rememberTicket(boot.eventsTicket);
    turnstileSiteKey = boot.turnstileSiteKey;
    if (boot.state) {
      // Only reachable with a live entry session (same visit).
      bootState = boot.state;
      bootStateAt = window.__hcBootstrapAt || Date.now();
      setHumanVerified(true);
      render(boot.state);
    } else {
      // Fresh entry: keep any stored identity token (the same
      // person returns after the check; a stale token is replaced
      // by the server at join), but nothing is unlocked yet.
      setHumanVerified(false);
      if (boot.challenge) {
        challenge = boot.challenge;
        $('captchaQuestion').textContent = challenge.question;
        $('captchaAnswer').value = '';
      }
    }
    bootstrapped = true;
  } catch (e) { /* fall through to the old multi-request path */ }
  if (turnstileSiteKey && !humanVerified) {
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
  if (!bootstrapped && humanVerified) await poll();
  if (token && humanVerified) connectEvents();
  startPolling();
})();
