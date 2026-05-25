import { useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AppProvider } from './store/appStore.jsx';
import BottomNav from './components/layout/BottomNav.jsx';
import Dashboard from './pages/Dashboard.jsx';
import SoilFingerprint from './pages/SoilFingerprint.jsx';
import CropAdvisory from './pages/CropAdvisory.jsx';
import IrrigationPlanner from './pages/IrrigationPlanner.jsx';
import CritEngine from './pages/CritEngine.jsx';
import PestDetection from './pages/PestDetection.jsx';
import VoiceAssistant from './pages/VoiceAssistant.jsx';
import toast from 'react-hot-toast';
import './App.css';

/* ── Page transition variants ── */
const pageVariants = {
  initial: { opacity: 0, y: 18, scale: 0.98 },
  animate: { opacity: 1, y: 0,  scale: 1,    transition: { duration: 0.32, ease: [0.25, 0.46, 0.45, 0.94] } },
  exit:    { opacity: 0, y: -12, scale: 0.97, transition: { duration: 0.22, ease: 'easeIn' } },
};

/* ── Global SOS Feature ── */
const GlobalSOS = () => {
  const [sosActive, setSosActive] = useState(false);

  const triggerSOS = () => {
    setSosActive(true);
    setTimeout(() => {
      toast.error('🚨 BROADCAST SENT: Nearby farmers and Agriculture Officer notified of emergency.', { duration: 5000 });
      setSosActive(false);
    }, 2000);
  };

  return (
    <>
      <button className="sos-fab" onClick={() => setSosActive(true)} aria-label="Emergency SOS">
        🚨 SOS
      </button>

      <AnimatePresence>
        {sosActive && (
          <motion.div
            className="sos-modal-overlay"
            key="sos-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="sos-modal"
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            >
              <h2>🚨 ALERT SYSTEM</h2>
              <p>You are about to broadcast an emergency to <strong>14 nearby farmers</strong> and the local <strong>Agri-Officer</strong>.</p>
              <div className="sos-actions">
                <button className="btn btn-secondary" onClick={() => setSosActive(false)}>CANCEL</button>
                <button
                  className="btn btn-danger"
                  onClick={triggerSOS}
                >
                  CONFIRM BROADCAST
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

/* ── Animated Route Wrapper ── */
const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        style={{ flex: 1, display: 'flex', flexDirection: 'column' }}
      >
        <Routes location={location}>
          <Route path="/"           element={<Dashboard />} />
          <Route path="/crop"       element={<CropAdvisory />} />
          <Route path="/irrigate"   element={<IrrigationPlanner />} />
          <Route path="/soil"       element={<SoilFingerprint />} />
          <Route path="/crit"       element={<CritEngine />} />
          <Route path="/pests"      element={<PestDetection />} />
          <Route path="/assistant"  element={<VoiceAssistant />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
};

function App() {
  return (
    <AppProvider>
      <div className="app-shell">
        <main className="app-main">
          <AnimatedRoutes />
        </main>
        <BottomNav />
        <GlobalSOS />
      </div>
    </AppProvider>
  );
}

export default App;
