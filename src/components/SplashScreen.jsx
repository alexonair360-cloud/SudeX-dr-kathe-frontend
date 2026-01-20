import React, { useEffect, useState } from 'react';
import './SplashScreen.css';

const SplashScreen = ({ onComplete }) => {
    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsVisible(false);
            // Wait for fade out animation to finish before calling onComplete
            setTimeout(() => {
                if (onComplete) onComplete();
            }, 800);
        }, 3000); // Show splash for 3 seconds

        return () => clearTimeout(timer);
    }, [onComplete]);

    if (!isVisible) {
        // We still render it with the fade-out class
    }

    return (
        <div className={`splash-screen-container ${!isVisible ? 'fade-out' : ''}`}>
            <div className="splash-content">
                <div className="splash-logo-wrapper">
                    <img src="/project_logo_gif.gif" alt="Dr Kathe" className="splash-logo" />
                    <div className="splash-glow"></div>
                </div>
                <div className="splash-text-wrapper">
                    <h1 className="splash-title">Dr Kathe</h1>
                    <p className="splash-tagline">"Listen... feel... heal. Real stories. Real emotions"</p>
                </div>
                <div className="splash-loader">
                    <div className="loader-bar"></div>
                </div>
            </div>
            <div className="splash-bg-pattern"></div>
        </div>
    );
};

export default SplashScreen;
