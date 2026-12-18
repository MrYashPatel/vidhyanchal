import React, { useState, useEffect, useRef } from 'react';
import Card from './components/Card';
import ScrollIndicators from './components/ScrollIndicators';
import ContactModal from './components/ContactModal';
import Welcome from './pages/Welcome';
import CustomerReviewForm from './pages/CustomerReviewForm';

function App() {
  const normalizePath = (path) => {
    if (!path) return '/';
    return path.endsWith('/') && path !== '/' ? path.slice(0, -1) : path;
  };

  const getIsCustomerReviewFormPage = () => {
    const path = normalizePath(window.location.pathname);
    const hash = (window.location.hash || '').replace(/^#/, '');

    return (
      path === '/customerreviewform' ||
      path === '/custreviewform' ||
      hash === 'customerreviewform' ||
      hash === 'custreviewform'
    );
  };

  const [isCustomerReviewFormPage, setIsCustomerReviewFormPage] = useState(
    getIsCustomerReviewFormPage(),
  );

  const [rotationAngle, setRotationAngle] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showHomePage, setShowHomePage] = useState(false);
  const touchStartYRef = useRef(0);
  const isFlippingRef = useRef(false);

  // Check if loaded from QR code scan
  useEffect(() => {
    if (window.location.hash === '#contact') {
      setIsModalOpen(true);
    }
  }, []);

  // Manage body class based on view
  useEffect(() => {
    if (isCustomerReviewFormPage) {
      document.body.classList.remove('card-view');
      document.body.classList.remove('split-view');
      return;
    }

    if (showHomePage) {
      document.body.classList.remove('card-view');
      document.body.classList.add('split-view');
    } else {
      document.body.classList.add('card-view');
      document.body.classList.remove('split-view');
    }
  }, [showHomePage, isCustomerReviewFormPage]);

  // Reset card flip state when leaving/entering the standalone form page.
  useEffect(() => {
    if (isCustomerReviewFormPage) setRotationAngle(0);
  }, [isCustomerReviewFormPage]);

  // Keep page content in sync with browser back/forward + hash changes.
  useEffect(() => {
    const onRouteChange = () => setIsCustomerReviewFormPage(getIsCustomerReviewFormPage());
    window.addEventListener('popstate', onRouteChange);
    window.addEventListener('hashchange', onRouteChange);
    return () => {
      window.removeEventListener('popstate', onRouteChange);
      window.removeEventListener('hashchange', onRouteChange);
    };
  }, []);

  const isFlipped = Math.abs(rotationAngle % 360) === 180;

  const triggerFlip = (direction) => {
    if (!direction || isFlippingRef.current) return;
    isFlippingRef.current = true;
    // Accumulate the rotation so repeated swipes in one direction
    // continue in that direction instead of toggling backwards.
    const rotationStep = direction === 'up' ? 180 : -180;
    setRotationAngle(prev => prev + rotationStep);
    setTimeout(() => {
      isFlippingRef.current = false;
    }, 800);
  };

  const handleCardWheel = (e) => {
    if (e.deltaY !== 0) {
      triggerFlip(e.deltaY < 0 ? 'up' : 'down');
    }
  };

  const handleCardTouchStart = (e) => {
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleCardTouchEnd = (e) => {
    const touchEndY = e.changedTouches[0].clientY;
    const deltaY = touchStartYRef.current - touchEndY;
    if (Math.abs(deltaY) > 50) {
      triggerFlip(deltaY > 0 ? 'up' : 'down');
    }
  };

  const handleCardClick = () => {
    if (isFlipped) {
      // If showing back side, open modal
      setIsModalOpen(true);
    } else {
      // If showing front side, go to home page (split screen)
      setShowHomePage(true);
    }
  };

  if (isCustomerReviewFormPage) {
    return (
      <>
        <CustomerReviewForm />
        <ContactModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        />
      </>
    );
  }

  return (
    <>
      <div className={`app-layout ${showHomePage ? 'split-screen' : ''}`}>
        <div
          className={`card-section ${showHomePage ? 'slide-left' : ''}`}
          onWheel={handleCardWheel}
          onTouchStart={handleCardTouchStart}
          onTouchEnd={handleCardTouchEnd}
        >
          <div className="container">
            <Card
              isFlipped={isFlipped}
              rotationAngle={rotationAngle}
              onCardClick={handleCardClick}
            />
          </div>
          {!showHomePage && <ScrollIndicators isFlipped={isFlipped} />}
        </div>

        {showHomePage && (
          <div className="welcome-section">
            <Welcome />
          </div>
        )}
      </div>

      <ContactModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}

export default App;

