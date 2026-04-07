import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../core/db';
import { useLocationStore } from '../store/useLocationStore';
import { useSettingsStore, PerformanceMode } from '../store/useSettingsStore';
import { WidgetRegistry } from '../core/WidgetRegistry';
import { ArrowRight, Check, MapPin, Globe, Cpu } from 'lucide-react'; // +++ أضيف بناءً على طلبك +++

export const OnboardingWizard: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [showInput, setShowInput] = useState(false);
  
  // Step 2 state
  const [locationStatus, setLocationStatus] = useState<'pending' | 'syncing' | 'locked' | 'denied'>('pending');
  const [locationText, setLocationText] = useState('Aligning with your universe...');
  const [manualCity, setManualCity] = useState('');
  
  // Step 3 state
  const [activeApps, setActiveApps] = useState<Record<string, boolean>>({});
  
  // Step 4 state
  const [deviceMemory, setDeviceMemory] = useState<number | null>(null);
  const [recommendedMode, setRecommendedMode] = useState<PerformanceMode>('high');
  const [isFinishing, setIsFinishing] = useState(false);

  const fetchUserLocation = useLocationStore(state => state.fetchUserLocation);
  const { setPerformanceMode } = useSettingsStore();

  useEffect(() => {
    // Step 1: Show input after 1.5s
    if (step === 1) {
      const timer = setTimeout(() => setShowInput(true), 1500);
      return () => clearTimeout(timer);
    }
  }, [step]);

  useEffect(() => {
    // Initialize active apps
    const initialApps: Record<string, boolean> = {};
    WidgetRegistry.getAll().forEach(app => {
      initialApps[app.id] = true; // Default all to active
    });
    setActiveApps(initialApps);

    // Check memory
    if ('deviceMemory' in navigator) {
      const mem = (navigator as any).deviceMemory;
      setDeviceMemory(mem);
      if (mem < 8) {
        setRecommendedMode('lite');
      } else {
        setRecommendedMode('high');
      }
    } else {
      setRecommendedMode('lite'); // Default to lite if unknown
    }
  }, []);

  const handleNextStep1 = () => {
    if (name.trim()) setStep(2);
  };

  const handleKeyDownStep1 = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleNextStep1();
  };

  const requestLocation = () => {
    setLocationStatus('syncing');
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          // Simulate a high-tech data sync
          setTimeout(() => {
            setLocationStatus('locked');
            setLocationText('Coordinates locked. Calibrating Hijri & Coptic calendars...');
            // Actually fetch location data in the background
            fetchUserLocation();
            setTimeout(() => setStep(3), 2500);
          }, 1500);
        },
        (error) => {
          setLocationStatus('denied');
          setLocationText('Location access denied. Please enter manually.');
        }
      );
    } else {
      setLocationStatus('denied');
      setLocationText('Geolocation not supported. Please enter manually.');
    }
  };

  useEffect(() => {
    if (step === 2 && locationStatus === 'pending') {
      const timer = setTimeout(() => requestLocation(), 1000);
      return () => clearTimeout(timer);
    }
  }, [step, locationStatus]);

  const handleManualLocationSubmit = () => {
    if (manualCity.trim()) {
      setLocationStatus('locked');
      setLocationText(`Coordinates locked: ${manualCity}. Calibrating...`);
      setTimeout(() => setStep(3), 2000);
    }
  };

  const handleFinish = async () => {
    setIsFinishing(true);
    
    // Save Name
    await db.userSettings.put({ key: 'userName', value: name });
    
    // Save Fleet Setup
    const registeredApps = WidgetRegistry.getAll();
    const appsToAdd = registeredApps.map((app, index) => ({
      id: app.id,
      title: app.title,
      isActive: activeApps[app.id] ? 1 : 0,
      visibilityMode: 'always_on' as const,
      order: index
    }));
    await db.appRegistry.clear();
    await db.appRegistry.bulkAdd(appsToAdd);
    
    // Save Performance Mode
    setPerformanceMode(recommendedMode);
    await db.userSettings.put({ key: 'performanceMode', value: recommendedMode });
    
    // Mark Onboarding Complete
    await db.userSettings.put({ key: 'onboardingCompleted', value: true });
    
    setTimeout(() => {
      onComplete();
    }, 1000); // Wait for zoom-in fade out animation
  };

  const slideVariants = {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" as const } },
    exit: { opacity: 0, y: -30, transition: { duration: 0.5, ease: "easeIn" as const } }
  };

  return (
    <AnimatePresence>
      {!isFinishing && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.5, transition: { duration: 1, ease: "easeInOut" } }}
          className="fixed inset-0 bg-[#0F172A] text-white flex flex-col items-center justify-center overflow-hidden z-50 font-sans"
        >
          {/* Subtle moving star-field */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[...Array(100)].map((_, i) => (
              <div 
                key={i} 
                className="absolute bg-white rounded-full opacity-20"
                style={{
                  width: Math.random() * 2 + 'px',
                  height: Math.random() * 2 + 'px',
                  top: Math.random() * 100 + '%',
                  left: Math.random() * 100 + '%',
                  animation: `twinkle ${Math.random() * 5 + 3}s linear infinite`,
                  animationDelay: `${Math.random() * 5}s`
                }} 
              />
            ))}
          </div>

          <AnimatePresence mode="wait">
            {/* STEP 1: The Identity */}
            {step === 1 && (
              <motion.div 
                key="step1"
                variants={slideVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="relative z-10 flex flex-col items-center w-full max-w-md px-6"
              >
                <motion.h1 
                  initial={{ opacity: 0, filter: 'blur(10px)' }}
                  animate={{ opacity: 1, filter: 'blur(0px)' }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  className="text-3xl font-light tracking-widest mb-12 text-center text-white/90 drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]"
                >
                  Welcome to your Life OS.
                </motion.h1>
                
                <AnimatePresence>
                  {showInput && (
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className="w-full flex flex-col items-center"
                    >
                      <p className="text-slate-400 mb-4 text-sm tracking-widest uppercase">What should I call you?</p>
                      <div className="relative w-full max-w-xs">
                        <input 
                          type="text" 
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          onKeyDown={handleKeyDownStep1}
                          autoFocus
                          className="w-full bg-transparent border-b border-slate-700 px-4 py-3 text-center text-2xl text-white focus:outline-none focus:border-[#38BDF8] transition-colors placeholder:text-slate-700"
                          placeholder="e.g., Ahmed"
                        />
                        <AnimatePresence>
                          {name.trim() && (
                            <motion.button
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.8 }}
                              onClick={handleNextStep1}
                              className="absolute right-0 top-1/2 -translate-y-1/2 text-[#38BDF8] hover:text-white transition-colors drop-shadow-[0_0_8px_rgba(56,189,248,0.8)]"
                            >
                              <ArrowRight size={24} />
                            </motion.button>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {/* STEP 2: The Alignment */}
            {step === 2 && (
              <motion.div 
                key="step2"
                variants={slideVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="relative z-10 flex flex-col items-center w-full max-w-md px-6 text-center"
              >
                <div className="relative w-40 h-40 mb-12 flex items-center justify-center">
                  {/* Radar rings */}
                  <div className="absolute inset-0 border border-[#38BDF8]/30 rounded-full animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite]" />
                  <div className="absolute inset-4 border border-[#38BDF8]/20 rounded-full animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite_1s]" />
                  <div className="absolute inset-8 border border-[#38BDF8]/10 rounded-full animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite_2s]" />
                  
                  {/* Radar sweep */}
                  <div className="absolute inset-0 rounded-full overflow-hidden">
                    <div className="w-1/2 h-full bg-gradient-to-r from-transparent to-[#38BDF8]/20 origin-right animate-[spin_2s_linear_infinite]" />
                  </div>
                  
                  <Globe className={`text-[#38BDF8] ${locationStatus === 'syncing' ? 'animate-pulse' : ''}`} size={48} />
                </div>
                
                <h2 className="text-xl font-light tracking-wide mb-4 text-[#38BDF8] drop-shadow-[0_0_10px_rgba(56,189,248,0.5)]">
                  {locationText}
                </h2>

                {locationStatus === 'denied' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-xs mt-6 flex flex-col items-center gap-4"
                  >
                    <div className="relative w-full">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input 
                        type="text" 
                        value={manualCity}
                        onChange={(e) => setManualCity(e.target.value)}
                        className="w-full bg-[#1E293B]/40 border border-slate-700 rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-[#38BDF8] transition-colors"
                        placeholder="City, Country"
                      />
                    </div>
                    <button 
                      onClick={handleManualLocationSubmit}
                      disabled={!manualCity.trim()}
                      className="w-full bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/50 py-3 rounded-lg font-medium disabled:opacity-50 transition-all hover:bg-[#38BDF8]/30"
                    >
                      Confirm Location
                    </button>
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* STEP 3: The Fleet Assembly */}
            {step === 3 && (
              <motion.div 
                key="step3"
                variants={slideVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="relative z-10 flex flex-col items-center w-full max-w-2xl px-6"
              >
                <h2 className="text-3xl font-light tracking-widest mb-2 text-center">Assemble your tools.</h2>
                <p className="text-slate-400 mb-8 text-center text-sm tracking-wide">Select the micro-apps to activate in your Life OS.</p>
                
                <div className="w-full grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-h-[50vh] overflow-y-auto pr-2 custom-scrollbar pb-4">
                  {WidgetRegistry.getAll().map(app => {
                    const isActive = activeApps[app.id];
                    return (
                      <button
                        key={app.id}
                        onClick={() => setActiveApps(prev => ({ ...prev, [app.id]: !prev[app.id] }))}
                        className={`relative flex flex-col items-center justify-center p-4 rounded-2xl border transition-all duration-300 ${
                          isActive
                            ? 'bg-[#1E293B]/60 border-[#38BDF8] shadow-[0_0_15px_rgba(56,189,248,0.2)]'
                            : 'bg-[#1E293B]/40 border-transparent opacity-60 hover:opacity-80'
                        }`}
                        style={{ backdropFilter: 'blur(10px)' }}
                      >
                        <div className="mb-2 text-2xl">{app.icon}</div>
                        <span className="text-xs font-medium text-center leading-tight">{app.title}</span>
                        
                        <AnimatePresence>
                          {isActive && (
                            <motion.div 
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              exit={{ scale: 0 }}
                              className="absolute top-2 right-2 bg-[#38BDF8] rounded-full p-0.5"
                            >
                              <Check size={12} className="text-[#0F172A]" strokeWidth={3} />
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </button>
                    );
                  })}
                </div>

                <button 
                  onClick={() => setStep(4)}
                  className="mt-8 flex items-center gap-2 text-[#38BDF8] hover:text-white transition-colors drop-shadow-[0_0_8px_rgba(56,189,248,0.8)] tracking-widest uppercase text-sm"
                >
                  Proceed to Engine Room <ArrowRight size={18} />
                </button>
              </motion.div>
            )}

            {/* STEP 4: The Engine Room */}
            {step === 4 && (
              <motion.div 
                key="step4"
                variants={slideVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="relative z-10 flex flex-col items-center w-full max-w-md px-6 text-center"
              >
                {/* Scanning Animation */}
                <div className="relative w-full h-32 mb-8 bg-[#1E293B]/20 rounded-xl border border-slate-800 overflow-hidden flex flex-col justify-center items-center">
                  <motion.div 
                    animate={{ top: ['0%', '100%', '0%'] }}
                    transition={{ duration: 3, ease: "linear", repeat: Infinity }}
                    className="absolute left-0 right-0 h-1 bg-[#38BDF8] shadow-[0_0_15px_rgba(56,189,248,1)] z-20"
                  />
                  <Cpu className="text-slate-500 mb-2 opacity-50" size={32} />
                  <div className="text-xs text-slate-500 font-mono">Assessing Hardware...</div>
                </div>

                <h2 className="text-2xl font-light tracking-wide mb-6">
                  {recommendedMode === 'high' ? 'High Performance Recommended' : 'Lite Mode Recommended'}
                </h2>
                
                <p className="text-slate-400 mb-12 text-sm leading-relaxed">
                  {recommendedMode === 'high' 
                    ? `Detected ~${deviceMemory}GB RAM. Your device can handle full glassmorphism and 60fps liquid animations.`
                    : `Detected ${deviceMemory ? `~${deviceMemory}GB RAM` : 'limited hardware'}. We recommend solid colors and reduced blur for optimal battery and speed.`
                  }
                </p>

                <button 
                  onClick={handleFinish}
                  className="relative flex items-center justify-center w-full max-w-xs bg-gradient-to-r from-[#38BDF8] to-[#1D4ED8] py-4 rounded-full font-bold text-lg shadow-[0_0_30px_rgba(56,189,248,0.4)] transition-all hover:scale-105 hover:shadow-[0_0_40px_rgba(56,189,248,0.6)] group overflow-hidden"
                >
                  <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                  Launch LifeCompanion
                </button>
                
                <button 
                  onClick={() => setRecommendedMode(prev => prev === 'high' ? 'lite' : 'high')}
                  className="mt-6 text-xs text-slate-500 hover:text-slate-300 transition-colors underline underline-offset-4"
                >
                  Switch to {recommendedMode === 'high' ? 'Lite' : 'High'} Mode instead
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <style>{`
            @keyframes twinkle {
              0%, 100% { opacity: 0.1; }
              50% { opacity: 0.8; }
            }
            .custom-scrollbar::-webkit-scrollbar {
              width: 4px;
            }
            .custom-scrollbar::-webkit-scrollbar-track {
              background: transparent;
            }
            .custom-scrollbar::-webkit-scrollbar-thumb {
              background: rgba(56, 189, 248, 0.3);
              border-radius: 4px;
            }
            .custom-scrollbar::-webkit-scrollbar-thumb:hover {
              background: rgba(56, 189, 248, 0.6);
            }
          `}</style>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

