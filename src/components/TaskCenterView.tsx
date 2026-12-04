import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Trophy,
  Users,
  Camera,
  Upload,
  CheckCircle2,
  Sparkles,
  X,
  Radio,
  UserCheck,
  Trash2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Language, UserProfile, VIPPackage, WinnerItem, LiveUser } from '../types';
import { translations } from '../translations';

interface TaskCenterViewProps {
  user: UserProfile;
  currentVipPackage?: VIPPackage;
  lang: Language;
  onBack: () => void;
  onOpenVip?: () => void;
}

// Start with empty winners list - only user-uploaded winners will show
const INITIAL_WINNERS: WinnerItem[] = [];

// Seed list of live joining users strictly with names in ENGLISH and NO pictures
const INITIAL_LIVE_USERS: LiveUser[] = [
  { id: 'u-1', phone: '013******75', name: 'Md. Tanvir Ahmed', joinedTime: 'Just joined', vipTier: 'VIP A2', location: 'Dhaka' },
  { id: 'u-2', phone: '017******42', name: 'Shakib Hasan', joinedTime: '3s ago', vipTier: 'VIP A1', location: 'Chittagong' },
  { id: 'u-3', phone: '018******91', name: 'Farhana Akter', joinedTime: '7s ago', vipTier: 'VIP A3', location: 'Rajshahi' },
  { id: 'u-4', phone: '019******33', name: 'Nazmul Hossain', joinedTime: '12s ago', vipTier: 'VIP Free', location: 'Khulna' },
  { id: 'u-5', phone: '016******68', name: 'Ariful Islam', joinedTime: '18s ago', vipTier: 'VIP A1', location: 'Sylhet' },
  { id: 'u-6', phone: '015******20', name: 'Suman Howlader', joinedTime: '25s ago', vipTier: 'VIP A2', location: 'Barisal' },
  { id: 'u-7', phone: '014******88', name: 'Mehedi Hasan', joinedTime: '32s ago', vipTier: 'VIP A1', location: 'Gazipur' },
  { id: 'u-8', phone: '017******55', name: 'Roksana Akter', joinedTime: '40s ago', vipTier: 'VIP A4', location: 'Comilla' }
];

// Pool of BD names in ENGLISH for dynamic generator
const BD_ENGLISH_NAMES = [
  'Md. Kamrul Hasan',
  'Rakibul Islam',
  'Mehedi Hasan Riad',
  'Roksana Akter',
  'Touhidur Rahman',
  'Zahidul Islam',
  'Md. Shahinur Rahman',
  'Ayesha Khatun',
  'Mahmudul Hasan',
  'Sabuj Ahmed',
  'Md. Asadullah',
  'Nasrin Sultana',
  'Shamim Ahmed',
  'Hasibur Rahman',
  'Farzana Boby',
  'Md. Monirul Islam',
  'Imran Hossain Emon',
  'Ashraful Haque',
  'Sabbir Hossain',
  'Kazi Nahid',
  'Tariqul Islam',
  'Sumaiya Akter',
  'Fahim Shahriar',
  'Anisur Rahman',
  'Tanvir Ahmed',
  'Sohag Mia',
  'Rubel Hossain',
  'Faisal Mahmud',
  'Nusrat Jahan',
  'Sharif Uddin'
];

const BD_OPERATOR_PREFIXES = ['013', '017', '018', '019', '016', '014', '015'];
const BD_DISTRICTS = ['Dhaka', 'Chittagong', 'Sylhet', 'Comilla', 'Gazipur', 'Bogra', 'Narayanganj', 'Mymensingh', 'Rangpur', 'Jessore', 'Khulna', 'Barisal'];
const VIP_TIERS = ['VIP A1', 'VIP A2', 'VIP A3', 'VIP A1', 'VIP Free', 'VIP A4'];

export const TaskCenterView: React.FC<TaskCenterViewProps> = ({
  lang,
  onBack
}) => {
  const t = translations[lang];

  // Live total user counter starting from realistic number
  const [totalUsers, setTotalUsers] = useState<number>(() => {
    const saved = localStorage.getItem('allads26_total_users_count');
    return saved ? Number(saved) : 15042;
  });

  const [counterPulsing, setCounterPulsing] = useState(false);

  // Winners list - filtered to purge any old mock entries
  const [winners, setWinners] = useState<WinnerItem[]>(() => {
    const saved = localStorage.getItem('allads26_user_uploaded_winners');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter((w: WinnerItem) => !['w-1', 'w-2', 'w-3', 'w-4', 'w-5'].includes(w.id));
        }
      } catch { /* ignore */ }
    }
    return INITIAL_WINNERS;
  });

  // Live joining users feed (NO pictures, names in English)
  const [liveUsers, setLiveUsers] = useState<LiveUser[]>(INITIAL_LIVE_USERS);

  // Upload modal state
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [newWinnerName, setNewWinnerName] = useState('');
  const [newWinnerPhone, setNewWinnerPhone] = useState('017******');
  const [newWinnerPrize, setNewWinnerPrize] = useState('');
  const [newWinnerImage, setNewWinnerImage] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Save winners to localStorage
  useEffect(() => {
    localStorage.setItem('allads26_user_uploaded_winners', JSON.stringify(winners));
    localStorage.removeItem('allads26_winners_list_v1');
    localStorage.removeItem('allads26_winners_list_v2');
  }, [winners]);

  // Save total users to localStorage
  useEffect(() => {
    localStorage.setItem('allads26_total_users_count', String(totalUsers));
  }, [totalUsers]);

  // Real-time generator: Automatically adds a new user every 4.5 seconds and increments total user count
  useEffect(() => {
    const interval = setInterval(() => {
      const prefix = BD_OPERATOR_PREFIXES[Math.floor(Math.random() * BD_OPERATOR_PREFIXES.length)];
      const lastDigits = String(Math.floor(10 + Math.random() * 90));
      const maskedPhone = `${prefix}******${lastDigits}`;
      const randomName = BD_ENGLISH_NAMES[Math.floor(Math.random() * BD_ENGLISH_NAMES.length)];
      const randomLoc = BD_DISTRICTS[Math.floor(Math.random() * BD_DISTRICTS.length)];
      const randomTier = VIP_TIERS[Math.floor(Math.random() * VIP_TIERS.length)];

      const newUser: LiveUser = {
        id: `live-${Date.now()}-${Math.random()}`,
        phone: maskedPhone,
        name: randomName,
        joinedTime: 'Just joined',
        vipTier: randomTier,
        location: randomLoc
      };

      setLiveUsers((prev) => [newUser, ...prev.slice(0, 14)]);
      setTotalUsers((prev) => prev + 1);

      setCounterPulsing(true);
      setTimeout(() => setCounterPulsing(false), 700);
    }, 4500);

    return () => clearInterval(interval);
  }, []);

  // Handle image upload from device
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewWinnerImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit new winner photo
  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWinnerName.trim() || !newWinnerPrize.trim()) return;

    const newWinner: WinnerItem = {
      id: `w-user-${Date.now()}`,
      name: newWinnerName.trim(),
      phone: newWinnerPhone.trim() || '017******99',
      prize: newWinnerPrize.trim(),
      prizeAmount: newWinnerPrize.trim(),
      category: 'Daily Lucky Winner',
      timeAgo: 'Just now',
      date: 'Today',
      imageUrl: newWinnerImage || ''
    };

    setWinners((prev) => [newWinner, ...prev]);

    try {
      confetti({ particleCount: 70, spread: 80, origin: { y: 0.5 } });
    } catch {
      // ignore
    }

    setNewWinnerName('');
    setNewWinnerPhone('017******');
    setNewWinnerPrize('');
    setNewWinnerImage('');
    setUploadModalOpen(false);
  };

  const handleDeleteWinner = (id: string) => {
    setWinners((prev) => prev.filter((w) => w.id !== id));
  };

  return (
    <div className="pb-28 animate-fade-in text-white min-h-[calc(100vh-70px)] flex flex-col justify-between">
      {/* TOP PORTION: HEADER & TODAY'S LUCKY WINNERS */}
      <div>
        {/* HEADER */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/10 sticky top-0 bg-[#2b1154]/95 backdrop-blur-md z-20">
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 transition flex items-center justify-center text-white"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="text-center">
            <h2 className="text-base font-bold text-[#ff8dfb] tracking-wide">
              Today&apos;s Lucky Winners
            </h2>
            <span className="text-[10px] text-emerald-300 font-mono flex items-center justify-center gap-1">
              <Radio className="w-2.5 h-2.5 text-emerald-400 animate-pulse" />
              <span>Live Winners & Members Feed</span>
            </span>
          </div>
          <div className="w-9" />
        </div>

        {/* SECTION 1: TODAY'S WINNERS SHOWCASE */}
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-extrabold text-white">
              <Trophy className="w-5 h-5 text-amber-400 drop-shadow" />
              <span>Today&apos;s Lucky Winners</span>
            </div>

            {/* UPLOAD BUTTON */}
            <button
              onClick={() => setUploadModalOpen(true)}
              className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 active:scale-95 text-white flex items-center gap-1.5 shadow-[0_0_15px_rgba(16,185,129,0.4)] border border-emerald-300 transition cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Upload Photo</span>
            </button>
          </div>

          {/* IF EMPTY: PROMPT WITHOUT FAKE USERS */}
          {winners.length === 0 ? (
            <div className="rounded-2xl p-5 border-2 border-dashed border-white/20 bg-white/[0.04] text-center flex flex-col items-center justify-center shadow-inner">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-400/30 flex items-center justify-center text-amber-400 mb-2.5 shadow">
                <Trophy className="w-6 h-6 drop-shadow" />
              </div>
              <h4 className="text-sm font-bold text-white mb-1">
                No Winners Published Yet
              </h4>
              <p className="text-xs text-white/60 mb-3 max-w-xs leading-relaxed">
                Click &quot;Upload Photo&quot; to publish today&apos;s lucky winners and prizes to this board.
              </p>
              <button
                onClick={() => setUploadModalOpen(true)}
                className="px-4 py-2 rounded-full text-xs font-extrabold bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white flex items-center gap-1.5 shadow-lg shadow-emerald-950/40 border border-emerald-300 active:scale-95 transition cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Upload Winner Photo</span>
              </button>
            </div>
          ) : (
            /* WINNERS LIST (USER-UPLOADED ONLY) */
            <div className="space-y-2.5">
              {winners.map((winner) => (
                <div
                  key={winner.id}
                  className="relative rounded-2xl p-3 bg-gradient-to-r from-white/[0.08] via-purple-950/40 to-white/[0.05] border border-white/15 backdrop-blur-md shadow-lg flex gap-3 items-center hover:border-amber-400/50 transition duration-300"
                >
                  {winner.imageUrl ? (
                    <div className="relative w-18 h-18 sm:w-20 sm:h-20 rounded-2xl overflow-hidden shrink-0 border-2 border-amber-400/40 shadow-md bg-black/40">
                      <img
                        src={winner.imageUrl}
                        alt={winner.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-1 left-1 bg-amber-500/90 text-black text-[9px] font-black px-1.5 py-0.2 rounded-md uppercase">
                        WINNER
                      </div>
                    </div>
                  ) : (
                    <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-300 shrink-0">
                      <Trophy className="w-6 h-6" />
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <span className="text-[10px] font-bold text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded-full border border-amber-400/30">
                        {winner.category}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-white/50 font-mono">
                          {winner.timeAgo}
                        </span>
                        <button
                          onClick={() => handleDeleteWinner(winner.id)}
                          title="Remove"
                          className="text-white/40 hover:text-rose-400 p-0.5 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <h4 className="text-sm font-bold text-white truncate">
                      {winner.name}
                    </h4>

                    <div className="text-xs text-white/70 font-mono mt-0.5 flex items-center gap-1.5">
                      <span className="text-emerald-300 font-semibold">{winner.phone}</span>
                      <span>•</span>
                      <span className="text-[11px] text-white/50">{winner.date}</span>
                    </div>

                    <div className="mt-1 inline-flex items-center gap-1.5 bg-emerald-500/20 border border-emerald-400/30 px-2 py-0.5 rounded-xl text-xs font-bold text-emerald-200">
                      <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />
                      <span className="truncate">{winner.prize}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* BOTTOM PORTION: EXACTLY WHERE THE USER MARKED THE RED BOX */}
      <div className="p-4 space-y-3.5 mt-auto">
        {/* SECTION 2: TOTAL USERS LIVE COUNTER */}
        <div className="rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-[#123b28] via-[#21124d] to-[#0c0525] border-2 border-emerald-400/50 shadow-[0_0_25px_rgba(16,185,129,0.25)] text-center relative overflow-hidden">
          <div className="absolute top-2 right-3 flex items-center gap-1.5 text-[11px] font-bold text-emerald-300 bg-emerald-500/20 px-2.5 py-1 rounded-full border border-emerald-400/30">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>Live Streaming</span>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs font-extrabold uppercase tracking-wider text-purple-200 mb-1">
            <Users className="w-4 h-4 text-emerald-400" />
            <span>Our Total Registered Users</span>
          </div>

          {/* BIG LIVE NUMBER */}
          <div
            className={`text-4xl sm:text-5xl font-black font-mono text-white tracking-wider my-1 drop-shadow-[0_2px_15px_rgba(46,204,113,0.5)] transition-all duration-300 ${
              counterPulsing ? 'scale-110 text-[#2ecc71]' : 'scale-100'
            }`}
          >
            {totalUsers.toLocaleString('en-US')}
          </div>

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-emerald-300/90 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Real-time count increases instantly as new users join below</span>
          </div>
        </div>

        {/* SECTION 3: LIVE MEMBER JOINING FEED (MOVED TO THE BOTTOM BOX) */}
        <div className="rounded-2xl p-3.5 bg-white/[0.06] border border-white/15 backdrop-blur-md shadow-xl">
          <div className="flex items-center justify-between mb-2.5 border-b border-white/10 pb-2">
            <div className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider">
              <UserCheck className="w-4 h-4 text-[#2ecc71]" />
              <span>Real-Time Member Joining Feed</span>
            </div>
            <span className="text-[10px] text-emerald-300 font-mono bg-emerald-500/20 px-2 py-0.5 rounded-full">
              🟢 Live Stream
            </span>
          </div>

          {/* STREAMING LIST OF USERS - FILLS DOWN TO THE BOTTOM */}
          <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-1 divide-y divide-white/5">
            {liveUsers.map((liveUser, idx) => (
              <div
                key={liveUser.id}
                className={`pt-1.5 flex items-center justify-between text-xs transition-all duration-500 ${
                  idx === 0 ? 'animate-slide-down bg-emerald-500/10 p-2 rounded-xl border border-emerald-400/30' : 'py-1'
                }`}
              >
                <div>
                  <div className="font-extrabold text-white flex items-center gap-2">
                    <span className="font-mono text-emerald-300 tracking-wider font-bold">
                      {liveUser.phone}
                    </span>
                    <span className="text-white/40">•</span>
                    <span className="text-white font-semibold">{liveUser.name}</span>
                  </div>

                  <div className="text-[10px] text-white/50 flex items-center gap-2 mt-0.5 font-mono">
                    <span>{liveUser.joinedTime}</span>
                    {liveUser.location && <span>• {liveUser.location}</span>}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-purple-500/20 text-purple-200 border border-purple-400/30 font-mono">
                    {liveUser.vipTier || 'Member'}
                  </span>
                  <div className="text-[9px] text-emerald-400 font-bold mt-0.5 font-mono">
                    +1 User
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* MODAL: UPLOAD WINNER PHOTO */}
      {uploadModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
          <div
            className="relative w-full max-w-sm rounded-3xl p-5 border border-white/20 shadow-2xl"
            style={{ background: 'linear-gradient(145deg, #260d4b, #190933)' }}
          >
            <button
              onClick={() => setUploadModalOpen(false)}
              className="absolute top-4 right-4 text-white/50 hover:text-white p-1 rounded-full transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-3">
              <Camera className="w-5 h-5 text-amber-400" />
              <h3 className="text-base font-bold text-white">
                Upload Winner Photo & Details
              </h3>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-white/70 mb-1 font-medium">
                  Select Winner / Prize Photo:
                </label>
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleImageSelect}
                  className="hidden"
                />

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-32 rounded-2xl border-2 border-dashed border-white/25 hover:border-emerald-400 flex flex-col items-center justify-center cursor-pointer bg-black/30 overflow-hidden transition"
                >
                  {newWinnerImage ? (
                    <img
                      src={newWinnerImage}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-3 text-white/60">
                      <Upload className="w-7 h-7 mx-auto mb-1 text-purple-300" />
                      <span>Click to select photo from device</span>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-white/70 mb-1 font-medium">
                  Winner Name:
                </label>
                <input
                  type="text"
                  required
                  value={newWinnerName}
                  onChange={(e) => setNewWinnerName(e.target.value)}
                  placeholder="e.g. Tanvir Hasan"
                  className="w-full bg-black/40 border border-white/20 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="block text-white/70 mb-1 font-medium">
                  Mobile Number (Masked):
                </label>
                <input
                  type="text"
                  required
                  value={newWinnerPhone}
                  onChange={(e) => setNewWinnerPhone(e.target.value)}
                  placeholder="017******82"
                  className="w-full bg-black/40 border border-white/20 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="block text-white/70 mb-1 font-medium">
                  Prize Won:
                </label>
                <input
                  type="text"
                  required
                  value={newWinnerPrize}
                  onChange={(e) => setNewWinnerPrize(e.target.value)}
                  placeholder="e.g. ৳50,000 Cash Prize / Motorcycle / iPhone"
                  className="w-full bg-black/40 border border-white/20 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-400"
                />
              </div>

              <button
                type="submit"
                className="w-full mt-2 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 active:scale-95 text-white shadow-lg shadow-emerald-950/40 transition cursor-pointer"
              >
                Confirm & Publish Winner
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
