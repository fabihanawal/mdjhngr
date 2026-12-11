import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Home, 
  FileText, 
  PlusCircle, 
  LogOut,
  Menu,
  X,
  Search,
  CheckCircle2,
  AlertCircle,
  Phone,
  MapPin,
  Heart,
  Mail,
  Info
} from 'lucide-react';
import LandingPage from './components/LandingPage';
import ReportForm from './components/ReportForm';
import AdminDashboard from './components/AdminDashboard';
import TrackReport from './components/TrackReport';
import { SocialPlatformIcon, SOCIAL_PLATFORM_META } from './components/SocialIcon';
import { 
  CitizenReport, 
  Slide, 
  CandidateProfile, 
  NewsItem, 
  ServiceContent, 
  EmergencyContact,
  SocialLink
} from './types';
import { 
  INITIAL_REPORTS, 
  INITIAL_SLIDES, 
  INITIAL_CANDIDATE_DATA, 
  INITIAL_NEWS, 
  INITIAL_SERVICES,
  INITIAL_EMERGENCY_CONTACTS,
  INITIAL_SOCIAL_LINKS
} from './constants';
import { 
  auth, 
  loginWithGoogle, 
  loginWithGoogleRedirect,
  checkGoogleRedirectResult,
  formatGoogleAuthError,
  logoutUser, 
  subscribeReports, 
  subscribeSlides, 
  subscribeServices, 
  subscribeNews, 
  subscribeCandidateProfile, 
  subscribeEmergencyContacts,
  subscribeSocialLinks,
  testConnection,
  AUTHORIZED_ADMIN_EMAILS,
  checkIsAdmin,
  canWriteAdminToDb,
  FormattedAuthError
} from './services/firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';

const App: React.FC = () => {
  const [reports, setReports] = useState<CitizenReport[]>(() => {
    const saved = localStorage.getItem('badalgachhi_reports');
    return saved ? JSON.parse(saved) : INITIAL_REPORTS;
  });

  const [slides, setSlides] = useState<Slide[]>(() => {
    const saved = localStorage.getItem('badalgachhi_slides');
    return saved ? JSON.parse(saved) : INITIAL_SLIDES;
  });

  const [mpData, setMpData] = useState<CandidateProfile>(() => {
    const saved = localStorage.getItem('badalgachhi_portfolio');
    return saved ? JSON.parse(saved) : INITIAL_CANDIDATE_DATA;
  });

  const [news, setNews] = useState<NewsItem[]>(() => {
    const saved = localStorage.getItem('badalgachhi_news');
    return saved ? JSON.parse(saved) : INITIAL_NEWS;
  });

  const [services, setServices] = useState<ServiceContent[]>(() => {
    const saved = localStorage.getItem('badalgachhi_services');
    return saved ? JSON.parse(saved) : INITIAL_SERVICES;
  });

  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>(() => {
    const saved = localStorage.getItem('badalgachhi_emergency');
    return saved ? JSON.parse(saved) : INITIAL_EMERGENCY_CONTACTS;
  });

  const [socialLinks, setSocialLinks] = useState<SocialLink[]>(() => {
    try {
      const saved = localStorage.getItem('badalgachhi_social_links');
      return saved ? JSON.parse(saved) : INITIAL_SOCIAL_LINKS;
    } catch {
      return INITIAL_SOCIAL_LINKS;
    }
  });

  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);

  const isCloudAdmin = Boolean(
    currentUser && checkIsAdmin(currentUser.email, mpData.authorizedEmails)
  );
  const isAdminLoggedIn = isCloudAdmin || isDemoMode;

  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  // Dynamic page title sync based on candidate profile
  useEffect(() => {
    if (mpData.name) {
      document.title = `${mpData.name} - ${mpData.designation} | ${mpData.union}`;
    }
  }, [mpData]);

  // Test Firebase connection and handle any pending Google redirect login on mount
  useEffect(() => {
    testConnection();
    // Clear legacy unauthenticated admin session flag so Firebase Auth is always authoritative
    localStorage.removeItem('badalgachhi_admin_session');

    checkGoogleRedirectResult()
      .then((user) => {
        if (user) {
          setCurrentUser(user);
          if (checkIsAdmin(user.email, mpData.authorizedEmails)) {
            setIsDemoMode(false);
            showToast('অ্যাডমিন প্যানেলে স্বাগতম!');
          } else {
            showToast(`লগইনকৃত ইমেইল (${user.email}) অনুমোদিত অ্যাডমিন তালিকায় নেই।`, 'error');
          }
        }
      })
      .catch((err) => {
        const info = formatGoogleAuthError(err);
        showToast(info.message, 'error');
      });
  }, []);

  // Sync auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (user && checkIsAdmin(user.email, mpData.authorizedEmails)) {
        setIsDemoMode(false);
      }
    });
    return () => unsubscribe();
  }, [mpData.authorizedEmails]);

  // Realtime Firestore subscriptions with fallback
  useEffect(() => {
    const unsubReports = subscribeReports((updated) => {
      if (updated && updated.length > 0) setReports(updated);
    });
    const unsubSlides = subscribeSlides((updated) => {
      if (updated && updated.length > 0) setSlides(updated);
    });
    const unsubServices = subscribeServices((updated) => {
      if (updated && updated.length > 0) setServices(updated);
    });
    const unsubNews = subscribeNews((updated) => {
      if (updated && updated.length > 0) setNews(updated);
    });
    const unsubProfile = subscribeCandidateProfile((updated) => {
      if (updated && updated.name) setMpData(updated);
    });
    const unsubEmergency = subscribeEmergencyContacts((updated) => {
      if (updated && updated.length > 0) setEmergencyContacts(updated);
    });
    let hasFirestoreSocialDocs = false;
    const unsubSocial = subscribeSocialLinks((updated) => {
      if (updated && updated.length > 0) {
        hasFirestoreSocialDocs = true;
        setSocialLinks(updated);
      } else if (hasFirestoreSocialDocs) {
        setSocialLinks([]);
      }
    });

    return () => {
      unsubReports();
      unsubSlides();
      unsubServices();
      unsubNews();
      unsubProfile();
      unsubEmergency();
      unsubSocial();
    };
  }, []);

  // Save to local cache as backup
  useEffect(() => {
    localStorage.setItem('badalgachhi_reports', JSON.stringify(reports));
  }, [reports]);

  useEffect(() => {
    try {
      localStorage.setItem('badalgachhi_slides', JSON.stringify(slides));
    } catch (err) {
      console.warn('Local slide cache quota exceeded:', err);
    }
  }, [slides]);

  useEffect(() => {
    localStorage.setItem('badalgachhi_portfolio', JSON.stringify(mpData));
  }, [mpData]);

  useEffect(() => {
    localStorage.setItem('badalgachhi_news', JSON.stringify(news));
  }, [news]);

  useEffect(() => {
    localStorage.setItem('badalgachhi_services', JSON.stringify(services));
  }, [services]);

  useEffect(() => {
    localStorage.setItem('badalgachhi_social_links', JSON.stringify(socialLinks));
  }, [socialLinks]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3500);
  };

  const addReport = (newReport: CitizenReport) => {
    setReports(prev => [newReport, ...prev.filter(r => r.id !== newReport.id)]);
    showToast('রিপোর্ট সফলভাবে জমা হয়েছে!');
  };

  const updateReportStatus = (id: string, status: CitizenReport['status'], notes?: string) => {
    setReports(prev => prev.map(report => 
      report.id === id ? { ...report, status, adminNotes: notes } : report
    ));
    showToast('রিপোর্ট স্ট্যাটাস আপডেট করা হয়েছে');
  };

  const deleteReport = (id: string) => {
    setReports(prev => prev.filter(r => r.id !== id));
    showToast('রিপোর্ট মুছে ফেলা হয়েছে', 'error');
  };

  const handleAdminLogout = async () => {
    try {
      await logoutUser();
    } catch (err) {
      console.warn('Logout warning:', err);
    }
    setIsDemoMode(false);
    localStorage.removeItem('badalgachhi_admin_session');
    showToast('সফলভাবে লগআউট করা হয়েছে');
  };

  const handleCloudAdminLogin = async (): Promise<boolean> => {
    try {
      const user = await loginWithGoogle();
      if (checkIsAdmin(user.email, mpData.authorizedEmails)) {
        setCurrentUser(user);
        setIsDemoMode(false);
        showToast('অ্যাডমিন প্যানেলে স্বাগতম! ডাটাবেস সিঙ্ক সক্রিয় হয়েছে।');
        return true;
      }
      showToast(`আপনার ইমেইল (${user.email}) অনুমোদিত অ্যাডমিন তালিকায় নেই।`, 'error');
      return false;
    } catch (err) {
      const info = formatGoogleAuthError(err);
      if (info.code === 'auth/popup-blocked' && typeof window !== 'undefined' && window.self === window.top) {
        try {
          await loginWithGoogleRedirect();
          return false;
        } catch (redirectErr) {
          const redirectInfo = formatGoogleAuthError(redirectErr);
          showToast(redirectInfo.message, 'error');
          return false;
        }
      }
      showToast(info.message, 'error');
      return false;
    }
  };

  return (
    <Router>
      <div className="min-h-screen flex flex-col font-sans bg-slate-50 selection:bg-emerald-100 selection:text-emerald-900">
        
        {/* Navigation Bar */}
        <Navbar 
          isAdmin={isAdminLoggedIn} 
          onLogout={handleAdminLogout} 
          candidateName={mpData.name}
          union={mpData.union}
          candidateImage={mpData.image}
        />
        
        {/* Toast Notification */}
        {notification && (
          <div className={`fixed top-24 right-6 z-[100] animate-in slide-in-from-right-10 duration-300 p-4 sm:p-5 rounded-2xl shadow-2xl flex items-center space-x-3 border ${
            notification.type === 'success' 
              ? 'bg-white text-emerald-700 border-emerald-200' 
              : 'bg-white text-red-600 border-red-200'
          }`}>
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-6 h-6 text-red-600 shrink-0" />
            )}
            <span className="font-black text-xs sm:text-sm tracking-wide">{notification.message}</span>
          </div>
        )}

        {/* Main Routes */}
        <main className="flex-grow">
          <Routes>
            <Route 
              path="/" 
              element={
                <LandingPage 
                  slides={slides} 
                  mpData={mpData} 
                  news={news} 
                  services={services}
                  emergencyContacts={emergencyContacts}
                />
              } 
            />
            <Route path="/report" element={<ReportForm onSubmit={addReport} candidate={mpData} />} />
            <Route path="/track" element={<TrackReport reports={reports} candidate={mpData} />} />
            <Route 
              path="/admin" 
              element={
                isAdminLoggedIn ? (
                  <AdminDashboard 
                    reports={reports} 
                    slides={slides}
                    mpData={mpData}
                    news={news}
                    services={services}
                    emergencyContacts={emergencyContacts}
                    socialLinks={socialLinks}
                    isCloudAdmin={isCloudAdmin && canWriteAdminToDb(mpData.authorizedEmails)}
                    onCloudLogin={handleCloudAdminLogin}
                    onUpdateStatus={updateReportStatus} 
                    onDeleteReport={deleteReport}
                    setSlides={setSlides}
                    setMpData={setMpData}
                    setNews={setNews}
                    setServices={setServices}
                    setEmergencyContacts={setEmergencyContacts}
                    setSocialLinks={setSocialLinks}
                    showToast={showToast}
                    onLogout={handleAdminLogout}
                  />
                ) : (
                  <AdminLogin 
                    currentUser={currentUser}
                    candidate={mpData}
                    onLoginSuccess={(user) => {
                      setCurrentUser(user);
                      setIsDemoMode(false);
                      showToast('অ্যাডমিন প্যানেলে স্বাগতম!');
                    }}
                    onEnterDemoMode={() => {
                      setIsDemoMode(true);
                      showToast('লোকাল প্রিভিউ মোডে প্রবেশ করা হয়েছে (ডাটাবেস সিঙ্ক বন্ধ)');
                    }}
                  />
                )
              } 
            />
          </Routes>
        </main>

        {/* Global Footer */}
        <Footer candidate={mpData} socialLinks={socialLinks} />
      </div>
    </Router>
  );
};

// NAVBAR COMPONENT
const Navbar: React.FC<{ 
  isAdmin: boolean; 
  onLogout: () => void;
  candidateName: string;
  union: string;
  candidateImage?: string;
}> = ({ isAdmin, onLogout, candidateName, union, candidateImage }) => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { name: 'হোম', path: '/', icon: Home },
    { name: 'সমস্যা জানান', path: '/report', icon: PlusCircle },
    { name: 'ট্র্যাক রিপোর্ট', path: '/track', icon: Search },
  ];

  return (
    <nav className="bg-white/95 backdrop-blur-xl border-b border-emerald-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 sm:h-20 items-center gap-4">
          
          {/* Logo & Candidate Identity */}
          <Link to="/" className="flex items-center space-x-3 group min-w-0">
            <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-2xl overflow-hidden border-2 border-emerald-600 shadow-md group-hover:scale-105 transition-transform bg-emerald-900 shrink-0">
              <img 
                src={candidateImage || '/assets/aistudio/FB_IMG_1793299488752_13af9b31.jpg'} 
                alt={candidateName} 
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-base sm:text-lg lg:text-xl font-black text-slate-900 leading-tight group-hover:text-emerald-700 transition-colors truncate">
                {candidateName}
              </span>
              <span className="text-[10px] sm:text-[11px] text-emerald-700 font-bold tracking-wide truncate">
                চেয়ারম্যান পদপ্রার্থী • {union}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-2 xl:gap-4 shrink-0">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center space-x-1.5 font-bold text-sm px-3.5 py-2 rounded-xl transition-all whitespace-nowrap shrink-0 ${
                    isActive 
                      ? 'bg-emerald-50 text-emerald-700 shadow-sm font-black' 
                      : 'text-slate-600 hover:text-emerald-600 hover:bg-slate-50'
                  }`}
                >
                  <link.icon className="w-4 h-4 shrink-0" />
                  <span>{link.name}</span>
                </Link>
              );
            })}

            {isAdmin && (
              <button 
                onClick={onLogout}
                className="flex items-center space-x-1.5 text-red-600 hover:text-white hover:bg-red-600 font-bold px-3.5 py-2 rounded-xl transition-all text-xs border border-red-200 hover:border-red-600 whitespace-nowrap shrink-0"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>লগআউট</span>
              </button>
            )}
          </div>

          {/* Mobile / Tablet Menu Button */}
          <div className="lg:hidden flex items-center shrink-0">
            <button 
              onClick={() => setIsOpen(!isOpen)} 
              className="p-2.5 rounded-xl text-slate-700 hover:bg-slate-100"
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6 text-emerald-800" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isOpen && (
        <div className="lg:hidden bg-white border-b border-emerald-100 py-4 px-4 space-y-2 animate-in slide-in-from-top-3 shadow-xl">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setIsOpen(false)}
              className={`flex items-center space-x-3 py-3 px-4 rounded-xl font-bold text-sm ${
                location.pathname === link.path 
                  ? 'bg-emerald-50 text-emerald-700 font-black' 
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <link.icon className="w-5 h-5 text-emerald-600" />
              <span>{link.name}</span>
            </Link>
          ))}
          {isAdmin && (
            <button 
              onClick={() => { setIsOpen(false); onLogout(); }} 
              className="flex items-center space-x-3 text-red-600 font-bold py-3 px-4 rounded-xl bg-red-50 w-full text-left text-sm"
            >
              <LogOut className="w-5 h-5" />
              <span>লগআউট করুন</span>
            </button>
          )}
        </div>
      )}
    </nav>
  );
};

// ADMIN LOGIN WITH GOOGLE AUTH
const AdminLogin: React.FC<{ 
  currentUser: FirebaseUser | null;
  candidate?: CandidateProfile;
  onLoginSuccess: (user: FirebaseUser) => void;
  onEnterDemoMode: () => void;
}> = ({ currentUser, candidate, onLoginSuccess, onEnterDemoMode }) => {
  const [errorInfo, setErrorInfo] = useState<FormattedAuthError | null>(null);
  const [unauthorizedEmailError, setUnauthorizedEmailError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedDomain, setCopiedDomain] = useState(false);

  const isInsideIframe = typeof window !== 'undefined' && window.self !== window.top;
  const currentUrl = typeof window !== 'undefined' ? window.location.href : '/admin';

  const allowedEmails = Array.from(
    new Set([
      ...AUTHORIZED_ADMIN_EMAILS,
      ...(candidate?.authorizedEmails || [])
    ].map(e => e.toLowerCase().trim()).filter(Boolean))
  );

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setErrorInfo(null);
    setUnauthorizedEmailError('');
    try {
      const user = await loginWithGoogle();
      if (checkIsAdmin(user.email, candidate?.authorizedEmails)) {
        onLoginSuccess(user);
      } else {
        setUnauthorizedEmailError(`আপনার লগইনকৃত ইমেইল: ${user.email}। এডমিন প্যানেলের অনুমোদিত ইমেইল: ${allowedEmails.join(', ')}।`);
      }
    } catch (err) {
      const info = formatGoogleAuthError(err);
      // In standalone browser tabs (not inside an iframe), auto-fallback to redirect when popup is blocked
      if (info.code === 'auth/popup-blocked' && !isInsideIframe) {
        try {
          await loginWithGoogleRedirect();
          return;
        } catch (redirectErr) {
          setErrorInfo(formatGoogleAuthError(redirectErr));
          setIsLoading(false);
          return;
        }
      }
      setErrorInfo(info);
    }
    setIsLoading(false);
  };

  const handleRedirectSignIn = async () => {
    setIsLoading(true);
    setErrorInfo(null);
    setUnauthorizedEmailError('');
    try {
      await loginWithGoogleRedirect();
    } catch (err) {
      setErrorInfo(formatGoogleAuthError(err));
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white p-8 sm:p-10 rounded-3xl shadow-xl border border-slate-200/80 text-center animate-in zoom-in-95 duration-200">
        
        {/* Candidate Icon / Avatar */}
        <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-emerald-600 mx-auto mb-4 shadow-lg bg-emerald-900">
          <img 
            src={candidate?.image || '/assets/aistudio/FB_IMG_1793299488752_13af9b31.jpg'} 
            alt={candidate?.name || 'প্রার্থী'} 
            className="w-full h-full object-cover"
          />
        </div>

        <div className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black uppercase tracking-wider mb-2">
          {candidate?.union || '১ নং বদলগাছী ইউনিয়ন পরিষদ'}
        </div>

        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mb-2">
          অ্যাডমিন প্যানেল প্রবেশ
        </h2>
        <p className="text-slate-500 text-xs sm:text-sm mb-6 leading-relaxed">
          {candidate?.name || 'চেয়ারম্যান পদপ্রার্থী'} এর ডিজিটাল সেবা, ক্যাম্পেইন স্লাইডশো, সংবাদ এবং নাগরিক রিপোর্ট ব্যবস্থাপনার জন্য অফিসিয়াল গুগল অ্যাকাউন্টে সাইন-ইন করুন।
        </p>

        {/* Authorized Email Card */}
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 mb-6 text-left">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">অনুমোদিত অ্যাডমিন ইমেইলসমূহ:</p>
          <div className="space-y-1 mt-1">
            {allowedEmails.map((em, i) => (
              <p key={i} className="text-xs font-mono font-bold text-emerald-800">• {em}</p>
            ))}
          </div>
        </div>

        {unauthorizedEmailError && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl text-xs mb-6 text-left space-y-2">
            <p className="font-bold flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{unauthorizedEmailError}</span>
            </p>
            {currentUser && !checkIsAdmin(currentUser.email, candidate?.authorizedEmails) && (
              <div className="pt-2 border-t border-red-200">
                <button
                  onClick={onEnterDemoMode}
                  className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-2 rounded-xl text-xs transition-colors"
                >
                  লোকাল প্রিভিউ মোডে দেখুন (ডাটাবেসে সেভ হবে না)
                </button>
              </div>
            )}
          </div>
        )}

        {errorInfo && (
          <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-2xl text-xs mb-6 text-left space-y-3">
            <p className="font-bold flex items-start gap-2 leading-relaxed">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
              <span>{errorInfo.message}</span>
            </p>

            {errorInfo.isDomainError && errorInfo.hostname && (
              <div className="bg-white/90 border border-red-200 rounded-xl p-2.5 flex items-center justify-between gap-2">
                <code className="text-[11px] font-mono text-slate-800 truncate">{errorInfo.hostname}</code>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(errorInfo.hostname);
                    setCopiedDomain(true);
                    setTimeout(() => setCopiedDomain(false), 2000);
                  }}
                  className="shrink-0 bg-slate-900 text-white px-2.5 py-1 rounded-lg text-[11px] font-bold"
                >
                  {copiedDomain ? 'কপি হয়েছে' : 'ডোমেইন কপি'}
                </button>
              </div>
            )}

            {errorInfo.isPopupError && (
              <div className="pt-2 border-t border-red-200 flex flex-col gap-2">
                {isInsideIframe && (
                  <a
                    href={currentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full text-center bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2.5 px-3 rounded-xl text-xs transition-colors"
                  >
                    নতুন ট্যাবে অ্যাপ খুলে Google লগইন করুন
                  </a>
                )}
                {!isInsideIframe && (
                  <button
                    type="button"
                    onClick={handleRedirectSignIn}
                    disabled={isLoading}
                    className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2.5 px-3 rounded-xl text-xs transition-colors disabled:opacity-50"
                  >
                    পপ-আপ ছাড়া Redirect পদ্ধতিতে সাইন ইন করুন
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Google Login Button */}
        <button
          onClick={handleGoogleSignIn}
          disabled={isLoading}
          className="w-full bg-slate-900 hover:bg-slate-800 text-white font-black py-4 px-6 rounded-2xl shadow-xl flex items-center justify-center space-x-3 transition-all hover:scale-102 active:scale-95 disabled:opacity-50 text-sm"
        >
          {/* Google SVG */}
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>{isLoading ? 'যাচাই করা হচ্ছে...' : 'Google দিয়ে সাইন ইন করুন'}</span>
        </button>

        {/* Explicit local-only preview option without Firestore writes */}
        <div className="mt-4 pt-4 border-t border-slate-100">
          <button
            onClick={onEnterDemoMode}
            className="text-xs text-slate-500 hover:text-emerald-700 font-semibold"
          >
            অথবা লোকাল প্রিভিউ মোডে দেখুন (ডাটাবেসে সেভ হবে না)
          </button>
        </div>

      </div>
    </div>
  );
};

// FOOTER COMPONENT
const Footer: React.FC<{ candidate: CandidateProfile; socialLinks: SocialLink[] }> = ({
  candidate,
  socialLinks
}) => {
  const navigate = useNavigate();
  const heartClickCountRef = useRef(0);
  const heartClickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeSocialLinks = socialLinks.filter(link => link.isActive !== false && link.url);

  useEffect(() => {
    return () => {
      if (heartClickTimerRef.current) {
        clearTimeout(heartClickTimerRef.current);
      }
    };
  }, []);

  const handleHeartTripleClick = () => {
    heartClickCountRef.current += 1;

    if (heartClickTimerRef.current) {
      clearTimeout(heartClickTimerRef.current);
    }

    if (heartClickCountRef.current >= 3) {
      heartClickCountRef.current = 0;
      navigate('/admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    heartClickTimerRef.current = setTimeout(() => {
      heartClickCountRef.current = 0;
    }, 2000);
  };

  return (
    <footer className="bg-slate-900 text-white pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-slate-800">
          
          {/* Col 1: Candidate Slogan, Address, Hotline, Custom Info & Social Media */}
          <div className="md:col-span-2 space-y-5">
            {( (candidate.footerShowImage !== false && candidate.image?.trim()) || candidate.name?.trim() || candidate.designation?.trim() || candidate.union?.trim() ) && (
              <div className="flex items-center space-x-3">
                {candidate.footerShowImage !== false && candidate.image?.trim() && (
                  <img 
                    src={candidate.image.trim()} 
                    alt={candidate.name || 'প্রার্থী'} 
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-xl object-cover border-2 border-emerald-500 shrink-0"
                  />
                )}
                <div>
                  {candidate.name?.trim() && (
                    <h4 className="font-black text-xl text-white">{candidate.name}</h4>
                  )}
                  {(candidate.designation?.trim() || candidate.union?.trim()) && (
                    <p className="text-xs text-emerald-400 font-bold">
                      {[candidate.designation?.trim(), candidate.union?.trim()].filter(Boolean).join(' • ')}
                    </p>
                  )}
                </div>
              </div>
            )}

            {candidate.footerShowSlogan !== false && (candidate.slogan?.trim() || candidate.sloganSecondary?.trim()) && (
              <p className="text-slate-400 text-sm leading-relaxed max-w-md">
                &ldquo;{[candidate.slogan?.trim(), candidate.sloganSecondary?.trim()].filter(Boolean).join(' — ')}&rdquo;
              </p>
            )}

            {(
              (candidate.footerShowAddress !== false && Boolean(candidate.officeAddress?.trim())) ||
              (candidate.footerShowHotline !== false && Boolean(candidate.phone?.trim())) ||
              (candidate.footerExtraLines || []).some(line => line.isActive !== false && line.text?.trim())
            ) && (
              <div className="text-xs text-slate-400 space-y-1.5">
                {candidate.footerShowAddress !== false && candidate.officeAddress?.trim() && (
                  <p className="flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{candidate.officeAddress.trim()}</span>
                  </p>
                )}
                {candidate.footerShowHotline !== false && candidate.phone?.trim() && (
                  <p className="flex items-start gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>হটলাইন: {candidate.phone.trim()}</span>
                  </p>
                )}
                {(candidate.footerExtraLines || [])
                  .filter(line => line.isActive !== false && line.text?.trim())
                  .map(line => (
                    <p key={line.id} className="flex items-start gap-1.5">
                      {line.icon === 'map' && <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />}
                      {line.icon === 'phone' && <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />}
                      {line.icon === 'mail' && <Mail className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />}
                      {(!line.icon || line.icon === 'info') && <Info className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />}
                      <span>{line.text.trim()}</span>
                    </p>
                  ))}
              </div>
            )}

            {candidate.footerShowSocial !== false && activeSocialLinks.length > 0 && (
              <div className="pt-2">
                <h5 className="font-black text-[11px] uppercase tracking-widest text-emerald-400 mb-3">
                  {candidate.footerSocialHeading?.trim() || 'সামাজিক যোগাযোগ মাধ্যম'}
                </h5>
                <div className="flex flex-wrap items-center gap-2.5">
                  {activeSocialLinks.map((link) => {
                    const meta = SOCIAL_PLATFORM_META[link.platform] || SOCIAL_PLATFORM_META.Website;
                    return (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={link.label || meta.defaultLabel}
                        aria-label={link.label || meta.defaultLabel}
                        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800/90 border border-slate-700 text-slate-200 text-xs font-bold transition-all duration-200 hover:-translate-y-0.5 shadow-sm ${meta.footerHoverClass}`}
                      >
                        <SocialPlatformIcon platform={link.platform} className="w-4 h-4 shrink-0" />
                        <span>{link.label || meta.defaultLabel}</span>
                      </a>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Col 2: Fast Navigation */}
          <div>
            <h5 className="font-black text-xs uppercase tracking-widest text-emerald-400 mb-4">দ্রুত লিংক</h5>
            <ul className="space-y-2 text-sm text-slate-400 font-semibold">
              <li><Link to="/" className="hover:text-emerald-300 transition-colors">হোমপেজ</Link></li>
              <li><Link to="/report" className="hover:text-emerald-300 transition-colors">সমস্যা বা উন্নয়ন প্রস্তাব জানান</Link></li>
              <li><Link to="/track" className="hover:text-emerald-300 transition-colors">জমা দেওয়া রিপোর্ট ট্র্যাক করুন</Link></li>
              <li><a href="#services" className="hover:text-emerald-300 transition-colors">শিক্ষা ও স্বাস্থ্য সেবা</a></li>
              <li><a href="#manifesto" className="hover:text-emerald-300 transition-colors">৯ দফা নির্বাচনী ইশতেহার</a></li>
            </ul>
          </div>

          {/* Col 3: Citizen Support Desk */}
          <div>
            <h5 className="font-black text-xs uppercase tracking-widest text-emerald-400 mb-4">নাগরিক সহায়তা সেল</h5>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              এলাকার যেকোনো সমস্যা সরাসরি জানাতে বা পূর্বের আবেদনের সর্বশেষ অবস্থা দেখতে নাগরিক সেবা পোর্টাল ব্যবহার করুন।
            </p>
            <Link
              to="/report"
              className="inline-flex items-center gap-1.5 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all border border-emerald-600"
            >
              <FileText className="w-3.5 h-3.5" /> সমস্যা বা প্রস্তাব জানান
            </Link>
          </div>

        </div>

        {/* Bottom copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} {candidate.name} — {candidate.designation}, {candidate.union}। সর্বস্বত্ব সংরক্ষিত।</p>
          <p className="flex items-center gap-1">
            <span>জনকল্যাণে ও প্রযুক্তিতে সমৃদ্ধ ইউনিয়ন</span>
            <button
              type="button"
              onClick={handleHeartTripleClick}
              aria-label="ভালোবাসার প্রতীক"
              className="p-1.5 -m-1.5 inline-flex items-center justify-center rounded-full cursor-pointer select-none active:scale-90 transition-transform focus:outline-none"
            >
              <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            </button>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default App;
