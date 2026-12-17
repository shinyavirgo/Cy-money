import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, signInAnonymously, signInWithCustomToken, linkWithCredential, EmailAuthProvider } from 'firebase/auth';
import { getFirestore, collection, addDoc, onSnapshot, deleteDoc, doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { 
  Plus, List, PieChart, CreditCard, Calendar, Trash2, X, Check, Utensils, Shirt, Home, Car, BookOpen, Gamepad2, 
  MoreHorizontal, AlertCircle, Settings, Edit2, Gift, TrendingUp, Save, ShoppingCart, Coffee, Heart, Briefcase, 
  Plane, Landmark, Wallet, Banknote, PiggyBank, Monitor, Smartphone, Bus, Train, Scissors, Camera, Music, Ticket, 
  Umbrella, ShoppingBag, Package, Globe, Map, Zap, Award, Star, Palette, Upload, Download, FileText, LogOut,
  UserCircle, Loader2, Search, CheckCircle2, Clock, Pill, HeartPulse, Stethoscope, Dumbbell, GraduationCap,
  Droplets, Flame, Wifi, Sparkles, PawPrint, Baby, Wrench, Receipt, Coins, IceCream, Beer
} from 'lucide-react';

// ==========================================
// 1. 系統預設值
// ==========================================
const DEFAULT_BANK_CARDS = {
  '現金': [{ name: '現金', billing: '無', limit: null, rewardCycle: 'calendar', rewards: [], iconName: 'Banknote', color: 'bg-green-100 text-green-600' }],
  '聯邦': [{ name: '賴點卡', billing: '每月9日', limit: null, rewardCycle: 'calendar', rewards: [{ id: 'r1', name: '國內', type: 'cashback', rate: 1, limit: null }, { id: 'r2', name: '國外', type: 'cashback', rate: 3, limit: null }, { id: 'r3', name: 'ＬＰ偶數加碼', type: 'cashback', rate: 8.8, limit: 3000 }], iconName: 'CreditCard', color: 'bg-emerald-100 text-emerald-600' }], 
  '星展': [{ name: '傳說卡', billing: '每月9日', limit: null, rewardCycle: 'calendar', rewards: [{ id: 'r1', name: '國內', type: 'cashback', rate: 1.2, limit: null }, { id: 'r2', name: '國外', type: 'cashback', rate: 2.5, limit: null }, { id: 'r3', name: '加碼', type: 'cashback', rate: 5, limit: 11363 }], iconName: 'Star', color: 'bg-yellow-100 text-yellow-600' }, { name: '饗樂卡', billing: '每月9日', limit: null, rewardCycle: 'billing', rewards: [{ id: 'r1', name: '基本回饋', type: 'points', spend: 30, earn: 1, unit: '活利積分', limit: null }, { id: 'r2', name: '指定品牌加碼', type: 'points', spend: 30, earn: 2, unit: '活利積分', limit: null }], iconName: 'Gamepad2', color: 'bg-red-100 text-red-600' }, { name: '永續卡', billing: '每月9日', limit: null, rewardCycle: 'calendar', rewards: [{ id: 'r1', name: '國內外', type: 'cashback', rate: 1, limit: null }, { id: 'r2', name: '日韓泰新美歐', type: 'cashback', rate: 4, limit: 15000 }], iconName: 'Globe', color: 'bg-teal-100 text-teal-600' }],
  '元大': [{ name: '鑽金卡', billing: '每月10日', limit: null, rewardCycle: 'calendar', rewards: [{ id: 'r1', name: '國內', type: 'cashback', rate: 1.2, limit: null }, { id: 'r2', name: '國外', type: 'cashback', rate: 2.2, limit: null }], iconName: 'Award', color: 'bg-amber-100 text-amber-600' }],
  '富邦': [{ name: '好市多', billing: '每月12日', limit: null, rewardCycle: 'calendar', rewards: [{ id: 'r1', name: '店內', type: 'cashback', rate: 2, limit: null }, { id: 'r2', name: '店外', type: 'cashback', rate: 1, limit: null }, { id: 'r3', name: '網購加油', type: 'cashback', rate: 3, limit: null }], iconName: 'ShoppingCart', color: 'bg-blue-100 text-blue-600' }, { name: '數位卡', billing: '每月12日', limit: null, rewardCycle: 'calendar', rewards: [{ id: 'r1', name: '一般、保費', type: 'cashback', rate: 0.5, limit: null }, { id: 'r2', name: '數位', type: 'cashback', rate: 1.5, limit: 20000 }], iconName: 'Monitor', color: 'bg-blue-100 text-blue-600' }, { name: 'J卡', billing: '每月12日', limit: null, rewardCycle: 'calendar', rewards: [{ id: 'r1', name: '國內外', type: 'cashback', rate: 1, limit: null }, { id: 'r2', name: '日韓泰', type: 'cashback', rate: 3, limit: null }], iconName: 'Plane', color: 'bg-blue-100 text-blue-600' }],
  '新光': [{ name: 'OU卡', billing: '每月12日', limit: null, rewardCycle: 'calendar', rewards: [], iconName: 'CreditCard', color: 'bg-rose-100 text-rose-600' }],
  '永豐': [{ name: '運動卡', billing: '每月14日', limit: null, rewardCycle: 'calendar', rewards: [{ id: 'r1', name: '一般', type: 'cashback', rate: 1, limit: null }, { id: 'r2', name: '運動', type: 'cashback', rate: 1, limit: 5000 }, { id: 'r3', name: 'ＡＰ加碼', type: 'cashback', rate: 3, limit: 10000 }], iconName: 'Heart', color: 'bg-rose-100 text-rose-600' }, { name: '大戶卡', billing: '每月14日', limit: null, rewardCycle: 'billing', rewards: [{ id: 'r1', name: '國內', type: 'cashback', rate: 1, limit: null }, { id: 'r2', name: '國外', type: 'cashback', rate: 2, limit: null }, { id: 'r3', name: '大戶ＰＳ加碼', type: 'cashback', rate: 4, limit: 25000 }], iconName: 'Landmark', color: 'bg-gray-100 text-gray-800' }, { name: '大威卡', billing: '每月14日', limit: null, rewardCycle: 'billing', rewards: [{ id: 'r1', name: '國內', type: 'cashback', rate: 0.5, limit: null }, { id: 'r2', name: '國外', type: 'cashback', rate: 2.5, limit: null }, { id: 'r3', name: 'ＬＰ加碼', type: 'cashback', rate: 1.5, limit: 20000 }], iconName: 'CreditCard', color: 'bg-slate-100 text-slate-600' }, { name: '幣倍卡', billing: '每月14日', limit: null, rewardCycle: 'calendar', rewards: [{ id: 'r1', name: '國內', type: 'cashback', rate: 1, limit: null }, { id: 'r2', name: '國外', type: 'cashback', rate: 2, limit: null }, { id: 'r3', name: '指定', type: 'cashback', rate: 4, limit: 20000 }], iconName: 'Coins', color: 'bg-yellow-100 text-yellow-600' }],
  '玉山': [{ name: 'UBEAR卡', billing: '每月21日', limit: null, rewardCycle: 'billing', rewards: [{ id: 'r1', name: '國內外基本', type: 'cashback', rate: 1, limit: null }, { id: 'r2', name: '網購/行動支付', type: 'cashback', rate: 2, limit: 7500 }], iconName: 'Smartphone', color: 'bg-green-100 text-green-600' }, { name: 'UNI卡', billing: '每月21日', limit: null, rewardCycle: 'billing', rewards: [{ id: 'r1', name: '一般', type: 'cashback', rate: 1, limit: null }, { id: 'r2', name: '簡單選', type: 'cashback', rate: 2, limit: 50000 }, { id: 'r3', name: '任意選', type: 'cashback', rate: 2.5, limit: 40000 }, { id: 'r4', name: 'ＵＰ選', type: 'cashback', rate: 3.5, limit: 142857 }], iconName: 'CreditCard', color: 'bg-teal-100 text-teal-600' }, { name: 'PI卡', billing: '每月21日', limit: null, rewardCycle: 'calendar', rewards: [{ id: 'r1', name: '國內外', type: 'cashback', rate: 1, limit: null }, { id: 'r2', name: '保費', type: 'cashback', rate: 1.2, limit: null }, { id: 'r3', name: 'ＰＩ全家', type: 'cashback', rate: 5, limit: 2000 }], iconName: 'Zap', color: 'bg-blue-100 text-blue-600' }],
  '中信': [{ name: 'LP卡', billing: '每月25日', limit: null, rewardCycle: 'calendar', rewards: [{ id: 'r1', name: '國內外', type: 'cashback', rate: 1, limit: null }, { id: 'r2', name: '國外實體', type: 'cashback', rate: 2.8, limit: null }], iconName: 'CreditCard', color: 'bg-lime-100 text-lime-600' }],
  '國泰': [{ name: 'CUBE卡', billing: '每月27日', limit: null, rewardCycle: 'calendar', rewards: [], iconName: 'Package', color: 'bg-green-100 text-green-600' }],
  '台新': [{ name: '理查卡', billing: '每月27日', limit: null, rewardCycle: 'calendar', rewards: [], iconName: 'CreditCard', color: 'bg-red-100 text-red-600' }],
  '王道': [{ name: '王道卡', billing: '無', limit: null, rewardCycle: 'calendar', rewards: [{ id: 'r1', name: '國內外基本', type: 'cashback', rate: 1, limit: null }], iconName: 'CreditCard', color: 'bg-amber-100 text-amber-600' }]
};

const DEFAULT_CATEGORIES = [
  { id: 'cat-1', name: '餐飲', iconName: 'Utensils', color: 'bg-orange-100 text-orange-600' },
  { id: 'cat-2', name: '購物', iconName: 'ShoppingBag', color: 'bg-pink-100 text-pink-600' },
  { id: 'cat-3', name: '居家', iconName: 'Home', color: 'bg-blue-100 text-blue-600' },
  { id: 'cat-4', name: '行', iconName: 'Car', color: 'bg-teal-100 text-teal-600' },
  { id: 'cat-5', name: '保健品', iconName: 'Pill', color: 'bg-emerald-100 text-emerald-600' },
  { id: 'cat-6', name: '娛樂', iconName: 'Gamepad2', color: 'bg-purple-100 text-purple-600' },
  { id: 'cat-7', name: '其他', iconName: 'MoreHorizontal', color: 'bg-gray-100 text-gray-600' }
];

const COLOR_OPTIONS = [
  'bg-red-100 text-red-600', 'bg-orange-100 text-orange-600', 'bg-amber-100 text-amber-600', 'bg-yellow-100 text-yellow-600', 'bg-lime-100 text-lime-600', 'bg-green-100 text-green-600', 'bg-emerald-100 text-emerald-600', 'bg-teal-100 text-teal-600', 'bg-cyan-100 text-cyan-600', 'bg-sky-100 text-sky-600', 'bg-blue-100 text-blue-600', 'bg-indigo-100 text-indigo-600', 'bg-violet-100 text-violet-600', 'bg-purple-100 text-purple-600', 'bg-fuchsia-100 text-fuchsia-600', 'bg-pink-100 text-pink-600', 'bg-rose-100 text-rose-600', 'bg-slate-100 text-slate-600', 'bg-gray-100 text-gray-600', 'bg-zinc-100 text-zinc-600'
];

const ICON_MAP = { 
  Utensils, Coffee, IceCream, Beer, ShoppingBag, ShoppingCart, Shirt, Sparkles, Home, Droplets, Flame, Wifi, Wrench,
  Car, Bus, Train, Plane, Map, Pill, HeartPulse, Stethoscope, Heart, Dumbbell, Gamepad2, Ticket, Music, Camera, Film: Ticket,
  BookOpen, GraduationCap, Briefcase, Monitor, Smartphone, PawPrint, Baby, Scissors, Gift, Package, Receipt, Coins,
  CreditCard, Wallet, Banknote, PiggyBank, Landmark, Zap, Award, Star, Umbrella, Globe, MoreHorizontal
};
const AVAILABLE_ICONS = Object.keys(ICON_MAP);

// ==========================================
// 2. Firebase 初始化 (強制綁定 cy-card 專案)
// ==========================================
let app, auth, db, appId;
try {
  const firebaseConfig = {
    apiKey: "AIzaSyC0CfbVpu_cKde-Pb4w1-43KT5KVcJsOWc",
    authDomain: "cy-card.firebaseapp.com",
    projectId: "cy-card",
    storageBucket: "cy-card.firebasestorage.app",
    messagingSenderId: "905231888204",
    appId: "1:905231888204:web:3f75518b7155e0433ba9e9",
    measurementId: "G-JZCD87N6BB"
  };
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  appId = "cy-card";
} catch (error) {
  console.error("Firebase init failed:", error);
}

const extractBillingDay = (billingStr) => {
  if (!billingStr || billingStr === '無') return 999;
  if (billingStr.includes('最後一天') || billingStr.includes('月底')) return 31;
  const match = billingStr.match(/\d+/);
  return match ? parseInt(match[0], 10) : 999;
};

const getBillingCycleDates = (viewYear, viewMonthNum, billingDayStr) => {
  if (!billingDayStr || billingDayStr === '無') return null;

  let day;
  if (billingDayStr.includes('最後一天') || billingDayStr.includes('月底')) {
    day = new Date(viewYear, viewMonthNum - 1, 0).getDate();
  } else {
    const match = billingDayStr.match(/\d+/);
    if (!match) return null;
    day = parseInt(match[0], 10);
  }

  const endMonthDays = new Date(viewYear, viewMonthNum - 1, 0).getDate();
  const actualEndDay = Math.min(day, endMonthDays);
  const endDate = new Date(viewYear, viewMonthNum - 1, actualEndDay);

  const startMonthDays = new Date(viewYear, viewMonthNum - 2, 0).getDate();
  const actualStartDay = Math.min(day, startMonthDays);
  const startDate = new Date(viewYear, viewMonthNum - 2, actualStartDay + 1);

  const formatDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return { 
    startStr: formatDate(startDate), 
    endStr: formatDate(endDate), 
    cycleLabel: `${startDate.getMonth()+1}/${startDate.getDate()} ~ ${endDate.getMonth()+1}/${endDate.getDate()}` 
  };
};

const GlobalStyles = () => (
  <style dangerouslySetInnerHTML={{__html: `
    html, body, #root {
      margin: 0; padding: 0; width: 100%; height: 100%;
      overflow: hidden; overscroll-behavior-y: none;
      -webkit-tap-highlight-color: transparent;
      background-color: #ffffff !important;
    }
    input, textarea, select {
      font-size: 16px !important; -webkit-appearance: none; -webkit-user-select: text !important;
      user-select: text !important; pointer-events: auto !important; touch-action: manipulation !important;
    }
    .custom-scrollbar::-webkit-scrollbar { width: 4px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 10px; }
  `}} />
);

export default function App() {
  const [user, setUser] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [activeTab, setActiveTab] = useState('list');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date().toISOString().slice(0, 7));
  const [isLoading, setIsLoading] = useState(true);

  // 新增：明細搜尋關鍵字與入帳狀態篩選
  const [searchQuery, setSearchQuery] = useState('');
  const [postedFilter, setPostedFilter] = useState('all'); // 'all' | 'posted' | 'unposted'

  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [bankCards, setBankCards] = useState(DEFAULT_BANK_CARDS);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [pickerConfig, setPickerConfig] = useState(null); 
  const [editingExpenseId, setEditingExpenseId] = useState(null);
  
  // 新增：formData 加入 isPosted (是否入帳) 與 postedDate (入帳日)
  const [formData, setFormData] = useState({
    date: new Date().toISOString().slice(0, 10), 
    category: '餐飲', 
    amount: '', 
    description: '', 
    bank: '現金', 
    card: '現金', 
    billingDate: '無', 
    appliedRewards: [],
    isPosted: false,
    postedDate: ''
  });

  const [editingBank, setEditingBank] = useState(null);
  const [newBankName, setNewBankName] = useState('');
  const [editingCardKey, setEditingCardKey] = useState(null); 
  const [cardForm, setCardForm] = useState({ name: '', billing: '', limit: '', rewardCycle: 'calendar', rewards: [], iconName: 'CreditCard', color: 'bg-gray-100 text-gray-600' });
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [webhookUrl, setWebhookUrl] = useState('');
  const [isTestingWebhook, setIsTestingWebhook] = useState(false);
  const [importStatus, setImportStatus] = useState('');
  const fileInputRef = useRef(null);
  const [expenseToDelete, setExpenseToDelete] = useState(null);
  const [sysMessage, setSysMessage] = useState(null);

  useEffect(() => {
    try {
      let viewport = document.querySelector("meta[name=viewport]");
      if (!viewport) { viewport = document.createElement("meta"); viewport.name = "viewport"; document.head.appendChild(viewport); }
      if (!viewport.content.includes("viewport-fit=cover")) viewport.content = "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover";
      let appleStatusBar = document.querySelector("meta[name=apple-mobile-web-app-status-bar-style]");
      if (!appleStatusBar) { appleStatusBar = document.createElement("meta"); appleStatusBar.name = "apple-mobile-web-app-status-bar-style"; appleStatusBar.content = "black-translucent"; document.head.appendChild(appleStatusBar); }
    } catch (e) {}
  }, []);

  const sortedBankNames = useMemo(() => {
    return Object.keys(bankCards).sort((a, b) => {
      if (a === '現金') return -1; if (b === '現金') return 1;
      const getMinDay = (bName) => { const cards = bankCards[bName] || []; if (cards.length === 0) return 999; return Math.min(...cards.map(c => extractBillingDay(c.billing))); };
      const dayA = getMinDay(a); const dayB = getMinDay(b);
      if (dayA !== dayB) return dayA - dayB; return a.localeCompare(b);
    });
  }, [bankCards]);

  // Auth 機制
  useEffect(() => {
    if (!auth) return;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          try { await signInWithCustomToken(auth, __initial_auth_token); } catch (tokenErr) { await signInAnonymously(auth); }
        } else { await signInAnonymously(auth); }
      } catch (err) { console.warn("登入初始化失敗:", err); } 
    };

    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser); 
      setIsLoading(false); 
    });
    return () => unsubscribe();
  }, []);

  const handleAuthSubmit = async (e, isRegistering) => {
    e.preventDefault(); 
    if (!authEmail || !authPassword) return;
    setAuthError(''); 
    setIsLoading(true);
    
    try {
      if (isRegistering) {
        if (auth.currentUser && auth.currentUser.isAnonymous) {
          const credential = EmailAuthProvider.credential(authEmail, authPassword);
          await linkWithCredential(auth.currentUser, credential);
          setSysMessage({ type: 'alert', title: '成功', text: '註冊並綁定成功！\n您原本的訪客資料已成功過戶至此 Email 帳號。' });
        } else {
          await createUserWithEmailAndPassword(auth, authEmail, authPassword);
          setSysMessage({ type: 'alert', title: '成功', text: '註冊成功！' });
        }
      } else {
        await signInWithEmailAndPassword(auth, authEmail, authPassword);
        setSysMessage({ type: 'alert', title: '成功', text: '登入成功！已為您載入雲端資料。' });
      }
      setAuthEmail(''); 
      setAuthPassword('');
    } catch (error) {
      console.error("Auth error:", error);
      if (error.code === 'auth/credential-already-in-use' || error.code === 'auth/email-already-in-use') {
        setAuthError('此信箱已被註冊過囉！如果您曾註冊過，請直接點擊左邊的「登入帳號」。');
      } else {
        setAuthError('帳號或密碼錯誤，請確認輸入是否正確。密碼需至少6位數。');
      }
    } finally { 
      setIsLoading(false); 
    }
  };

  const handleLogout = async () => {
    setSysMessage({
      type: 'confirm',
      title: '確定要登出嗎？',
      text: '將會切換回空白的訪客模式。\n(若您剛才誤按登入導致資料消失，登出通常能找回舊資料)',
      onConfirm: async () => {
        await signOut(auth); 
        await signInAnonymously(auth);
        setExpenses([]); setCategories(DEFAULT_CATEGORIES); setBankCards(DEFAULT_BANK_CARDS); setWebhookUrl(''); setActiveTab('list');
      }
    });
  };

  useEffect(() => {
    if (!user || !db) return;
    const loadSettings = async () => {
      try {
        const docSnap = await getDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'userConfig'));
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.categories) {
            // 自動將舊版預設的分類圖示升級為更貼近的圖示（若使用者未自行更換過）
            const upgradedCategories = data.categories.map(cat => {
              if (cat.name === '購物' && cat.iconName === 'Shirt') return { ...cat, iconName: 'ShoppingBag' };
              if (cat.name === '保健品' && cat.iconName === 'BookOpen') return { ...cat, iconName: 'Pill' };
              if (cat.name === '醫療' && cat.iconName === 'BookOpen') return { ...cat, iconName: 'Stethoscope' };
              if (cat.name === '運動' && cat.iconName === 'BookOpen') return { ...cat, iconName: 'Dumbbell' };
              return cat;
            });
            setCategories(upgradedCategories);
          }
          if (data.webhookUrl) setWebhookUrl(data.webhookUrl);
          if (data.bankCards) {
             const migratedBanks = {};
             Object.keys(data.bankCards).forEach(bankName => {
               migratedBanks[bankName] = data.bankCards[bankName].map(card => {
                 const defaultCard = (DEFAULT_BANK_CARDS[bankName] || []).find(c => c.name === card.name);
                 let newRewards = card.rewards;
                 if (!newRewards || (Array.isArray(newRewards) && newRewards.length === 0 && card.rewardType && card.rewardType !== 'none')) {
                   newRewards = [];
                   if (card.rewardType === 'cashback') {
                     if (card.domesticRate) newRewards.push({ id: `r1_${Date.now()}`, name: '國內基本', type: 'cashback', rate: card.domesticRate, limit: card.domesticMax || null });
                     if (card.overseasRate) newRewards.push({ id: `r2_${Date.now()}`, name: '國外消費', type: 'cashback', rate: card.overseasRate, limit: card.overseasMax || null });
                     if (card.bonusRate) newRewards.push({ id: `r3_${Date.now()}`, name: '加碼', type: 'cashback', rate: card.bonusRate, limit: card.bonusMax || null });
                   } else if (card.rewardType === 'points') {
                     if (card.pointEarn) newRewards.push({ id: `p1_${Date.now()}`, name: '基本點數', type: 'points', spend: card.pointSpend || 1, earn: card.pointEarn, unit: card.pointName || '點', limit: card.pointMax || null });
                     if (card.pointBonusEarn) newRewards.push({ id: `p2_${Date.now()}`, name: '加碼點數', type: 'points', spend: card.pointSpend || 1, earn: card.pointBonusEarn, unit: card.pointName || '點', limit: card.pointBonusMax || null });
                   }
                   if (newRewards.length === 0 && defaultCard && defaultCard.rewards) newRewards = defaultCard.rewards;
                 }
                 return { ...card, rewards: newRewards, iconName: card.iconName || defaultCard?.iconName || 'CreditCard', color: card.color || defaultCard?.color || 'bg-gray-100 text-gray-600', rewardCycle: card.rewardCycle || defaultCard?.rewardCycle || 'calendar', limit: card.limit !== undefined ? card.limit : (defaultCard?.limit || null) };
               });
             });
             setBankCards(migratedBanks);
          }
        }
        setSettingsLoaded(true);
      } catch (error) { setSettingsLoaded(true); }
    };
    loadSettings();

    const unsubscribe = onSnapshot(collection(db, 'artifacts', appId, 'users', user.uid, 'expenses'), (snapshot) => {
      const data = [];
      snapshot.forEach(doc => data.push({ id: doc.id, ...doc.data() }));
      data.sort((a, b) => {
        const dateDiff = new Date(b.date) - new Date(a.date);
        if (dateDiff !== 0) return dateDiff;
        return (b.createdAt ? new Date(b.createdAt).getTime() : 0) - (a.createdAt ? new Date(a.createdAt).getTime() : 0);
      });
      setExpenses(data);
    }, (error) => {
      console.warn("資料庫讀取遭拒，請至 Firebase 設定 Rules 權限:", error);
    });
    return () => unsubscribe();
  }, [user]);

  const saveSettingsToCloud = async (newCategories, newBankCards) => {
    if (!user || !db) return;
    try {
      await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'userConfig'), { categories: newCategories, bankCards: newBankCards, updatedAt: new Date().toISOString() }, { merge: true });
    } catch(e) { console.warn("設定寫入失敗", e); }
  };

  const { filteredExpenses, totalMonth, bankTotals, bankCardTotals, cardTotals, calendarCardTotals, estimatedCashback, estimatedPoints, rewardLimitTracking, bankRewards } = useMemo(() => {
    const filtered = expenses.filter(exp => exp.date.startsWith(currentMonth));
    let total = 0; 
    const calCrdTotals = {};

    filtered.forEach(exp => { 
      total += parseFloat(exp.amount) || 0; 
      calCrdTotals[exp.card] = (calCrdTotals[exp.card] || 0) + (parseFloat(exp.amount) || 0);
    });

    const [viewYear, viewMonth] = currentMonth.split('-').map(Number);
    const bnkTotals = {}; const crdTotals = {}; const bnkCrdTotals = {}; const tracking = []; let finalCashback = 0; const finalPoints = {}; const bRewards = {};

    Object.keys(bankCards).forEach(b => { bRewards[b] = {}; });

    Object.entries(bankCards).forEach(([bankName, cards]) => {
      cards.forEach(cardInfo => {
        let billStartStr, billEndStr;
        if (cardInfo.billing !== '無') {
          const cycleInfo = getBillingCycleDates(viewYear, viewMonth, cardInfo.billing);
          if (cycleInfo) {
            billStartStr = cycleInfo.startStr;
            billEndStr = cycleInfo.endStr;
          } else {
            billStartStr = `${viewYear}-${String(viewMonth).padStart(2, '0')}-01`;
            billEndStr = `${viewYear}-${String(viewMonth).padStart(2, '0')}-${new Date(viewYear, viewMonth, 0).getDate()}`;
          }
        } else {
          billStartStr = `${viewYear}-${String(viewMonth).padStart(2, '0')}-01`;
          billEndStr = `${viewYear}-${String(viewMonth).padStart(2, '0')}-${new Date(viewYear, viewMonth, 0).getDate()}`;
        }

        const statementExpenses = expenses.filter(exp => {
          if (exp.bank !== bankName || exp.card !== cardInfo.name) return false;
          // 信用卡若標記為「未入帳」，則不計入當期已入帳對帳單
          if (exp.bank !== '現金' && exp.isPosted === false) return false;
          // 優先使用「入帳日」判斷所屬結帳區間（若舊資料無入帳日則回退使用消費日期）
          const effectiveDate = (exp.bank !== '現金' && exp.postedDate) ? exp.postedDate : exp.date;
          return effectiveDate >= billStartStr && effectiveDate <= billEndStr;
        });

        statementExpenses.forEach(exp => {
          const amt = parseFloat(exp.amount) || 0;
          bnkTotals[bankName] = (bnkTotals[bankName] || 0) + amt; 
          crdTotals[cardInfo.name] = (crdTotals[cardInfo.name] || 0) + amt;
          
          if(!bnkCrdTotals[bankName]) bnkCrdTotals[bankName] = {};
          bnkCrdTotals[bankName][cardInfo.name] = (bnkCrdTotals[bankName][cardInfo.name] || 0) + amt;
        });

        if (!cardInfo.rewards || cardInfo.rewards.length === 0) return;

        cardInfo.rewards.forEach(rule => {
          // 特別處理：王道銀行只有「國內外」回饋採半月兩次計算（當月15日前 -> 16日回饋；16日以後 -> 下月1日回饋）
          if (bankName === '王道' && (rule.name || '').includes('國內外')) {
            let firstHalfSpent = 0;
            let secondHalfSpent = 0;

            statementExpenses.forEach(exp => {
              if (!exp.appliedRewards?.includes(rule.id)) return;
              const amt = parseFloat(exp.amount) || 0;
              const effectiveDate = (exp.bank !== '現金' && exp.postedDate) ? exp.postedDate : exp.date;
              const dayOfMonth = parseInt((effectiveDate || '').slice(8, 10), 10) || 1;
              if (dayOfMonth <= 15) {
                firstHalfSpent += amt;
              } else {
                secondHalfSpent += amt;
              }
            });

            const pushOBankReward = (spentAmt, creditingLabel) => {
              if (spentAmt <= 0) return;
              if (rule.type === 'cashback') {
                const earnCash = spentAmt * ((parseFloat(rule.rate) || 0) / 100);
                finalCashback += earnCash;
                const key = `${creditingLabel}_cashback_${rule.name}`;
                if (!bRewards[bankName][key]) {
                  bRewards[bankName][key] = { type: 'cashback', unit: '元', crediting: creditingLabel, name: rule.name, amount: 0 };
                }
                bRewards[bankName][key].amount += earnCash;
              } else if (rule.type === 'points') {
                const earned = Math.floor(spentAmt / (parseFloat(rule.spend) || 1)) * (parseFloat(rule.earn) || 0);
                const unit = rule.unit || '點';
                finalPoints[unit] = (finalPoints[unit] || 0) + earned;
                const key = `${creditingLabel}_points_${unit}_${rule.name}`;
                if (!bRewards[bankName][key]) {
                  bRewards[bankName][key] = { type: 'points', unit, crediting: creditingLabel, name: rule.name, amount: 0 };
                }
                bRewards[bankName][key].amount += earned;
              }
            };

            if (rule.limit) {
              const cappedFirst = Math.min(firstHalfSpent, rule.limit);
              const cappedSecond = Math.min(secondHalfSpent, Math.max(0, rule.limit - cappedFirst));
              pushOBankReward(cappedFirst, '16日回饋');
              pushOBankReward(cappedSecond, '下月1日回饋');
            } else {
              pushOBankReward(firstHalfSpent, '16日回饋');
              pushOBankReward(secondHalfSpent, '下月1日回饋');
            }
            return;
          }

          let cycleSpent = 0;
          statementExpenses.forEach(exp => {
            if (exp.appliedRewards?.includes(rule.id)) cycleSpent += (parseFloat(exp.amount) || 0);
          });
          
          let cappedSpent = rule.limit ? Math.min(cycleSpent, rule.limit) : cycleSpent;

          if (cappedSpent > 0) {
            const creditingRaw = rule.crediting || '當期';
            const crediting = { current: '當期', next: '次月', other: '累積' }[creditingRaw] || creditingRaw;
            
            if (rule.type === 'cashback') {
              const earnCash = cappedSpent * ((parseFloat(rule.rate) || 0) / 100);
              finalCashback += earnCash; 
              
              const key = `${crediting}_cashback_${rule.name}`;
              if (!bRewards[bankName][key]) bRewards[bankName][key] = { type: 'cashback', unit: '元', crediting, name: rule.name, amount: 0 };
              bRewards[bankName][key].amount += earnCash;
            } else if (rule.type === 'points') {
              let earned = Math.floor(cappedSpent / (parseFloat(rule.spend) || 1)) * (parseFloat(rule.earn) || 0);
              let unit = rule.unit || '點';
              finalPoints[unit] = (finalPoints[unit] || 0) + earned;
              
              const key = `${crediting}_points_${unit}_${rule.name}`;
              if (!bRewards[bankName][key]) bRewards[bankName][key] = { type: 'points', unit, crediting, name: rule.name, amount: 0 };
              bRewards[bankName][key].amount += earned;
            }
          }
        });

        let rewardStartStr, rewardEndStr, label;
        if (cardInfo.rewardCycle === 'billing' && cardInfo.billing !== '無') {
          rewardStartStr = billStartStr; 
          rewardEndStr = billEndStr; 
          const cycleInfo = getBillingCycleDates(viewYear, viewMonth, cardInfo.billing);
          label = cycleInfo ? `結帳週期 (${cycleInfo.cycleLabel})` : '結帳週期';
        } else {
          rewardStartStr = `${viewYear}-${String(viewMonth).padStart(2, '0')}-01`; 
          rewardEndStr = `${viewYear}-${String(viewMonth).padStart(2, '0')}-${new Date(viewYear, viewMonth, 0).getDate()}`; 
          label = '月曆月';
        }

        cardInfo.rewards.forEach(rule => {
          let trackSpent = 0;
          expenses.forEach(exp => {
            if (exp.bank !== bankName || exp.card !== cardInfo.name) return;
            if (exp.bank !== '現金' && exp.isPosted === false) return;
            // 若為結帳週期計算則依入帳日，月曆月則依消費日
            const targetDate = (cardInfo.rewardCycle === 'billing' && cardInfo.billing !== '無' && exp.postedDate)
              ? exp.postedDate
              : exp.date;
            if (targetDate >= rewardStartStr && targetDate <= rewardEndStr && exp.appliedRewards?.includes(rule.id)) {
              trackSpent += (parseFloat(exp.amount) || 0);
            }
          });
          
          if (trackSpent > 0) {
            let rateText = rule.type === 'cashback' ? `${rule.rate}%` : `滿${rule.spend}送${rule.earn}${rule.unit}`;
            tracking.push({ cardName: cardInfo.name, ruleName: rule.name, spent: trackSpent, limit: rule.limit, cycleLabel: label, rateText });
          }
        });
      });
    });

    filtered.forEach(exp => {
      const cardInfo = (bankCards[exp.bank] || []).find(c => c.name === exp.card);
      if (!cardInfo) {
        const amt = parseFloat(exp.amount) || 0;
        bnkTotals[exp.bank] = (bnkTotals[exp.bank] || 0) + amt; 
        crdTotals[exp.card] = (crdTotals[exp.card] || 0) + amt;
        
        if(!bnkCrdTotals[exp.bank]) bnkCrdTotals[exp.bank] = {};
        bnkCrdTotals[exp.bank][exp.card] = (bnkCrdTotals[exp.bank][exp.card] || 0) + amt;
      }
    });

    return { 
      filteredExpenses: filtered, totalMonth: total, 
      bankTotals: Object.entries(bnkTotals).sort((a, b) => {
        if (a[0] === '現金') return -1; if (b[0] === '現金') return 1;
        const dayA = extractBillingDay(bankCards[a[0]]?.[0]?.billing);
        const dayB = extractBillingDay(bankCards[b[0]]?.[0]?.billing);
        if (dayA !== dayB) return dayA - dayB; return b[1] - a[1];
      }).filter(entry => entry[1] > 0 || (bankCards[entry[0]] && bankCards[entry[0]].length > 0)), 
      bankCardTotals: bnkCrdTotals,
      cardTotals: crdTotals,
      calendarCardTotals: calCrdTotals,
      estimatedCashback: Math.round(finalCashback), estimatedPoints: Object.entries(finalPoints).map(([u, p]) => [u, Math.round(p)]),
      rewardLimitTracking: tracking.sort((a, b) => {
        const aRatio = a.limit ? (a.spent / a.limit) : -1;
        const bRatio = b.limit ? (b.spent / b.limit) : -1;
        if (bRatio !== aRatio) return bRatio - aRatio;
        return b.spent - a.spent;
      }),
      bankRewards: bRewards
    };
  }, [expenses, currentMonth, bankCards]);

  // 新增：明細頁面結合關鍵字與入帳狀態篩選
  const displayedExpenses = useMemo(() => {
    return filteredExpenses.filter(exp => {
      const isCreditCard = exp.bank !== '現金';
      const isEffectivelyPosted = isCreditCard && exp.isPosted !== false;
      
      // 1. 入帳狀態篩選
      if (postedFilter === 'posted') {
        if (!isEffectivelyPosted) return false;
      } else if (postedFilter === 'unposted') {
        if (!isCreditCard || exp.isPosted !== false) return false;
      }

      // 2. 關鍵字搜尋（僅比對銀行、分類或說明）
      if (searchQuery.trim() !== '') {
        const q = searchQuery.trim().toLowerCase();
        const matchBank = (exp.bank || '').toLowerCase().includes(q);
        const matchCat = (exp.category || '').toLowerCase().includes(q);
        const matchDesc = (exp.description || '').toLowerCase().includes(q);

        return matchBank || matchCat || matchDesc;
      }

      return true;
    });
  }, [filteredExpenses, searchQuery, postedFilter]);

  const displayedTotal = useMemo(() => {
    return displayedExpenses.reduce((sum, exp) => sum + (parseFloat(exp.amount) || 0), 0);
  }, [displayedExpenses]);

  const handleAddCategory = () => {
    const newCat = { id: `cat-${Date.now()}`, name: '新分類', iconName: 'MoreHorizontal', color: COLOR_OPTIONS[Math.floor(Math.random() * COLOR_OPTIONS.length)] };
    const updatedCategories = [...categories, newCat];
    setCategories(updatedCategories); saveSettingsToCloud(updatedCategories, bankCards); setEditingCategory(newCat.id);
  };
  const handleUpdateCategory = (id, field, value) => {
    const updatedCategories = categories.map(c => c.id === id ? { ...c, [field]: value } : c);
    setCategories(updatedCategories); saveSettingsToCloud(updatedCategories, bankCards);
  };
  const handleDeleteCategory = (id) => {
    if (categories.length <= 1) return;
    const updatedCategories = categories.filter(c => c.id !== id);
    setCategories(updatedCategories); saveSettingsToCloud(updatedCategories, bankCards);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    let newFormData = { ...formData, [name]: value };
    if (name === 'date') {
      // 若為信用卡且已入帳，且原本入帳日與舊消費日相同（未手動改過），則自動同步入帳日
      if (formData.bank !== '現金' && formData.isPosted && (!formData.postedDate || formData.postedDate === formData.date)) {
        newFormData.postedDate = value;
      }
    }
    if (name === 'bank' && bankCards[value]) {
      const firstCard = bankCards[value][0];
      newFormData.card = firstCard?.name || ''; 
      newFormData.billingDate = firstCard?.billing || '無';
      newFormData.appliedRewards = (firstCard?.rewards?.length > 0) ? [firstCard.rewards[0].id] : [];
      if (value === '現金') {
        newFormData.isPosted = false;
        newFormData.postedDate = '';
      } else {
        // 信用卡預設為已入帳，入帳日預設為消費日期
        newFormData.isPosted = true;
        newFormData.postedDate = formData.postedDate || formData.date || new Date().toISOString().slice(0, 10);
      }
    }
    if (name === 'card') {
      const cardInfo = bankCards[formData.bank]?.find(c => c.name === value);
      if (cardInfo) { 
        newFormData.billingDate = cardInfo.billing; 
        newFormData.appliedRewards = (cardInfo.rewards?.length > 0) ? [cardInfo.rewards[0].id] : []; 
      }
    }
    setFormData(newFormData);
  };

  // 新增：切換是否入帳
  const handleTogglePostedInForm = (checked) => {
    setFormData(prev => ({
      ...prev,
      isPosted: checked,
      postedDate: checked ? (prev.postedDate || prev.date || new Date().toISOString().slice(0, 10)) : ''
    }));
  };

  // 新增：在明細列表快速切換入帳狀態
  const handleQuickTogglePosted = async (e, expense) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user || !db || expense.bank === '現金') return;
    const currentPosted = expense.isPosted !== false;
    const nextPosted = !currentPosted;
    const nextDate = nextPosted ? (expense.postedDate || expense.date || new Date().toISOString().slice(0, 10)) : '';
    try {
      const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'expenses', expense.id);
      await updateDoc(docRef, {
        isPosted: nextPosted,
        postedDate: nextDate,
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error("更新入帳狀態失敗:", error);
    }
  };

  const toggleRewardRule = (ruleId) => {
    setFormData(prev => {
      const current = prev.appliedRewards || [];
      return { ...prev, appliedRewards: current.includes(ruleId) ? current.filter(id => id !== ruleId) : [...current, ruleId] };
    });
  };

  const openExpenseModal = (expenseToEdit = null) => {
    if (expenseToEdit) {
      setEditingExpenseId(expenseToEdit.id);
      const isCreditCard = (expenseToEdit.bank || '現金') !== '現金';
      const resolvedIsPosted = isCreditCard ? (expenseToEdit.isPosted !== undefined ? Boolean(expenseToEdit.isPosted) : true) : false;
      setFormData({
        date: expenseToEdit.date || new Date().toISOString().slice(0, 10), 
        category: expenseToEdit.category || '餐飲',
        amount: expenseToEdit.amount || '', 
        description: expenseToEdit.description || '',
        bank: expenseToEdit.bank || '現金', 
        card: expenseToEdit.card || '現金',
        billingDate: expenseToEdit.billingDate || '無', 
        appliedRewards: expenseToEdit.appliedRewards || [],
        isPosted: resolvedIsPosted,
        postedDate: resolvedIsPosted ? (expenseToEdit.postedDate || expenseToEdit.date || '') : ''
      });
    } else {
      setEditingExpenseId(null);
      const todayStr = new Date().toISOString().slice(0, 10);
      setFormData(prev => {
        const isCreditCard = prev.bank !== '現金';
        return { 
          ...prev, 
          date: todayStr, 
          amount: '', 
          description: '',
          isPosted: isCreditCard,
          postedDate: isCreditCard ? todayStr : ''
        };
      });
    }
    setIsModalOpen(true);
  };

  const handleSaveExpense = async (e) => {
    e.preventDefault();
    if (!user || !formData.amount || !formData.description) return;
    try {
      const isCreditCard = formData.bank !== '現金';
      const expenseData = { 
        ...formData, 
        amount: parseFloat(formData.amount),
        isPosted: isCreditCard ? Boolean(formData.isPosted) : false,
        postedDate: (isCreditCard && formData.isPosted) ? (formData.postedDate || formData.date || new Date().toISOString().slice(0, 10)) : '',
        updatedAt: new Date().toISOString() 
      };
      if (editingExpenseId) {
        const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'expenses', editingExpenseId);
        await updateDoc(docRef, expenseData);
      } else {
        expenseData.createdAt = new Date().toISOString();
        await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'expenses'), expenseData);
        if (webhookUrl && webhookUrl.trim().startsWith('http')) {
          try {
            const cardInfo = (bankCards[expenseData.bank] || []).find(c => c.name === expenseData.card);
            let rewardTexts = [];
            if (cardInfo && cardInfo.rewards && expenseData.appliedRewards) {
              cardInfo.rewards.forEach(r => {
                if (expenseData.appliedRewards.includes(r.id)) rewardTexts.push(r.type === 'cashback' ? `${r.name} ${r.rate}%` : `${r.name} ${r.earn}${r.unit}`);
              });
            }
            const payload = {
              date: expenseData.date, category: expenseData.category, description: expenseData.description,
              amount: expenseData.amount, bank: expenseData.bank, card: expenseData.card, billingDate: expenseData.billingDate,
              isPosted: expenseData.isPosted, postedDate: expenseData.postedDate,
              rewardDetails: rewardTexts.length > 0 ? rewardTexts.join('、') : '無'
            };
            fetch(webhookUrl.trim(), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }).catch(err => { console.error('Webhook Error:', err); });
          } catch (err) {}
        }
      }
      setIsModalOpen(false); setEditingExpenseId(null);
    } catch (error) { console.error("Error saving expense: ", error); }
  };

  const executeDelete = async (id) => { 
    if (!user) return; 
    try {
        const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'expenses', id);
        await deleteDoc(docRef); setExpenseToDelete(null); 
    } catch (error) { console.error("Error deleting document: ", error); }
  };

  const getCategoryStyle = (catName) => {
    const cat = categories.find(c => c.name === catName) || categories[categories.length - 1] || DEFAULT_CATEGORIES[6];
    return { Icon: ICON_MAP[cat.iconName] || MoreHorizontal, color: cat.color };
  };

  const openCardForm = (bankName, cardData, index) => {
    setEditingCardKey(index === -1 ? `new-${bankName}` : `${bankName}-${index}`);
    setCardForm({
      name: cardData?.name || '', billing: cardData?.billing || '無', limit: cardData?.limit || '',
      rewardCycle: cardData?.rewardCycle || 'calendar', rewards: cardData?.rewards || [],
      iconName: cardData?.iconName || 'CreditCard', color: cardData?.color || 'bg-gray-100 text-gray-600'
    });
  };

  const addRewardRuleToForm = (type) => {
    const newRule = type === 'cashback' 
      ? { id: `rule-${Date.now()}`, name: '', type: 'cashback', rate: '', limit: '', crediting: '當期' } 
      : { id: `rule-${Date.now()}`, name: '', type: 'points', spend: '', earn: '', unit: '點', limit: '', crediting: '累積' };
    setCardForm(prev => ({ ...prev, rewards: [...prev.rewards, newRule] }));
  };
  const updateRewardRuleInForm = (idx, field, value) => {
    const newRewards = [...cardForm.rewards]; newRewards[idx][field] = value; setCardForm(prev => ({ ...prev, rewards: newRewards }));
  };
  const removeRewardRuleFromForm = (idx) => {
    const newRewards = [...cardForm.rewards]; newRewards.splice(idx, 1); setCardForm(prev => ({ ...prev, rewards: newRewards }));
  };

  const saveCardForm = (bankName, index) => {
    if (!cardForm.name.trim()) return;
    const valOrNull = (val) => val ? parseFloat(val) : null;
    const cleanRewards = cardForm.rewards.map(r => ({
      id: r.id, name: r.name.trim() || '未命名', type: r.type, limit: valOrNull(r.limit), crediting: (r.crediting || '當期').trim(),
      ...(r.type === 'cashback' ? { rate: valOrNull(r.rate) || 0 } : { spend: valOrNull(r.spend) || 1, earn: valOrNull(r.earn) || 0, unit: (r.unit || '').trim() || '點' })
    }));
    const cardData = { 
      name: cardForm.name.trim(), billing: (cardForm.billing || '').trim() || '無', limit: valOrNull(cardForm.limit), rewardCycle: cardForm.rewardCycle, rewards: cleanRewards,
      iconName: cardForm.iconName || 'CreditCard', color: cardForm.color || 'bg-gray-100 text-gray-600'
    };
    const updated = { ...bankCards };
    if (!updated[bankName]) updated[bankName] = [];
    if (index === -1) updated[bankName].push(cardData); else updated[bankName][index] = cardData;
    setBankCards(updated); saveSettingsToCloud(categories, updated); setEditingCardKey(null);
  };

  const handleJumpToCurrentMonth = () => {
    const today = new Date(); setCurrentMonth(`${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`);
  };

  const handlePickerSave = (selectedIcon, selectedColor) => {
    if (pickerConfig.type === 'category') {
      const newCats = categories.map(c => c.id === pickerConfig.id ? { ...c, iconName: selectedIcon, color: selectedColor } : c);
      setCategories(newCats); saveSettingsToCloud(newCats, bankCards);
    } else if (pickerConfig.type === 'cardForm') {
      setCardForm({ ...cardForm, iconName: selectedIcon, color: selectedColor });
    }
    setPickerConfig(null);
  };

  const handleExportCSV = () => {
    const headers = ['日期', '分類', '項目說明', '金額', '銀行', '卡別', '結帳日', '是否入帳', '入帳日', '回饋項目'];
    const csvContent = [
      headers.join(','),
      ...expenses.map(e => {
        let rTexts = []; const cInfo = (bankCards[e.bank] || []).find(c => c.name === e.card);
        if (cInfo && cInfo.rewards && e.appliedRewards) { cInfo.rewards.forEach(r => { if (e.appliedRewards.includes(r.id)) { rTexts.push(r.type === 'cashback' ? `${r.name} ${r.rate}%` : `${r.name} ${r.earn}${r.unit}`); } }); }
        const postedStatus = e.bank === '現金' ? '現金' : (e.isPosted ? '是' : '否');
        return [ e.date, e.category, `"${(e.description || '').replace(/"/g, '""')}"`, e.amount, e.bank, e.card, e.billingDate, postedStatus, e.postedDate || '', `"${rTexts.join('、')}"` ].join(',')
      })
    ].join('\n');
    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' }); 
    const url = URL.createObjectURL(blob); const link = document.createElement('a');
    link.setAttribute('href', url); link.setAttribute('download', `記帳資料_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
  };

  const handleImportCSV = async (event) => {
    const file = event.target.files[0];
    if (!file || !user) return;
    setImportStatus('匯入中...');
    const reader = new FileReader();
    reader.onload = async (e) => {
      const text = e.target.result; const rows = text.split('\n').filter(row => row.trim() !== '');
      if (rows.length <= 1) { setImportStatus('檔案中沒有資料行！'); return; }
      let successCount = 0; let errorCount = 0; let skippedCount = 0; 
      const existingSignatures = new Set( expenses.map(exp => `${exp.date}-${exp.category}-${exp.description}-${exp.amount}-${exp.bank}-${exp.card}`) );

      for (let i = 1; i < rows.length; i++) {
        const row = rows[i]; const cols = row.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(col => col.replace(/^"|"$/g, '').trim());
        if (cols.length >= 4) {
          const dateStr = cols[0]; const amount = parseFloat(cols[3]);
          let parsedDate = new Date();
          if (dateStr.includes('/')) {
             const parts = dateStr.split('/');
             if(parts[0].length === 4) parsedDate = new Date(parts[0], parts[1]-1, parts[2]);
             else if (parts.length === 2) parsedDate = new Date(new Date().getFullYear(), parts[0]-1, parts[1]);
          } else if (dateStr.includes('-')) { parsedDate = new Date(dateStr); }

          if (!isNaN(amount) && amount > 0) {
            const dateFmt = parsedDate.toISOString().slice(0, 10);
            const categoryFmt = cols[1] || '其他'; const descFmt = cols[2] || '未命名項目'; const bankFmt = cols[4] || '現金'; const cardFmt = cols[5] || '現金';
            const signature = `${dateFmt}-${categoryFmt}-${descFmt}-${amount}-${bankFmt}-${cardFmt}`;

            if (existingSignatures.has(signature)) { skippedCount++; continue; }
            try {
              const isPostedImport = cols[7] === '是' || cols[7] === 'true';
              const postedDateImport = isPostedImport ? (cols[8] || '') : '';
              const expenseData = { 
                date: dateFmt, category: categoryFmt, description: descFmt, amount: amount, 
                bank: bankFmt, card: cardFmt, billingDate: cols[6] || '無', 
                isPosted: bankFmt !== '現金' ? isPostedImport : false,
                postedDate: bankFmt !== '現金' ? postedDateImport : '',
                appliedRewards: [], createdAt: new Date().toISOString() 
              };
              await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'expenses'), expenseData);
              existingSignatures.add(signature); successCount++;
            } catch (err) { errorCount++; }
          } else { errorCount++; }
        } else { errorCount++; }
      }
      setImportStatus(`匯入完成！新增：${successCount}，重複略過：${skippedCount}，失敗：${errorCount}。`);
      if(fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  if (isLoading && !user) return <div className="fixed inset-0 flex items-center justify-center bg-gray-50 text-emerald-600"><GlobalStyles /><Loader2 className="animate-spin mr-2" size={20} /> 載入中...</div>;

  if (!user) {
    return (
      <div className="fixed inset-0 bg-white md:bg-gray-200 flex justify-center items-center font-sans p-4" style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))', paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}>
        <GlobalStyles />
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8 space-y-6 overflow-y-auto max-h-full">
          <div className="text-center">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4"><Wallet size={32} /></div>
            <h1 className="text-2xl font-bold text-gray-800">雲端記帳小幫手</h1>
            <p className="text-sm text-gray-500 mt-2">Create by Cy</p>
          </div>
          {authError && <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm text-center border border-red-200">{authError}</div>}
          <form onSubmit={(e) => handleAuthSubmit(e, false)} className="space-y-4">
            <div>
              <label className="text-sm font-bold text-gray-700 block mb-1">電子郵件 Email</label>
              <input type="email" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} required className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition" placeholder="your@email.com"/>
            </div>
            <div>
              <label className="text-sm font-bold text-gray-700 block mb-1">密碼 Password</label>
              <input type="password" value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} required className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition" placeholder="請輸入至少6位數密碼"/>
            </div>
            <div className="flex gap-2 pt-2">
               <button type="button" onClick={(e) => handleAuthSubmit(e, false)} disabled={!authEmail || !authPassword} className="flex-1 bg-indigo-100 text-indigo-700 py-3 rounded-xl text-sm font-bold hover:bg-indigo-200 transition disabled:opacity-50">登入帳號</button>
               <button type="button" onClick={(e) => handleAuthSubmit(e, true)} disabled={!authEmail || !authPassword} className="flex-1 bg-indigo-600 text-white py-3 rounded-xl text-sm font-bold hover:bg-indigo-700 transition disabled:opacity-50">註冊並綁定</button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (isLoading || !settingsLoaded) return <div className="fixed inset-0 flex items-center justify-center bg-gray-50 text-emerald-600 relative overflow-hidden"><GlobalStyles /><Loader2 className="animate-spin mr-2" size={20} /> 讀取資料中...</div>;

  return (
    <div className="fixed inset-0 bg-white md:bg-gray-200 flex justify-center font-sans overflow-hidden">
      <GlobalStyles />
      
      {/* 最大容器：Header -> Main(Scroll) -> Footer */}
      <div className="w-full max-w-md bg-gray-50 relative flex flex-col h-full shadow-2xl overflow-hidden">
        
        {/* ========================================== */}
        {/* [固定] 頂部標題 Header */}
        {/* ========================================== */}
        {activeTab !== 'settings' ? (
          <header 
            className="bg-emerald-600 text-white pb-3 px-5 rounded-b-[2rem] shadow-md z-10 shrink-0"
            style={{ paddingTop: 'max(0.5rem, env(safe-area-inset-top, 20px))' }}
          >
            <div className="flex items-center justify-between bg-emerald-700/50 rounded-2xl p-1 mb-3 mt-1">
              <button onClick={() => { const [y, m] = currentMonth.split('-').map(Number); setCurrentMonth(`${new Date(y, m - 2, 1).getFullYear()}-${String(new Date(y, m - 2, 1).getMonth() + 1).padStart(2, '0')}`); }} className="p-2 hover:bg-emerald-800 rounded-xl transition"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg></button>
              <div className="font-semibold text-lg flex items-center gap-2 cursor-pointer hover:text-emerald-200 transition" onClick={handleJumpToCurrentMonth}>
                <Calendar size={18} />{currentMonth.replace('-', '年')}月
              </div>
              <button onClick={() => { const [y, m] = currentMonth.split('-').map(Number); setCurrentMonth(`${new Date(y, m, 1).getFullYear()}-${String(new Date(y, m, 1).getMonth() + 1).padStart(2, '0')}`); }} className="p-2 hover:bg-emerald-800 rounded-xl transition"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg></button>
            </div>
            <div className="text-center">
              <p className="text-emerald-100 text-sm mb-0.5">本月總支出</p>
              <p className="text-4xl font-bold font-mono"><span className="text-xl mr-1">$</span>{totalMonth.toLocaleString()}</p>
            </div>
          </header>
        ) : (
          <header 
            className="bg-gray-50 pb-3 px-6 z-10 shrink-0 border-b border-gray-200 shadow-sm"
            style={{ paddingTop: 'max(0.5rem, env(safe-area-inset-top, 20px))' }}
          >
            <div className="flex justify-between items-center px-2 mt-1">
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><Settings size={28} className="text-emerald-600" /> 系統設定</h2>
              <span className="text-[10px] text-emerald-700 bg-emerald-100 font-bold px-2.5 py-1 rounded-full shadow-sm border border-emerald-200 tracking-wider">v1.4.0</span>
            </div>
          </header>
        )}

        {/* [獨立滑動] 中間內容區塊 */}
        <main 
          className="flex-1 overflow-y-auto overflow-x-hidden w-full p-4 custom-scrollbar z-0 relative"
          style={{ paddingBottom: 'calc(6rem + env(safe-area-inset-bottom, 0px))' }}
        >
          
          {/* == 明細頁 == */}
          {activeTab === 'list' && (
            <div className="space-y-3">
              {/* 搜尋與狀態篩選列 */}
              <div className="bg-white p-2.5 rounded-2xl shadow-sm border border-gray-100 space-y-2">
                <div className="relative flex items-center">
                  <Search size={16} className="absolute left-3 text-gray-400 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="搜尋銀行、分類或項目說明..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-9 pr-8 py-2 text-sm outline-none focus:border-emerald-500 focus:bg-white transition"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 text-gray-400 hover:text-gray-600 p-0.5 rounded-full"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPostedFilter('all')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${postedFilter === 'all' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                    >
                      全部 ({filteredExpenses.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setPostedFilter('unposted')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${postedFilter === 'unposted' ? 'bg-amber-500 text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                    >
                      未入帳
                    </button>
                    <button
                      type="button"
                      onClick={() => setPostedFilter('posted')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${postedFilter === 'posted' ? 'bg-blue-600 text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                    >
                      已入帳
                    </button>
                  </div>

                  {(searchQuery || postedFilter !== 'all') && (
                    <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg">
                      小計 ${displayedTotal.toLocaleString()}
                    </span>
                  )}
                </div>
              </div>

              {filteredExpenses.length === 0 ? (
                <div className="text-center text-gray-400 mt-20 flex flex-col items-center">
                  <List size={48} className="mb-4 opacity-50" />
                  <p>這個月還沒有任何紀錄喔！</p>
                </div>
              ) : displayedExpenses.length === 0 ? (
                <div className="text-center text-gray-400 mt-16 flex flex-col items-center">
                  <Search size={42} className="mb-3 opacity-40" />
                  <p className="text-sm font-medium">找不到符合條件的消費明細</p>
                  <button
                    type="button"
                    onClick={() => { setSearchQuery(''); setPostedFilter('all'); }}
                    className="mt-3 text-xs text-emerald-600 font-bold bg-emerald-50 px-3 py-1.5 rounded-xl hover:bg-emerald-100 transition"
                  >
                    清除搜尋與篩選
                  </button>
                </div>
              ) : (
                displayedExpenses.map(expense => {
                  const { Icon, color } = getCategoryStyle(expense.category);
                  const cardInfo = (bankCards[expense.bank] || []).find(c => c.name === expense.card);
                  const isCreditCard = expense.bank !== '現金';
                  
                  const appliedBadges = [];
                  if (cardInfo && cardInfo.rewards && expense.appliedRewards) {
                     cardInfo.rewards.forEach(r => {
                        if ((expense.appliedRewards || []).includes(r.id)) {
                           if (r.type === 'cashback') appliedBadges.push(`${r.name} ${r.rate}%`);
                           if (r.type === 'points') appliedBadges.push(`${r.name} ${r.earn}${r.unit}`);
                        }
                     });
                  }

                  const CardIcon = ICON_MAP[cardInfo?.iconName] || CreditCard;
                  const cardTextColor = cardInfo?.color?.split(' ').find(c => c.startsWith('text-')) || 'text-gray-500';

                  return (
                    <div 
                      key={expense.id} 
                      onClick={() => openExpenseModal(expense)}
                      className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-3 transition hover:border-emerald-300 active:scale-[0.99] cursor-pointer relative"
                    >
                      <div className="flex flex-col items-center justify-center shrink-0 w-12 bg-gray-50 h-12 rounded-xl">
                        <span className="text-gray-400 text-[10px] uppercase font-bold leading-none">{expense.date.substring(5, 7)}月</span>
                        <span className="text-emerald-700 text-xl font-black leading-tight mt-0.5">{expense.date.substring(8, 10)}</span>
                      </div>
                      <div className="w-[1px] h-10 bg-gray-100 shrink-0"></div>
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${color}`}><Icon size={20} /></div>
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <p className="font-bold text-gray-800 truncate leading-snug">{expense.description}</p>
                        <div className="flex flex-col gap-1 mt-0.5">
                          <span className="text-[11px] font-medium text-gray-600 flex items-center gap-1">
                            <CardIcon size={12} className={cardTextColor} />
                            <span className="truncate max-w-[140px]">{expense.bank}({expense.card})</span>
                          </span>
                          {appliedBadges.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {appliedBadges.map((badge, idx) => (
                                 <span key={idx} className="bg-orange-100 text-orange-700 px-1.5 py-[1px] rounded text-[9px] whitespace-nowrap font-semibold">{badge}</span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end justify-center shrink-0 ml-1">
                        <span className="font-bold text-lg text-gray-800 font-mono">-${expense.amount}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* == 報表頁 == */}
          {activeTab === 'report' && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100">
                <h3 className="text-gray-500 font-semibold mb-4 flex items-center gap-2"><AlertCircle size={18} />各卡額度與回饋狀態</h3>
                <div className="space-y-5">
                  {(() => {
                    const cardsToTrack = Object.values(bankCards).flat().filter(card => {
                      const hasCreditLimit = card.limit !== null;
                      const hasRewardLimit = rewardLimitTracking.some(t => t.cardName === card.name);
                      const hasRewards = card.rewards && card.rewards.length > 0;
                      return hasCreditLimit || hasRewardLimit || hasRewards;
                    }).sort((a, b) => extractBillingDay(a.billing) - extractBillingDay(b.billing));

                    if (cardsToTrack.length === 0) return <p className="text-sm text-gray-400 text-center py-2">尚無需要追蹤的額度或回饋</p>;

                    const usedCards = []; 
                    cardsToTrack.forEach(card => {
                      const usedInCalendar = calendarCardTotals[card.name] || 0;
                      const usedInStatement = cardTotals[card.name] || 0;
                      const hasTrackingSpent = rewardLimitTracking.some(t => t.cardName === card.name && t.spent > 0);
                      
                      if (usedInCalendar > 0 || usedInStatement > 0 || hasTrackingSpent) usedCards.push(card);
                    });

                    const renderCard = (card) => {
                      const cardTracking = rewardLimitTracking.filter(t => t.cardName === card.name);
                      const hasCreditLimit = card.limit !== null;
                      const usedAmount = cardTotals[card.name] || 0;
                      const CardIcon = ICON_MAP[card.iconName] || CreditCard;
                      const cColor = card.color || 'bg-gray-100 text-gray-600';

                      return (
                        <div key={card.name} className="flex flex-col gap-3 border-b border-gray-100 pb-5 last:border-0 last:pb-0">
                          <div className="flex items-start gap-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1 ${cColor}`}><CardIcon size={14}/></div>
                            <div className="flex-1 space-y-2 min-w-0">
                              <div>
                                <span className="font-bold text-gray-800 text-sm block truncate">
                                  {card.name}
                                  {card.billing && card.billing !== '無' && <span className="text-[10px] text-gray-400 ml-2 font-normal">結帳日: {card.billing}</span>}
                                </span>
                                {card.rewards && card.rewards.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                                    {card.rewards.map((r, i) => (
                                      <span key={i} className={`text-[10px] font-medium px-1.5 py-[1px] rounded border ${r.type === 'cashback' ? 'text-emerald-700 bg-emerald-50 border-emerald-100' : 'text-indigo-700 bg-indigo-50 border-indigo-100'}`}>
                                        {r.name} {r.type === 'cashback' ? `${r.rate}%` : `滿${r.spend}送${r.earn}${r.unit}`}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                              
                              {hasCreditLimit && (
                                <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 mt-1">
                                  <div className="flex justify-between items-center mb-1.5">
                                    <span className="text-[11px] font-bold text-gray-600 flex items-center gap-1">💳 信用額度</span>
                                    <span className="text-[10px] text-gray-500 font-mono">總額 ${card.limit.toLocaleString()}</span>
                                  </div>
                                  <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden mb-1.5">
                                    <div className={`h-1.5 rounded-full transition-all ${card.limit - usedAmount < 0 ? 'bg-red-500' : ((usedAmount/card.limit) > 0.8 ? 'bg-orange-400' : 'bg-emerald-400')}`} style={{ width: `${Math.min(100, (usedAmount / card.limit) * 100)}%` }}></div>
                                  </div>
                                  <div className="flex justify-between items-center text-[10px] font-mono">
                                    <span className="text-gray-600">已刷 ${usedAmount.toLocaleString()}</span>
                                    <span className={card.limit - usedAmount < 0 ? 'text-red-500 font-bold' : 'text-emerald-600 font-bold'}>
                                      剩餘 ${(card.limit - usedAmount).toLocaleString()}
                                    </span>
                                  </div>
                                </div>
                              )}

                              {cardTracking.length > 0 && (
                                <div className="space-y-2 mt-2">
                                  {cardTracking.map((track, idx) => {
                                    const hasLimit = track.limit > 0;
                                    const remaining = hasLimit ? Math.max(0, track.limit - track.spent) : 0;
                                    const percentage = hasLimit ? Math.min(100, Math.round((track.spent / track.limit) * 100)) || 0 : 0;
                                    const isMaxedOut = hasLimit ? track.spent >= track.limit : false;
                                    
                                    return (
                                      <div key={idx} className={`rounded-xl p-3 border ${hasLimit ? 'bg-orange-50/60 border-orange-100/50' : 'bg-blue-50/60 border-blue-100/50'}`}>
                                        <div className="flex justify-between items-start mb-1.5 gap-1">
                                          <div className="min-w-0">
                                            <span className={`font-bold text-[11px] flex items-center gap-1 flex-wrap ${hasLimit ? 'text-orange-800' : 'text-blue-800'}`}>
                                              <span>🎁 {track.ruleName}</span>
                                              <span className={`px-1 rounded font-mono text-[9px] whitespace-nowrap ${hasLimit ? 'bg-orange-200/70 text-orange-700' : 'bg-blue-200/70 text-blue-700'}`}>{track.rateText}</span>
                                            </span>
                                            <span className={`text-[9px] truncate block mt-0.5 ${hasLimit ? 'text-orange-500/80' : 'text-blue-500/80'}`}>{track.cycleLabel}</span>
                                          </div>
                                          <span className={`text-[10px] font-mono shrink-0 pt-0.5 ${hasLimit ? 'text-orange-600/70' : 'text-blue-600/70'}`}>
                                            {hasLimit ? `上限 $${track.limit.toLocaleString()}` : '無上限'}
                                          </span>
                                        </div>
                                        {hasLimit && (
                                          <div className="w-full bg-orange-200/50 rounded-full h-1.5 relative overflow-hidden mb-1.5">
                                            <div className={`h-1.5 rounded-full absolute top-0 left-0 transition-all ${isMaxedOut ? 'bg-red-400' : 'bg-orange-400'}`} style={{ width: `${percentage}%` }}></div>
                                          </div>
                                        )}
                                        <div className="flex justify-between items-center text-[10px] font-mono">
                                          <span className={hasLimit ? 'text-orange-600/80' : 'text-blue-600/80'}>已刷 ${track.spent.toLocaleString()}</span>
                                          <span className={`shrink-0 ${hasLimit ? (isMaxedOut ? 'text-red-500 font-bold' : 'text-orange-600 font-bold') : 'text-blue-600 font-bold'}`}>
                                            {hasLimit ? `剩餘 $${remaining.toLocaleString()}` : '回饋無上限 🚀'}
                                          </span>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    };

                    return (
                      <>
                        {usedCards.length === 0 && <p className="text-sm text-gray-400 text-center py-2">本月尚無刷卡紀錄</p>}
                        {usedCards.map(renderCard)}
                      </>
                    );
                  })()}
                </div>
              </div>

              <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100">
                <h3 className="text-gray-500 font-semibold mb-4 flex items-center gap-2"><CreditCard size={18} />各家銀行卡費總計 (對帳單)</h3>
                <div className="space-y-3">
                  {bankTotals.length === 0 && <p className="text-sm text-gray-400 text-center">尚無資料</p>}
                  {bankTotals.map(([bankName, amount]) => {
                    const firstCard = bankCards[bankName]?.[0];
                    const BankIcon = ICON_MAP[firstCard?.iconName] || CreditCard;
                    const bColor = firstCard?.color || 'bg-gray-100 text-gray-600';
                    const rewards = bankRewards[bankName];
                    const cardsInBank = bankCardTotals[bankName] || {};
                    
                    return (
                      <div key={bankName} className="flex flex-col p-3 bg-gray-50 rounded-xl border border-transparent hover:border-gray-200 transition">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${bColor}`}><BankIcon size={14} /></div>
                            <div className="flex flex-col">
                              <span className="font-bold text-gray-700">{bankName}</span>
                              {firstCard?.billing && firstCard.billing !== '無' && <span className="text-[10px] text-gray-400">結帳日: {firstCard.billing}</span>}
                            </div>
                          </div>
                          <span className="font-mono font-bold text-gray-800 text-lg">${amount.toLocaleString()}</span>
                        </div>
                        
                        {Object.keys(cardsInBank).length > 0 && (
                          <div className="flex flex-col gap-1.5 mt-2 pt-2 border-t border-gray-200/60">
                            {Object.entries(cardsInBank).map(([cName, cAmt]) => {
                              const cInfo = (bankCards[bankName] || []).find(c => c.name === cName);
                              const CIcon = ICON_MAP[cInfo?.iconName] || CreditCard;
                              const cTextColor = cInfo?.color?.split(' ').find(c => c.startsWith('text-')) || 'text-gray-500';
                              return (
                                <div key={cName} className="flex justify-between items-center text-sm pl-1 pr-1">
                                   <div className="flex items-center gap-1.5 text-gray-600">
                                     <CIcon size={12} className={cTextColor} />
                                     <span>{cName}</span>
                                   </div>
                                   <span className="font-mono text-gray-600 text-[13px]">${cAmt.toLocaleString()}</span>
                                </div>
                              )
                            })}
                          </div>
                        )}

                        {Object.keys(rewards || {}).length > 0 && (
                          <div className="flex flex-col gap-2 pt-2 mt-2 border-t border-gray-200/60">
                            <span className="text-[11px] font-bold text-yellow-600 flex items-center gap-1"><Gift size={12} />本期預估賺取:</span>
                            <div className="flex flex-wrap items-center gap-2">
                              {Object.values(rewards).map((r, i) => {
                                const creditingLabel = r.crediting;
                                const colorClass = r.type === 'cashback' ? 'text-emerald-700 bg-emerald-100/50' : 'text-indigo-700 bg-indigo-100/50';
                                return (
                                  <span key={i} className={`text-[11px] font-bold px-1.5 py-0.5 rounded shadow-sm flex items-center gap-1 ${colorClass}`}>
                                    <span className="opacity-60 bg-white/50 px-1 rounded-sm">[{creditingLabel}] {r.name}</span>
                                    {Math.round(r.amount)} {r.unit}
                                  </span>
                                )
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>

            </div>
          )}

          {/* == 設定頁 == */}
          {activeTab === 'settings' && (
            <div className="space-y-6 pt-2 px-2">
              <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100">
                <h3 className="text-gray-700 font-bold flex items-center gap-2 mb-4"><UserCircle size={18} className="text-indigo-500" />帳號與雲端同步</h3>
                {user && !user.isAnonymous ? (
                   <div className="flex flex-col gap-3">
                     <div className="bg-indigo-50 text-indigo-800 p-3 rounded-xl text-sm border border-indigo-100">目前登入帳號：<br/><span className="font-bold text-base">{user.email}</span></div>
                     <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 text-xs mt-1">
                       <p className="text-gray-700 font-bold mb-1 flex items-center gap-1"><Zap size={14} className="text-yellow-500" /> 自動化備份至 Webhook</p>
                       <p className="text-[10px] text-gray-500 mb-2 leading-relaxed">請將 Webhook 網址貼在下方，新增支出時將會自動拋送資料給系統。</p>
                       <div className="flex gap-2">
                         <input type="url" placeholder="https://hook.us1.make.com/..." value={webhookUrl} onChange={(e) => { setWebhookUrl(e.target.value); setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'userConfig'), { webhookUrl: e.target.value }, { merge: true }); }} className="w-full border border-gray-300 rounded px-2 py-2 text-sm outline-none focus:border-emerald-500 focus:bg-white transition bg-gray-50 min-w-0" />
                         <button disabled={isTestingWebhook} onClick={async () => {
                             if (!webhookUrl || !webhookUrl.trim().startsWith('http')) return setSysMessage({ type: 'alert', title: '錯誤', text: "請先輸入有效的 Webhook 網址 (需包含 https://)" });
                             setIsTestingWebhook(true);
                             try {
                               const res = await fetch(webhookUrl.trim(), { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ date: new Date().toISOString().slice(0, 10), amount: 100, description: "Webhook 測試成功！", category: "測試", bank: "測試銀行", card: "測試卡片", rewardDetails: "國內基本 1%" }) });
                               if (res.ok) setSysMessage({ type: 'alert', title: '成功', text: "🚀 測試發送成功！請查看是否有收到資料。" }); else setSysMessage({ type: 'alert', title: '失敗', text: "發送失敗，狀態碼: " + res.status });
                             } catch (e) { setSysMessage({ type: 'alert', title: '錯誤', text: "網路發送錯誤！\n錯誤訊息: " + e.message }); } finally { setIsTestingWebhook(false); }
                           }} 
                           className="bg-emerald-100 text-emerald-700 px-3 rounded text-xs font-bold hover:bg-emerald-200 whitespace-nowrap transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                         > {isTestingWebhook ? '發送中...' : '測試發送'} </button>
                       </div>
                     </div>
                     <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 text-red-500 hover:bg-red-50 px-3 py-3 rounded-xl text-sm font-bold transition border border-red-200 mt-2"><LogOut size={18} /> 登出並切換至訪客模式</button>
                   </div>
                ) : (
                   <div className="space-y-3">
                     <p className="text-xs text-gray-500 mb-2 leading-relaxed">您目前使用的是<strong className="text-gray-700">「免登入訪客模式」</strong>。<br/>若想在其他手機或電腦同步這些資料，請登入您的專屬帳號。</p>
                     {authError && <div className="text-red-600 text-xs bg-red-50 p-2 rounded-lg border border-red-100">{authError}</div>}
                     <div className="space-y-2">
                       <input type="email" placeholder="輸入 Email" value={authEmail} onChange={e=>setAuthEmail(e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-indigo-500 transition"/>
                       <input type="password" placeholder="輸入密碼 (至少6位數)" value={authPassword} onChange={e=>setAuthPassword(e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-indigo-500 transition"/>
                     </div>
                     <div className="flex gap-2 pt-1">
                        <button onClick={(e) => handleAuthSubmit(e, false)} disabled={!authEmail || !authPassword} className="flex-1 bg-indigo-100 text-indigo-700 py-2.5 rounded-xl text-sm font-bold hover:bg-indigo-200 transition disabled:opacity-50">登入帳號</button>
                        <button onClick={(e) => handleAuthSubmit(e, true)} disabled={!authEmail || !authPassword} className="flex-1 bg-indigo-600 text-white py-2.5 rounded-xl text-sm font-bold hover:bg-indigo-700 transition disabled:opacity-50">註冊並綁定</button>
                     </div>
                   </div>
                )}
              </div>

              <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100">
                 <h3 className="text-gray-700 font-bold flex items-center gap-2 mb-4"><List size={18} className="text-blue-500" />資料匯入與備份</h3>
                 <div className="grid grid-cols-2 gap-3 mb-3">
                    <button onClick={handleExportCSV} className="flex flex-col items-center justify-center gap-2 p-3 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl transition border border-blue-200"><Download size={20} /><span className="font-bold text-sm">匯出 CSV 備份</span></button>
                    <label className="flex flex-col items-center justify-center gap-2 p-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl transition border border-emerald-200 cursor-pointer"><Upload size={20} /><span className="font-bold text-sm">從 CSV 匯入</span><input type="file" accept=".csv" ref={fileInputRef} onChange={handleImportCSV} className="hidden" /></label>
                 </div>
                 {importStatus && <div className={`mt-3 p-3 rounded-lg text-sm text-center font-bold shadow-inner ${importStatus.includes('成功') ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-orange-100 text-orange-800'}`}>{importStatus}</div>}
              </div>

              <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-gray-700 font-bold flex items-center gap-2"><PieChart size={18} className="text-emerald-500" />支出分類管理</h3>
                  <button onClick={handleAddCategory} className="text-emerald-600 hover:bg-emerald-50 p-1 rounded-full"><Plus size={20}/></button>
                </div>
                <div className="space-y-3">
                  {categories.map((cat) => {
                    const IconComponent = ICON_MAP[cat.iconName] || MoreHorizontal;
                    const isEditing = editingCategory === cat.id;
                    return (
                      <div key={cat.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-transparent hover:border-gray-200">
                        {isEditing ? (
                          <button type="button" onClick={() => setPickerConfig({ type: 'category', id: cat.id, iconName: cat.iconName, color: cat.color })} className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm border border-dashed border-gray-400 hover:scale-105 transition ${cat.color}`} title="點擊更換圖示與顏色"><IconComponent size={20} /></button>
                        ) : (<div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${cat.color}`}><IconComponent size={20} /></div>)}
                        
                        {isEditing ? (
                          <div className="flex-1 flex gap-2 items-center min-w-0">
                            <input type="text" value={cat.name ?? ''} onChange={(e) => handleUpdateCategory(cat.id, 'name', e.target.value)} className="w-full bg-white border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:border-emerald-500 font-bold min-w-0"/>
                            <button onClick={() => setEditingCategory(null)} className="text-emerald-600 p-1 bg-emerald-50 rounded-lg shrink-0"><Check size={18}/></button>
                          </div>
                        ) : (<div className="flex-1 font-bold text-gray-700 truncate">{cat.name}</div>)}
                        
                        {!isEditing && (
                          <div className="flex gap-1 shrink-0">
                            <button onClick={() => setEditingCategory(cat.id)} className="text-gray-400 hover:text-emerald-600 p-1"><Edit2 size={16}/></button>
                            <button onClick={() => handleDeleteCategory(cat.id)} className="text-gray-400 hover:text-red-500 p-1"><Trash2 size={16}/></button>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100">
                <div className="mb-4">
                  <h3 className="text-gray-700 font-bold flex items-center gap-2 mb-2"><CreditCard size={18} className="text-emerald-500" />銀行與回饋管理</h3>
                  <div className="flex gap-2 mb-4">
                    <input type="text" placeholder="新增銀行" value={newBankName ?? ''} onChange={(e) => setNewBankName(e.target.value)} className="flex-1 min-w-0 border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"/>
                    <button onClick={() => {if(newBankName.trim() && !bankCards[newBankName.trim()]){ setBankCards({...bankCards, [newBankName.trim()]: []}); setNewBankName(''); }}} className="bg-emerald-100 text-emerald-700 px-3 rounded-xl hover:bg-emerald-200 font-medium shrink-0">新增</button>
                    <button onClick={() => {
                      setSysMessage({
                        type: 'confirm',
                        title: '還原預設',
                        text: '確定要還原為系統最新預設？\n(注意：這會覆蓋並清除所有您自訂的卡片與回饋)',
                        onConfirm: () => { setBankCards(DEFAULT_BANK_CARDS); saveSettingsToCloud(categories, DEFAULT_BANK_CARDS); }
                      });
                    }} className="bg-red-50 text-red-600 px-3 rounded-xl hover:bg-red-100 font-medium shrink-0">還原預設</button>
                  </div>
                </div>
                <div className="space-y-4">
                  {sortedBankNames.map(bankName => {
                    const cards = bankCards[bankName];
                    return (
                    <div key={bankName} className="border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                      <div className="bg-gray-50 p-3 flex justify-between items-center border-b border-gray-200 cursor-pointer hover:bg-gray-100 transition" onClick={() => setEditingBank(editingBank === bankName ? null : bankName)}>
                        <span className="font-bold text-gray-700 flex items-center gap-2"><div className={`w-6 h-6 rounded-full flex items-center justify-center ${cards[0]?.color || 'bg-gray-200 text-gray-600'}`}>{React.createElement(ICON_MAP[cards[0]?.iconName] || Landmark, { size: 12 })}</div>{bankName}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full">{cards.length} 張卡</span>
                          <button onClick={(e) => { 
                            e.stopPropagation(); 
                            setSysMessage({
                              type: 'confirm',
                              title: '刪除銀行',
                              text: `確定要刪除「${bankName}」及其底下的所有卡片嗎？`,
                              onConfirm: () => { const nb = {...bankCards}; delete nb[bankName]; setBankCards(nb); saveSettingsToCloud(categories, nb); }
                            });
                          }} className="text-gray-400 hover:text-red-500 p-1"><Trash2 size={16}/></button>
                        </div>
                      </div>
                      
                      {editingBank === bankName && (
                        <div className="p-3 bg-white space-y-3">
                          {cards.map((card, idx) => {
                            const CardIcon = ICON_MAP[card.iconName] || CreditCard;
                            return (
                            <div key={`${bankName}-${card.name}-${idx}`}>
                              {editingCardKey === `${bankName}-${idx}` ? (
                                <div className="p-3 bg-emerald-50/50 border border-emerald-200 rounded-xl space-y-3 relative">
                                  <button onClick={() => setEditingCardKey(null)} className="absolute right-2 top-2 text-gray-400 hover:text-gray-600"><X size={18}/></button>
                                  <p className="text-xs font-bold text-emerald-700 mb-2 flex items-center gap-1"><Edit2 size={14}/> 編輯卡片</p>
                                  <div className="flex items-center gap-2 mb-2">
                                     <button type="button" onClick={() => setPickerConfig({ type: 'cardForm', iconName: cardForm.iconName, color: cardForm.color })} className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 shadow-sm border border-dashed border-gray-400 ${cardForm.color || 'bg-gray-100 text-gray-600'}`}>{React.createElement(ICON_MAP[cardForm.iconName] || CreditCard, { size: 24 })}</button>
                                     <input type="text" placeholder="卡片名稱 (必填)" value={cardForm.name ?? ''} onChange={(e) => setCardForm({...cardForm, name: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-[16px] font-bold flex-1 min-w-0"/>
                                  </div>
                                  <div className="flex gap-2">
                                    <input type="text" placeholder="結帳日" value={cardForm.billing ?? ''} onChange={(e) => setCardForm({...cardForm, billing: e.target.value})} className="w-1/2 border border-gray-300 rounded-lg px-3 py-2 text-[16px] min-w-0"/>
                                    <input type="number" placeholder="信用額度" value={cardForm.limit ?? ''} onChange={(e) => setCardForm({...cardForm, limit: e.target.value})} className="w-1/2 border border-gray-300 rounded-lg px-3 py-2 text-[16px] min-w-0"/>
                                  </div>
                                  <div className="flex items-center justify-between mt-2 mb-2"><p className="text-xs font-bold text-emerald-700 flex items-center gap-1"><Gift size={14}/> 回饋清單</p><select value={cardForm.rewardCycle ?? 'calendar'} onChange={(e) => setCardForm({...cardForm, rewardCycle: e.target.value})} className="border border-emerald-300 bg-white rounded text-xs px-2 py-1 outline-none text-emerald-800"><option value="calendar">月曆月結算</option><option value="billing">結帳週期結算</option></select></div>
                                  <div className="space-y-2">
                                    {cardForm.rewards.map((rule, rIdx) => (
                                      <div key={rIdx} className="bg-white border border-gray-200 rounded-lg p-2 shadow-sm">
                                        <div className="flex justify-between items-center mb-2 gap-2">
                                          <input type="text" placeholder="回饋名稱" value={rule.name ?? ''} onChange={(e) => updateRewardRuleInForm(rIdx, 'name', e.target.value)} className="font-bold text-sm text-gray-800 border-b border-gray-200 outline-none flex-1 pb-1 min-w-0"/>
                                          
                                          <div className="flex items-center gap-1 shrink-0 bg-gray-50 px-1.5 py-1 rounded border border-gray-200">
                                            <span className="text-[10px] text-gray-500 font-bold whitespace-nowrap">入帳</span>
                                            <input 
                                               type="text" 
                                               value={rule.crediting === 'current' ? '當期' : rule.crediting === 'next' ? '次月' : rule.crediting === 'other' ? '累積' : (rule.crediting ?? '當期')} 
                                               onChange={(e) => updateRewardRuleInForm(rIdx, 'crediting', e.target.value)} 
                                               className="text-[11px] text-indigo-700 outline-none bg-transparent font-bold w-12 focus:w-20 transition-all"
                                               placeholder="自訂"
                                               maxLength={8}
                                            />
                                          </div>
                                          
                                          <button onClick={() => removeRewardRuleFromForm(rIdx)} className="text-red-400 hover:text-red-600 shrink-0"><X size={16}/></button>
                                        </div>
                                        {rule.type === 'cashback' ? (
                                          <div className="flex gap-2"><div className="flex items-center border rounded px-2 w-1/2"><span className="text-xs text-gray-500 mr-1 shrink-0">回饋</span><input type="number" step="0.01" value={rule.rate ?? ''} onChange={(e) => updateRewardRuleInForm(rIdx, 'rate', e.target.value)} className="w-full text-right text-sm py-1 outline-none font-mono min-w-0"/><span className="text-gray-500 text-xs ml-1">%</span></div><div className="flex items-center border rounded px-2 w-1/2"><span className="text-xs text-gray-500 mr-1 shrink-0">上限$</span><input type="number" placeholder="無上限" value={rule.limit ?? ''} onChange={(e) => updateRewardRuleInForm(rIdx, 'limit', e.target.value)} className="w-full text-right text-sm py-1 outline-none font-mono min-w-0"/></div></div>
                                        ) : (
                                          <div className="flex flex-col gap-2"><div className="flex items-center gap-1 text-xs text-gray-600">每滿$ <input type="number" value={rule.spend ?? ''} onChange={(e) => updateRewardRuleInForm(rIdx, 'spend', e.target.value)} className="w-12 border-b text-center outline-none font-bold text-indigo-600 min-w-0"/> 送 <input type="number" value={rule.earn ?? ''} onChange={(e) => updateRewardRuleInForm(rIdx, 'earn', e.target.value)} className="w-12 border-b text-center outline-none font-bold text-indigo-600 min-w-0"/> <input type="text" placeholder="單位" value={rule.unit ?? ''} onChange={(e) => updateRewardRuleInForm(rIdx, 'unit', e.target.value)} className="flex-1 border-b px-1 outline-none min-w-0"/></div><div className="flex items-center border rounded px-2 w-full"><span className="text-xs text-gray-500 mr-1 shrink-0">上限$</span><input type="number" placeholder="無上限" value={rule.limit ?? ''} onChange={(e) => updateRewardRuleInForm(rIdx, 'limit', e.target.value)} className="w-full text-right text-sm py-1 outline-none font-mono min-w-0"/></div></div>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                  <div className="flex gap-2 mt-2"><button onClick={() => addRewardRuleToForm('cashback')} className="flex-1 border border-dashed border-emerald-400 text-emerald-700 py-1.5 rounded-lg text-xs font-bold hover:bg-emerald-100">+ 現金回饋</button><button onClick={() => addRewardRuleToForm('points')} className="flex-1 border border-dashed border-indigo-400 text-indigo-700 py-1.5 rounded-lg text-xs font-bold hover:bg-indigo-100">+ 紅利點數</button></div>
                                  <button onClick={() => saveCardForm(bankName, idx)} className="w-full bg-emerald-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-emerald-700 transition mt-3 flex justify-center items-center gap-2"><Save size={16}/> 儲存設定</button>
                                </div>
                              ) : (
                                <div className="flex justify-between items-start bg-white p-3 rounded-xl border border-gray-100 shadow-sm hover:border-emerald-200 transition group mb-2">
                                  <div className="space-y-1.5 flex-1 min-w-0">
                                    <div className="font-bold text-gray-800 text-base flex items-center gap-2"><div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${card.color || 'bg-gray-100 text-gray-600'}`}><CardIcon size={12}/></div><span className="truncate">{card.name}</span>{card.rewards?.length > 0 && card.rewardCycle === 'billing' && <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-normal shrink-0">依結帳</span>}</div>
                                    <div className="flex flex-col gap-1 mt-1 pl-8">
                                      {card.rewards?.map((r, i) => {
                                        const creditingLabel = { current: '當期', next: '次月', other: '累積' }[r.crediting] || r.crediting || '當期';
                                        return (
                                          <span key={i} className={`text-[10px] font-medium px-1.5 py-0.5 rounded self-start truncate max-w-full flex items-center gap-1 ${r.type === 'cashback' ? 'text-emerald-700 bg-emerald-50 border border-emerald-100' : 'text-indigo-700 bg-indigo-50 border border-indigo-100'}`}>
                                            <span className="opacity-70 font-bold">[{creditingLabel}]</span>
                                            <span>【{r.name}】 {r.type==='cashback' ? `${r.rate}%` : `滿${r.spend}送${r.earn}${r.unit}`} {r.limit ? `(上限刷$${r.limit})`:''}</span>
                                          </span>
                                        );
                                      })}
                                      {(!card.rewards || card.rewards.length === 0) && <span className="text-[10px] text-gray-400">無回饋</span>}
                                    </div>
                                  </div>
                                  <div className="flex gap-1 shrink-0">
                                    <button onClick={() => openCardForm(bankName, card, idx)} className="text-gray-400 hover:text-emerald-600 p-1.5 bg-gray-50 rounded hover:bg-emerald-50 transition"><Edit2 size={16}/></button>
                                    <button type="button" onClick={(e) => { 
                                      e.preventDefault();
                                      e.stopPropagation(); 
                                      setSysMessage({
                                        type: 'confirm',
                                        title: '刪除卡片',
                                        text: `確定要刪除「${card.name}」嗎？此動作無法復原。`,
                                        onConfirm: () => {
                                          const updated = { ...bankCards };
                                          updated[bankName] = updated[bankName].filter((_, i) => i !== idx);
                                          setBankCards(updated);
                                          saveSettingsToCloud(categories, updated);
                                        }
                                      });
                                    }} className="text-gray-400 hover:text-red-500 p-1.5 bg-gray-50 rounded hover:bg-red-50 transition"><Trash2 size={16}/></button>
                                  </div>
                                </div>
                              )}
                            </div>
                            )
                          })}
                          {editingCardKey === `new-${bankName}` ? (
                            <div className="p-3 bg-emerald-50/50 border border-emerald-200 rounded-xl space-y-3 relative mt-2">
                               <button onClick={() => setEditingCardKey(null)} className="absolute right-2 top-2 text-gray-400 hover:text-gray-600"><X size={18}/></button>
                               <p className="text-xs font-bold text-emerald-700 mb-2 flex items-center gap-1"><Plus size={14}/> 新增卡片</p>
                               <div className="flex items-center gap-2 mb-2"><button type="button" onClick={() => setPickerConfig({ type: 'cardForm', iconName: cardForm.iconName, color: cardForm.color })} className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 shadow-sm border border-dashed border-gray-400 hover:scale-105 transition ${cardForm.color || 'bg-gray-100 text-gray-600'}`}>{React.createElement(ICON_MAP[cardForm.iconName] || CreditCard, { size: 24 })}</button><input type="text" placeholder="卡片名稱 (必填)" value={cardForm.name ?? ''} onChange={(e) => setCardForm({...cardForm, name: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-[16px] font-bold flex-1 min-w-0"/></div>
                               <div className="flex gap-2"><input type="text" placeholder="結帳日" value={cardForm.billing ?? ''} onChange={(e) => setCardForm({...cardForm, billing: e.target.value})} className="w-1/2 border border-gray-300 rounded-lg px-3 py-2 text-[16px] min-w-0"/><input type="number" placeholder="信用額度" value={cardForm.limit ?? ''} onChange={(e) => setCardForm({...cardForm, limit: e.target.value})} className="w-1/2 border border-gray-300 rounded-lg px-3 py-2 text-[16px] min-w-0"/></div>
                               <button onClick={() => saveCardForm(bankName, -1)} className="w-full bg-emerald-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-emerald-700 transition mt-2">先建立卡片，再編輯回饋</button>
                            </div>
                          ) : (<button onClick={() => openCardForm(bankName, null, -1)} className="w-full bg-gray-50 text-emerald-600 py-2 rounded-xl text-sm font-medium hover:bg-gray-100 border border-dashed border-gray-300 mt-2">+ 新增卡片</button>)}
                        </div>
                      )}
                    </div>
                  )})}
                </div>
              </div>
            </div>
          )}
        </main>

        {/* 外觀選擇器 Modal */}
        {pickerConfig && (
          <div className="fixed inset-0 bg-black/70 z-[60] flex justify-center items-end md:items-center backdrop-blur-sm p-0 md:p-4 transition-opacity">
            <div className="bg-white w-full max-w-md md:rounded-3xl rounded-t-3xl p-6 shadow-2xl" style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))' }}>
              <div className="flex justify-between items-center mb-4"><h3 className="text-xl font-bold text-gray-800 flex items-center gap-2"><Palette size={20} className="text-emerald-600"/> 自訂外觀</h3><button onClick={() => setPickerConfig(null)} className="p-1 text-gray-400 hover:bg-gray-100 rounded-full"><X size={20}/></button></div>
              <div className="flex justify-center mb-6"><div className={`w-16 h-16 rounded-full flex items-center justify-center shadow-md ${pickerConfig.color}`}>{React.createElement(ICON_MAP[pickerConfig.iconName] || MoreHorizontal, { size: 32 })}</div></div>
              <div className="space-y-4">
                <div><p className="text-sm font-bold text-gray-600 mb-2">1. 選擇顏色</p><div className="flex flex-wrap gap-2">{COLOR_OPTIONS.map(c => (<button key={c} onClick={() => setPickerConfig({...pickerConfig, color: c})} className={`w-8 h-8 rounded-full shadow-sm border-2 ${pickerConfig.color === c ? 'border-gray-800 scale-110' : 'border-transparent'} ${c.split(' ')[0].replace('100', '400')}`}></button>))}</div></div>
                <div><p className="text-sm font-bold text-gray-600 mb-2">2. 選擇圖示</p><div className="grid grid-cols-6 gap-3 max-h-48 overflow-y-auto p-2 bg-gray-50 rounded-xl border border-gray-200">{AVAILABLE_ICONS.map(iconKey => {const IconComp = ICON_MAP[iconKey]; const isSelected = pickerConfig.iconName === iconKey; return (<button key={iconKey} onClick={() => setPickerConfig({...pickerConfig, iconName: iconKey})} className={`w-10 h-10 rounded-xl flex items-center justify-center transition ${isSelected ? 'bg-emerald-600 text-white shadow-md scale-110' : 'bg-white text-gray-600 hover:bg-gray-200 shadow-sm border border-gray-200'}`}><IconComp size={20} /></button>)})}</div></div>
              </div>
              <button onClick={() => handlePickerSave(pickerConfig.iconName, pickerConfig.color)} className="w-full bg-gray-800 text-white font-bold py-3 rounded-xl mt-6 hover:bg-black transition active:scale-95">確認選擇</button>
            </div>
          </div>
        )}

        {/* 懸浮新增按鈕 (FAB) */}
        <button 
          onClick={() => openExpenseModal()} 
          className="absolute right-6 w-14 h-14 bg-emerald-600 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-emerald-700 transition-all z-30"
          style={{ bottom: 'calc(4rem + env(safe-area-inset-bottom, 0px))' }}
        >
          <Plus size={30} />
        </button>

        {/* 底部導覽列 */}
        <div 
          className="w-full bg-white border-t border-gray-200 z-20 shrink-0"
          style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        >
          <div className="flex justify-between items-center px-6 pt-2 pb-1">
            <button onClick={() => setActiveTab('list')} className={`flex-1 flex flex-col items-center justify-center gap-1 transition ${activeTab === 'list' ? 'text-emerald-600' : 'text-gray-400'}`}>
              <List size={22} />
              <span className="text-[10px] font-bold leading-none">明細</span>
            </button>
            <button onClick={() => setActiveTab('report')} className={`flex-1 flex flex-col items-center justify-center gap-1 transition ${activeTab === 'report' ? 'text-emerald-600' : 'text-gray-400'}`}>
              <PieChart size={22} />
              <span className="text-[10px] font-bold leading-none">報表</span>
            </button>
            <button onClick={() => setActiveTab('settings')} className={`flex-1 flex flex-col items-center justify-center gap-1 transition ${activeTab === 'settings' ? 'text-emerald-600' : 'text-gray-400'}`}>
              <Settings size={22} />
              <span className="text-[10px] font-bold leading-none">設定</span>
            </button>
          </div>
        </div>

        {/* 新增/編輯支出 Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/60 z-50 flex justify-center items-end md:items-center backdrop-blur-sm p-0 md:p-4 transition-opacity pointer-events-auto">
            <div 
              className="bg-white w-full max-w-md md:rounded-3xl rounded-t-3xl p-6 shadow-2xl overflow-y-auto h-auto max-h-[92dvh] transform-gpu relative flex flex-col"
              style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))' }}
            >
              <div className="flex justify-between items-center mb-5 shrink-0">
                <h2 className="text-2xl font-bold text-gray-800">{editingExpenseId ? '編輯明細' : '新增支出'}</h2>
                <button onClick={() => setIsModalOpen(false)} className="p-2 bg-gray-100 rounded-full text-gray-500 hover:bg-gray-200 shrink-0"><X size={20} /></button>
              </div>

              <form onSubmit={handleSaveExpense} className="space-y-4 flex-1 flex flex-col">
                <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-100 min-w-0 shrink-0">
                  <label className="text-emerald-700 text-sm font-semibold mb-1 block">金額 (NT$)</label>
                  <input type="number" inputMode="decimal" pattern="[0-9]*" name="amount" value={formData.amount ?? ''} onChange={handleFormChange} placeholder="0" required className="w-full bg-transparent text-4xl font-bold text-emerald-800 placeholder-emerald-300 outline-none font-mono min-w-0"/>
                </div>

                <div className="grid grid-cols-2 gap-3 shrink-0">
                  <div className="min-w-0"><label className="text-gray-600 text-sm font-medium mb-1 block truncate">消費日期</label><input type="date" name="date" value={formData.date ?? ''} onChange={handleFormChange} required className="w-full border border-gray-300 rounded-xl p-3 text-[16px] outline-none focus:border-emerald-500 min-w-0"/></div>
                  <div className="min-w-0"><label className="text-gray-600 text-sm font-medium mb-1 block truncate">分類</label><select name="category" value={formData.category ?? ''} onChange={handleFormChange} className="w-full border border-gray-300 rounded-xl p-3 text-[16px] outline-none focus:border-emerald-500 bg-white min-w-0">{categories.map(cat => <option key={cat.id} value={cat.name} className="truncate">{cat.name}</option>)}</select></div>
                </div>

                <div className="min-w-0 shrink-0"><label className="text-gray-600 text-sm font-medium mb-1 block truncate">項目說明</label><input type="text" name="description" value={formData.description ?? ''} onChange={handleFormChange} placeholder="例如：午餐、搭捷運" required className="w-full border border-gray-300 rounded-xl p-3 text-[16px] outline-none focus:border-emerald-500 min-w-0"/></div>
                <hr className="border-gray-200 shrink-0" />
                <div className="grid grid-cols-2 gap-3 shrink-0">
                  <div className="min-w-0"><label className="text-gray-600 text-sm font-medium mb-1 block truncate">銀行/支付</label><select name="bank" value={formData.bank ?? ''} onChange={handleFormChange} className="w-full border border-gray-300 rounded-xl p-3 text-[16px] outline-none focus:border-emerald-500 bg-white min-w-0">{sortedBankNames.map(bank => <option key={bank} value={bank} className="truncate">{bank}</option>)}</select></div>
                  <div className="min-w-0"><label className="text-gray-600 text-sm font-medium mb-1 block truncate">卡別</label><select name="card" value={formData.card ?? ''} onChange={handleFormChange} className="w-full border border-gray-300 rounded-xl p-3 text-[16px] outline-none focus:border-emerald-500 bg-white min-w-0">{bankCards[formData.bank]?.map(card => <option key={card.name} value={card.name} className="truncate">{card.name}</option>)}</select></div>
                </div>

                {/* 新增：信用卡入帳狀態與入帳日選擇 (僅在非現金支付時顯示) */}
                {formData.bank !== '現金' && (
                  <div className="bg-blue-50/70 border border-blue-100 rounded-2xl p-3.5 space-y-3 shrink-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-gray-700 flex items-center gap-1.5">
                        <CreditCard size={16} className="text-blue-600" />
                        信用卡是否已入帳
                      </span>
                      <div className="flex bg-white p-1 rounded-xl border border-gray-200 shadow-sm">
                        <button
                          type="button"
                          onClick={() => handleTogglePostedInForm(false)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition ${!formData.isPosted ? 'bg-amber-500 text-white shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                          未入帳
                        </button>
                        <button
                          type="button"
                          onClick={() => handleTogglePostedInForm(true)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition ${formData.isPosted ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                          已入帳
                        </button>
                      </div>
                    </div>

                    {formData.isPosted && (
                      <div className="pt-2 border-t border-blue-100/80 flex items-center justify-between gap-3">
                        <label className="text-xs font-bold text-blue-800 shrink-0">入帳日期</label>
                        <input
                          type="date"
                          name="postedDate"
                          value={formData.postedDate || new Date().toISOString().slice(0, 10)}
                          onChange={handleFormChange}
                          className="flex-1 bg-white border border-blue-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-500 min-w-0"
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* 預留固定空間 */}
                <div className="shrink-0 min-h-[5rem] mt-1 mb-2">
                  {bankCards[formData.bank]?.find(c => c.name === formData.card)?.rewards?.length > 0 ? (
                    <div>
                      <label className="text-gray-600 text-sm font-medium mb-2 block flex items-center gap-1"><Gift size={16}/> 套用回饋項目</label>
                      <div className="flex flex-wrap gap-2">
                        {bankCards[formData.bank].find(c => c.name === formData.card).rewards.map(rule => {
                          const isSelected = formData.appliedRewards.includes(rule.id);
                          return (<div key={rule.id} onClick={() => toggleRewardRule(rule.id)} className={`cursor-pointer px-3 py-1.5 rounded-full border text-xs font-bold transition select-none ${isSelected ? 'bg-emerald-100 border-emerald-400 text-emerald-800' : 'bg-gray-50 border-gray-200 text-gray-500'}`}>{rule.name} {rule.type === 'cashback' ? `${rule.rate}%` : `(送${rule.unit})`}</div>)
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="pt-4">
                      <div className="text-center text-xs text-gray-400 py-3 border border-dashed border-gray-200 rounded-xl bg-gray-50">此卡片無設定特殊回饋</div>
                    </div>
                  )}
                </div>
                
                <div className="flex gap-3 shrink-0">
                  {editingExpenseId && (
                    <button
                      type="button"
                      onClick={() => {
                        const target = expenses.find(exp => exp.id === editingExpenseId);
                        setIsModalOpen(false);
                        setEditingExpenseId(null);
                        if (target) setExpenseToDelete(target);
                      }}
                      className="px-5 bg-red-50 text-red-600 border border-red-200 font-bold text-base py-4 rounded-2xl hover:bg-red-100 transition active:scale-95 flex items-center justify-center gap-1.5 shrink-0"
                    >
                      <Trash2 size={20} />刪除
                    </button>
                  )}
                  <button type="submit" className="flex-1 bg-emerald-600 text-white font-bold text-lg py-4 rounded-2xl hover:bg-emerald-700 transition active:scale-95 flex items-center justify-center gap-2">
                    <Check size={24} />{editingExpenseId ? '更新紀錄' : '儲存紀錄'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 刪除防呆確認 Modal */}
        {expenseToDelete && (
          <div className="fixed inset-0 bg-black/60 z-[70] flex justify-center items-center backdrop-blur-sm p-4 transition-opacity pointer-events-auto">
            <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4"><Trash2 size={32} /></div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">確定要刪除這筆紀錄嗎？</h3>
              <p className="text-sm text-gray-500 mb-6">此動作無法復原，請確認您要刪除的內容：</p>
              <div className="text-left bg-gray-50 p-4 rounded-2xl w-full border border-gray-200 flex flex-col gap-1 mb-6">
                <span className="text-xs text-gray-400">{expenseToDelete.date} • {expenseToDelete.category}</span>
                <span className="font-bold text-gray-800 text-lg leading-snug">{expenseToDelete.description}</span>
                <span className="font-mono text-xl text-red-600 font-bold mt-1">NT$ {expenseToDelete.amount.toLocaleString()}</span>
              </div>
              <div className="flex gap-3 w-full">
                <button onClick={() => setExpenseToDelete(null)} className="flex-1 bg-gray-100 text-gray-700 py-3.5 rounded-xl font-bold hover:bg-gray-200 transition active:scale-95">取消</button>
                <button onClick={() => executeDelete(expenseToDelete.id)} className="flex-1 bg-red-500 text-white py-3.5 rounded-xl font-bold hover:bg-red-600 transition active:scale-95 shadow-md shadow-red-200">確定刪除</button>
              </div>
            </div>
          </div>
        )}

        {/* 系統提示訊息 Modal */}
        {sysMessage && (
          <div className="fixed inset-0 bg-black/60 z-[80] flex justify-center items-center backdrop-blur-sm p-4 transition-opacity pointer-events-auto">
            <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl flex flex-col items-center text-center">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${sysMessage.type === 'confirm' ? 'bg-orange-100 text-orange-600' : 'bg-emerald-100 text-emerald-600'}`}>
                {sysMessage.type === 'confirm' ? <AlertCircle size={32} /> : <Check size={32} />}
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">{sysMessage.title}</h3>
              <p className="text-sm text-gray-500 mb-6 whitespace-pre-line leading-relaxed">{sysMessage.text}</p>
              <div className="flex gap-3 w-full">
                {sysMessage.type === 'confirm' && (
                  <button onClick={() => setSysMessage(null)} className="flex-1 bg-gray-100 text-gray-700 py-3.5 rounded-xl font-bold hover:bg-gray-200 transition active:scale-95">取消</button>
                )}
                <button onClick={() => { 
                  if(sysMessage.onConfirm) sysMessage.onConfirm(); 
                  setSysMessage(null); 
                }} className={`flex-1 text-white py-3.5 rounded-xl font-bold transition active:scale-95 ${sysMessage.type === 'confirm' ? 'bg-orange-500 hover:bg-orange-600 shadow-orange-200' : 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-200'} shadow-md`}>
                  {sysMessage.type === 'confirm' ? '確定' : '我知道了'}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
