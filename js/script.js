/**
 * ================================================
 * SIMANTA PARIDA - FIXED PORTFOLIO JAVASCRIPT
 * Clean Bento Grid with Magic Cursor & Three Themes
 * ================================================
 */

(function() {
    'use strict';

    // ================================================
    // GLOBAL VARIABLES & DOM ELEMENTS
    // ================================================
    
    const DOM = {
        cursor: document.querySelector('.custom-cursor'),
        themeToggle: document.querySelector('.theme-toggle'),
        fadeElements: document.querySelectorAll('.fade-in'),
        projectCards: document.querySelectorAll('.project-card'),
        socialIcons: document.querySelectorAll('.social-icon'),
        galleryGrid: document.querySelector('.gallery-grid'),
        emailButton: document.querySelector('.email-btn'),
        toast: document.getElementById('toast'),
        body: document.body,
        html: document.documentElement
    };

    // Performance optimized state
    const STATE = {
        isLoaded: false,
        currentTheme: localStorage.getItem('theme') || 'dark', // Dark theme as default
        themes: ['dark', 'lavender', 'forest'], // Three themes cycle
        cursorTrails: [],
        maxTrails: 6,
        lastMousePos: { x: 0, y: 0 },
        isReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        isMobile: window.innerWidth <= 768,
        isTouch: 'ontouchstart' in window,
        rafId: null
    };

    // ================================================
    // UTILITY FUNCTIONS
    // ================================================
    
    const Utils = {
        // High-performance debounce
        debounce(func, wait, immediate) {
            let timeout;
            return function executedFunction(...args) {
                const later = () => {
                    timeout = null;
                    if (!immediate) func(...args);
                };
                const callNow = immediate && !timeout;
                clearTimeout(timeout);
                timeout = setTimeout(later, wait);
                if (callNow) func(...args);
            };
        },

        // Fast viewport check
        isInViewport(element) {
            if (!element) return false;
            const rect = element.getBoundingClientRect();
            return (
                rect.top < window.innerHeight &&
                rect.bottom > 0 &&
                rect.left < window.innerWidth &&
                rect.right > 0
            );
        },

        // Optimized random number generation
        random(min, max) {
            return Math.random() * (max - min) + min;
        },

        // Fast distance calculation
        getDistance(x1, y1, x2, y2) {
            const dx = x2 - x1;
            const dy = y2 - y1;
            return Math.sqrt(dx * dx + dy * dy);
        }
    };

    // ================================================
    // MAGIC CURSOR SYSTEM (WHITE FOR ALL THEMES)
    // ================================================
    
    class MagicCursor {
        constructor() {
            this.cursor = DOM.cursor;
            this.trails = [];
            this.isVisible = false;
            this.mousePos = { x: 0, y: 0 };
            this.cursorPos = { x: 0, y: 0 };
            this.isHovering = false;
            this.lastTrailTime = 0;
            this.trailThreshold = 20;
            
            if (STATE.isReducedMotion || STATE.isTouch || !this.cursor || STATE.isMobile) {
                this.disable();
                return;
            }
            
            this.init();
        }

        init() {
            this.bindEvents();
            this.startAnimation();
            console.log('✨ Magic cursor initialized');
        }

        disable() {
            if (DOM.body) {
                DOM.body.style.cursor = 'auto';
            }
            if (this.cursor) {
                this.cursor.style.display = 'none';
            }
        }

        bindEvents() {
            // Optimized mouse move
            document.addEventListener('mousemove', (e) => {
                this.mousePos.x = e.clientX;
                this.mousePos.y = e.clientY;
                
                if (!this.isVisible) {
                    this.show();
                }
                
                // Performance-optimized trail creation
                const now = performance.now();
                if (now - this.lastTrailTime > this.trailThreshold) {
                    this.createTrail(e.clientX, e.clientY);
                    this.lastTrailTime = now;
                }
            }, { passive: true });

            // Mouse enter/leave
            document.addEventListener('mouseenter', () => this.show());
            document.addEventListener('mouseleave', () => this.hide());

            // Add hover effects for interactive elements
            this.addHoverEffects();

            // Optimized resize handler
            window.addEventListener('resize', Utils.debounce(() => {
                STATE.isMobile = window.innerWidth <= 768;
                if (STATE.isMobile) {
                    this.disable();
                }
            }, 250));
        }

        show() {
            if (!this.cursor) return;
            this.isVisible = true;
            this.cursor.style.opacity = '1';
        }

        hide() {
            if (!this.cursor) return;
            this.isVisible = false;
            this.cursor.style.opacity = '0';
        }

        addHoverEffects() {
            const interactiveElements = document.querySelectorAll(
                'a, button, .project-card, .social-icon, .gallery-item, .email-btn, .theme-toggle, .glow-button, .action-btn'
            );
            
            interactiveElements.forEach(element => {
                element.addEventListener('mouseenter', () => {
                    this.setHoverState(true);
                }, { passive: true });

                element.addEventListener('mouseleave', () => {
                    this.setHoverState(false);
                }, { passive: true });
            });
        }

        setHoverState(isHovering) {
            if (!this.cursor) return;
            this.isHovering = isHovering;
            this.cursor.classList.toggle('hover', isHovering);
        }

        createTrail(x, y) {
            if (STATE.isReducedMotion) return;
            
            const distance = Utils.getDistance(
                x, y, 
                STATE.lastMousePos.x, 
                STATE.lastMousePos.y
            );

            if (distance > 25) {
                this.addSparkle(x, y);
                STATE.lastMousePos = { x, y };
            }
        }

        addSparkle(x, y) {
            // Clean up old trails
            if (this.trails.length >= STATE.maxTrails) {
                const oldTrail = this.trails.shift();
                if (oldTrail && oldTrail.parentNode) {
                    oldTrail.parentNode.removeChild(oldTrail);
                }
            }

            const sparkle = document.createElement('div');
            sparkle.className = 'cursor-trail';
            
            // White sparkles for all themes
            const whiteVariations = [
                'rgba(255, 255, 255, 0.9)',
                'rgba(255, 255, 255, 0.8)',
                'rgba(255, 255, 255, 0.7)',
                'rgba(240, 240, 240, 0.8)'
            ];
            
            const randomColor = whiteVariations[Math.floor(Math.random() * whiteVariations.length)];
            const size = Utils.random(2, 4);
            const duration = Utils.random(400, 600);
            
            sparkle.style.cssText = `
                left: ${x - size/2}px;
                top: ${y - size/2}px;
                width: ${size}px;
                height: ${size}px;
                background: radial-gradient(circle, ${randomColor} 0%, transparent 100%);
                animation-duration: ${duration}ms;
            `;
            
            document.body.appendChild(sparkle);
            this.trails.push(sparkle);

            // Cleanup
            setTimeout(() => {
                if (sparkle && sparkle.parentNode) {
                    sparkle.parentNode.removeChild(sparkle);
                    const index = this.trails.indexOf(sparkle);
                    if (index > -1) {
                        this.trails.splice(index, 1);
                    }
                }
            }, duration);
        }

        startAnimation() {
            const animate = () => {
                if (!this.cursor || !this.isVisible) {
                    STATE.rafId = requestAnimationFrame(animate);
                    return;
                }

                // Smooth cursor follow with easing
                const ease = 0.2;
                this.cursorPos.x += (this.mousePos.x - this.cursorPos.x) * ease;
                this.cursorPos.y += (this.mousePos.y - this.cursorPos.y) * ease;

                // Use transform3d for better performance
                this.cursor.style.transform = `translate3d(${this.cursorPos.x - 10}px, ${this.cursorPos.y - 10}px, 0)`;
                
                STATE.rafId = requestAnimationFrame(animate);
            };
            
            animate();
        }

        destroy() {
            if (STATE.rafId) {
                cancelAnimationFrame(STATE.rafId);
            }
            
            this.trails.forEach(trail => {
                if (trail && trail.parentNode) {
                    trail.parentNode.removeChild(trail);
                }
            });
            this.trails = [];
        }
    }

    // ================================================
    // SCROLL ANIMATIONS SYSTEM
    // ================================================
    
    class ScrollAnimations {
        constructor() {
            this.observer = null;
            this.options = {
                threshold: 0.15,
                rootMargin: '0px 0px -30px 0px'
            };
            
            this.init();
        }

        init() {
            if ('IntersectionObserver' in window && DOM.fadeElements.length) {
                this.createObserver();
                this.observeElements();
            } else {
                this.showAllElements();
            }
            
            console.log('🎬 Scroll animations initialized');
        }

        createObserver() {
            this.observer = new IntersectionObserver((entries) => {
                entries.forEach((entry, index) => {
                    if (entry.isIntersecting) {
                        setTimeout(() => {
                            entry.target.classList.add('visible');
                        }, index * 50);
                        
                        this.observer.unobserve(entry.target);
                    }
                });
            }, this.options);
        }

        observeElements() {
            DOM.fadeElements.forEach(element => {
                if (this.observer) {
                    this.observer.observe(element);
                }
            });
        }

        showAllElements() {
            DOM.fadeElements.forEach((element, index) => {
                setTimeout(() => {
                    element.classList.add('visible');
                }, index * 50);
            });
        }

        destroy() {
            if (this.observer) {
                this.observer.disconnect();
            }
        }
    }

    // ================================================
    // THREE-THEME MANAGER SYSTEM
    // ================================================
    
    class ThemeManager {
        constructor() {
            this.themeToggle = DOM.themeToggle;
            this.currentTheme = STATE.currentTheme;
            
            this.init();
        }

        init() {
            this.applyTheme(this.currentTheme, false);
            
            if (this.themeToggle) {
                this.bindEvents();
                this.updateIcon();
            }
            
            console.log(`🎨 Theme manager initialized - Current theme: ${this.currentTheme}`);
        }

        bindEvents() {
            this.themeToggle.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleTheme();
            });

            this.themeToggle.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.toggleTheme();
                }
            });
        }

        toggleTheme() {
            // Cycle through three themes: dark -> lavender -> forest -> dark
            const currentIndex = STATE.themes.indexOf(this.currentTheme);
            const nextIndex = (currentIndex + 1) % STATE.themes.length;
            this.currentTheme = STATE.themes[nextIndex];
            
            this.applyTheme(this.currentTheme, true);
            this.saveTheme();
            this.updateIcon();
            this.addFeedback();
            
            console.log(`🎨 Theme switched to: ${this.currentTheme}`);
        }

        applyTheme(theme, animate = false) {
            DOM.html.setAttribute('data-theme', theme);
            
            if (animate) {
                DOM.body.style.transition = 'background-color 0.2s ease';
                setTimeout(() => {
                    DOM.body.style.transition = '';
                }, 200);
            }
        }

        updateIcon() {
            if (!this.themeToggle) return;
            
            const iconContainer = this.themeToggle.querySelector('.icon-placeholder') || this.themeToggle.querySelector('svg');
            if (!iconContainer) return;
            
            // Remove any existing SVG
            const existingSvg = this.themeToggle.querySelector('svg');
            if (existingSvg) {
                existingSvg.remove();
            }
            
            // Create new SVG based on current theme
            let newSvg = '';
            let titleText = '';
            
            switch (this.currentTheme) {
                case 'dark':
                    // Sun icon (indicates current is dark, click for lavender)
                    newSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                       <path d="M9.528 1.718a.75.75 0 01.162.819A8.97 8.97 0 009 6a9 9 0 009 9 8.97 8.97 0 003.463-.69.75.75 0 01.981.98 10.503 10.503 0 01-9.694 6.46c-5.799 0-10.5-4.701-10.5-10.5 0-4.368 2.667-8.112 6.46-9.694a.75.75 0 01.818.162z"/>
                   </svg>`;
                    titleText = 'Switch to Lavender Theme';
                    break;
                    
                case 'lavender':
                    // Moon icon (indicates current is lavender, click for forest)
                    newSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                       <path d="M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM18.894 6.166a.75.75 0 00-1.06-1.06l-1.591 1.59a.75.75 0 101.06 1.061l1.591-1.59zM21.75 12a.75.75 0 01-.75.75h-2.25a.75.75 0 010-1.5H21a.75.75 0 01.75.75zM17.834 18.894a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 10-1.061 1.06l1.59 1.591zM12 18a.75.75 0 01.75.75V21a.75.75 0 01-1.5 0v-2.25A.75.75 0 0112 18zM7.758 17.303a.75.75 0 00-1.061-1.06l-1.591 1.59a.75.75 0 001.06 1.061l1.591-1.59zM6 12a.75.75 0 01-.75.75H3a.75.75 0 010-1.5h2.25A.75.75 0 016 12zM6.697 7.757a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 00-1.061 1.06l1.59 1.591z"/>
                   </svg>`;
                    titleText = 'Switch to Forest Theme';
                    break;
                    
                case 'forest':
                    // Leaf icon (indicates current is forest, click for dark)
                    newSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2L8 8h2L7 12h2l-3 6h12l-3-6h2l-3-4h2z"/>
    <rect x="11" y="18" width="2" height="4"/>
</svg>`;
                    titleText = 'Switch to Dark Theme';
                    break;
            }
            
            // Insert the new SVG
            this.themeToggle.insertAdjacentHTML('beforeend', newSvg);
            this.themeToggle.setAttribute('title', titleText);
            this.themeToggle.setAttribute('aria-label', titleText);
        }

        addFeedback() {
            if (!this.themeToggle) return;
            
            this.themeToggle.style.transform = 'scale(0.95)';
            requestAnimationFrame(() => {
                this.themeToggle.style.transform = 'scale(1)';
            });
        }

        saveTheme() {
            try {
                localStorage.setItem('theme', this.currentTheme);
                STATE.currentTheme = this.currentTheme;
            } catch (e) {
                console.warn('Could not save theme to localStorage:', e);
            }
        }
    }

    // ================================================
    // PROJECT CARD INTERACTIONS
    // ================================================
    
    class ProjectInteractions {
        constructor() {
            this.cards = DOM.projectCards;
            this.init();
        }

        init() {
            if (!this.cards.length) return;
            
            this.cards.forEach(card => {
                this.addCardEffects(card);
            });
            
            console.log(`🃏 Project interactions initialized for ${this.cards.length} cards`);
        }

        addCardEffects(card) {
            let isHovering = false;
            let rafId = null;
            
            // Mouse enter
            card.addEventListener('mouseenter', () => {
                isHovering = true;
                this.addParallaxEffect(card);
            }, { passive: true });

            // Mouse move for 3D tilt effect
            card.addEventListener('mousemove', (e) => {
                if (!isHovering || STATE.isReducedMotion) return;
                
                if (rafId) {
                    cancelAnimationFrame(rafId);
                }
                
                rafId = requestAnimationFrame(() => {
                    this.handleMouseMove(e, card);
                });
            }, { passive: true });

            // Mouse leave
            card.addEventListener('mouseleave', () => {
                isHovering = false;
                if (rafId) {
                    cancelAnimationFrame(rafId);
                }
                this.resetCard(card);
            }, { passive: true });

            // Click tracking
            const cta = card.querySelector('.glow-button');
            if (cta) {
                cta.addEventListener('click', (e) => {
                    this.trackProjectClick(card, e);
                });
            }
        }

        addParallaxEffect(card) {
            const mockup = card.querySelector('.project-mockup img');
            if (mockup && !STATE.isReducedMotion) {
                mockup.style.transform = 'scale(1.02)';
            }
        }

        handleMouseMove(e, card) {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width * 0.5;
            const centerY = rect.height * 0.5;
            
            // Subtle tilt effect
            const rotateX = ((y - centerY) / 30) * -1;
            const rotateY = (x - centerX) / 30;
            
            // Clamp rotation values
            const clampedRotateX = Math.max(-8, Math.min(8, rotateX));
            const clampedRotateY = Math.max(-8, Math.min(8, rotateY));
            
            card.style.transform = `
                perspective(800px) 
                rotateX(${clampedRotateX}deg) 
                rotateY(${clampedRotateY}deg) 
                translateZ(0)
                translateY(-4px) 
                scale(1.01)
            `;
        }

        resetCard(card) {
            if (STATE.isReducedMotion) return;
            
            card.style.transform = '';
            const mockup = card.querySelector('.project-mockup img');
            if (mockup) {
                mockup.style.transform = '';
            }
        }

        trackProjectClick(card, event) {
            const projectName = card.querySelector('h3')?.textContent || 'Unknown Project';
            const ctaText = event.target?.textContent || 'Unknown CTA';
            
            console.log(`📊 Project interaction: ${projectName} - ${ctaText}`);
        }
    }

    // ================================================
    // SOCIAL ICONS WAVE ANIMATION
    // ================================================
    
    class SocialAnimations {
        constructor() {
            this.headerIcons = document.querySelectorAll('.social-header .social-icon');
            this.init();
        }

        init() {
            if (!this.headerIcons.length) return;
            
            this.headerIcons.forEach((icon, index) => {
                this.addWaveAnimation(icon, index);
            });
            
            console.log(`🌊 Social animations initialized for ${this.headerIcons.length} icons`);
        }

        addWaveAnimation(icon, index) {
            icon.addEventListener('mouseenter', () => {
                if (STATE.isReducedMotion) return;
                this.triggerWave(index);
            }, { passive: true });
        }

        triggerWave(centerIndex) {
            this.headerIcons.forEach((icon, i) => {
                const distance = Math.abs(i - centerIndex);
                const delay = distance * 30;
                const scale = Math.max(1 - distance * 0.05, 0.95);
                
                setTimeout(() => {
                    if (STATE.isReducedMotion) return;
                    
                    icon.style.transform = `translate3d(0, -2px, 0) scale(${scale})`;
                    icon.style.transition = 'all 0.15s ease';
                    
                    setTimeout(() => {
                        icon.style.transform = '';
                        setTimeout(() => {
                            icon.style.transition = '';
                        }, 150);
                    }, 150);
                }, delay);
            });
        }
    }

    // ================================================
    // GALLERY SCROLL MANAGER
    // ================================================
    
    class GalleryManager {
        constructor() {
            this.gallery = DOM.galleryGrid;
            this.isHovered = false;
            this.isVisible = false;
            
            this.init();
        }

        init() {
            if (!this.gallery) return;
            
            this.setupIntersectionObserver();
            this.bindEvents();
            
            console.log('🖼️ Gallery manager initialized');
        }

        setupIntersectionObserver() {
            if ('IntersectionObserver' in window) {
                const observer = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        this.isVisible = entry.isIntersecting;
                        this.updateAnimationState();
                    });
                }, { threshold: 0.2 });

                observer.observe(this.gallery);
            }
        }

        bindEvents() {
            this.gallery.addEventListener('mouseenter', () => {
                this.isHovered = true;
                this.updateAnimationState();
            }, { passive: true });

            this.gallery.addEventListener('mouseleave', () => {
                this.isHovered = false;
                this.updateAnimationState();
            }, { passive: true });

            this.gallery.addEventListener('focusin', () => {
                this.gallery.style.animationPlayState = 'paused';
            });

            this.gallery.addEventListener('focusout', () => {
                this.updateAnimationState();
            });
        }

        updateAnimationState() {
            if (STATE.isReducedMotion) {
                this.gallery.style.animation = 'none';
                return;
            }

            const shouldPause = this.isHovered || !this.isVisible;
            this.gallery.style.animationPlayState = shouldPause ? 'paused' : 'running';
        }
    }

    // ================================================
    // EMAIL COPY FUNCTIONALITY
    // ================================================ 
    
    class EmailCopyManager {
        constructor() {
            this.emailButton = DOM.emailButton;
            this.toast = DOM.toast;
            this.email = 'simantaparidaux@gmail.com';
            
            this.init();
        }

        init() {
            // Global function for HTML onclick
            window.copyEmailToClipboard = () => {
                this.copyEmail();
            };

            if (this.emailButton) {
                this.emailButton.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.copyEmail();
                });
            }

            // Keyboard shortcut support
            document.addEventListener('keydown', (e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
                    const focusedElement = document.activeElement;
                    if (focusedElement && focusedElement.classList.contains('email-btn')) {
                        e.preventDefault();
                        this.copyEmail();
                    }
                }
            });

            console.log('📧 Email copy manager initialized');
        }

        async copyEmail() {
            try {
                await this.attemptModernCopy();
            } catch (error) {
                console.warn('Modern clipboard API failed:', error);
                this.fallbackCopy();
            }
        }

        async attemptModernCopy() {
            if (!navigator.clipboard || !window.isSecureContext) {
                throw new Error('Clipboard API not available');
            }

            await navigator.clipboard.writeText(this.email);
            this.showSuccessToast();
            this.addButtonFeedback();
            console.log('✅ Email copied using modern API');
        }

        fallbackCopy() {
            const textArea = document.createElement('textarea');
            textArea.value = this.email;
            
            textArea.style.cssText = `
                position: fixed;
                left: -9999px;
                top: -9999px;
                opacity: 0;
                pointer-events: none;
            `;
            
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            
            try {
                const successful = document.execCommand('copy');
                if (successful) {
                    this.showSuccessToast();
                    this.addButtonFeedback();
                    console.log('✅ Email copied using fallback method');
                } else {
                    throw new Error('execCommand failed');
                }
            } catch (err) {
                console.error('❌ Failed to copy email:', err);
                this.showErrorToast();
            } finally {
                document.body.removeChild(textArea);
            }
        }

        showSuccessToast() {
            if (!this.toast) return;
            
            this.toast.style.background = '#10B981';
            this.toast.innerHTML = `
                <div class="icon-placeholder"></div>
                Copied to Clipboard ✨
            `;
            
            this.showToast();
        }

        showErrorToast() {
            if (!this.toast) return;
            
            this.toast.style.background = '#EF4444';
            this.toast.innerHTML = `
                <div class="icon-placeholder"></div>
                Copy failed - Please try manually
            `;
            
            this.showToast();
        }

        showToast() {
            if (!this.toast) return;
            
            this.toast.classList.add('show');
            
            setTimeout(() => {
                this.toast.classList.remove('show');
            }, 3000);
        }

        addButtonFeedback() {
            if (!this.emailButton) return;
            
            this.emailButton.style.transform = 'scale(0.95)';
            this.emailButton.style.background = '#10B981';
            
            requestAnimationFrame(() => {
                this.emailButton.style.transform = '';
                setTimeout(() => {
                    this.emailButton.style.background = '';
                }, 150);
            });
        }
    }

    // ================================================
    // ACCESSIBILITY MANAGER
    // ================================================
    
    class AccessibilityManager {
        constructor() {
            this.init();
        }

        init() {
            this.handleKeyboardNavigation();
            this.handleReducedMotion();
            this.addSkipLinks();
            
            console.log('♿ Accessibility manager initialized');
        }

        handleKeyboardNavigation() {
            let isUsingKeyboard = false;

            document.addEventListener('keydown', (e) => {
                if (e.key === 'Tab') {
                    if (!isUsingKeyboard) {
                        isUsingKeyboard = true;
                        DOM.body.classList.add('keyboard-navigation');
                    }
                }
            });

            document.addEventListener('mousedown', () => {
                if (isUsingKeyboard) {
                    isUsingKeyboard = false;
                    DOM.body.classList.remove('keyboard-navigation');
                }
            });

            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    const activeElement = document.activeElement;
                    if (activeElement && activeElement.blur) {
                        activeElement.blur();
                    }
                }
            });
        }

        handleReducedMotion() {
            const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
            
            const handleReducedMotion = (e) => {
                STATE.isReducedMotion = e.matches;
                DOM.html.classList.toggle('reduced-motion', e.matches);
                
                if (e.matches) {
                    console.log('🔇 Reduced motion preferences detected');
                    this.disableAnimations();
                } else {
                    this.enableAnimations();
                }
            };

            if (mediaQuery.addEventListener) {
                mediaQuery.addEventListener('change', handleReducedMotion);
            } else {
                mediaQuery.addListener(handleReducedMotion);
            }
            
            handleReducedMotion(mediaQuery);
        }

        disableAnimations() {
            const style = document.createElement('style');
            style.id = 'reduced-motion-styles';
            style.textContent = `
                *, *::before, *::after {
                    animation-duration: 0.01ms !important;
                    animation-iteration-count: 1 !important;
                    transition-duration: 0.01ms !important;
                }
            `;
            document.head.appendChild(style);
        }

        enableAnimations() {
            const style = document.getElementById('reduced-motion-styles');
            if (style) {
                style.remove();
            }
        }

        addSkipLinks() {
            const skipLink = document.querySelector('.skip-link');
            if (skipLink) {
                skipLink.addEventListener('click', (e) => {
                    e.preventDefault();
                    const target = document.querySelector(skipLink.getAttribute('href'));
                    if (target) {
                        target.focus();
                        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                });
            }
        }
    }

    // ================================================
    // ERROR HANDLER
    // ================================================
    
    class ErrorHandler {
        constructor() {
            this.errorCount = 0;
            this.maxErrors = 5;
            this.init();
        }

        init() {
            window.addEventListener('error', (e) => {
                this.handleError('JavaScript Error', e.error, e.filename, e.lineno);
            });

            window.addEventListener('unhandledrejection', (e) => {
                this.handleError('Unhandled Promise Rejection', e.reason);
            });

            console.log('🛡️ Error handler initialized');
        }

        handleError(type, error, filename = '', lineno = '') {
            this.errorCount++;
            
            if (this.errorCount > this.maxErrors) {
                return;
            }

            const errorInfo = {
                type,
                message: error?.message || error,
                filename,
                lineno,
                timestamp: Date.now(),
                url: window.location.href
            };

            console.error(`❌ ${type}:`, errorInfo);
        }
    }

    // ================================================
    // PERFORMANCE MONITOR
    // ================================================
    
    class PerformanceMonitor {
        constructor() {
            this.metrics = {
                loadTime: 0,
                domReady: 0
            };
            
            this.init();
        }

        init() {
            this.measureLoadPerformance();
            
            if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
                this.startPeriodicLogging();
            }
        }

        measureLoadPerformance() {
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => {
                    this.metrics.domReady = performance.now();
                }, { once: true });
            }

            window.addEventListener('load', () => {
                this.metrics.loadTime = performance.now();
                console.log(`⚡ Portfolio loaded in ${this.metrics.loadTime.toFixed(2)}ms`);
            }, { once: true });
        }

        startPeriodicLogging() {
            setInterval(() => {
                this.logMetrics();
            }, 60000);
        }

        logMetrics() {
            console.group('📊 Performance Metrics');
            console.log('Load Time:', `${this.metrics.loadTime.toFixed(2)}ms`);
            console.log('DOM Ready:', `${this.metrics.domReady.toFixed(2)}ms`);
            console.log('Memory Usage:', this.getMemoryUsage());
            console.groupEnd();
        }

        getMemoryUsage() {
            if ('memory' in performance) {
                const memory = performance.memory;
                return `${(memory.usedJSHeapSize / 1048576).toFixed(2)} MB used`;
            }
            return 'Memory API not available';
        }
    }

    // ================================================
    // MAIN APPLICATION CLASS
    // ================================================
    
    class PortfolioApp {
        constructor() {
            this.components = {};
            this.isInitialized = false;
            
            this.init();
        }

        init() {
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => {
                    this.initializeComponents();
                }, { once: true });
            } else {
                setTimeout(() => {
                    this.initializeComponents();
                }, 0);
            }
        }

        initializeComponents() {
            try {
                console.log('🚀 Initializing Portfolio Application...');
                
                // Initialize core components
                this.components.errorHandler = new ErrorHandler();
                this.components.accessibilityManager = new AccessibilityManager();
                this.components.themeManager = new ThemeManager();
                this.components.emailCopyManager = new EmailCopyManager();
                
                // Initialize UI components
                this.components.scrollAnimations = new ScrollAnimations();
                this.components.magicCursor = new MagicCursor();
                this.components.projectInteractions = new ProjectInteractions();
                this.components.socialAnimations = new SocialAnimations();
                this.components.galleryManager = new GalleryManager();
                this.components.performanceMonitor = new PerformanceMonitor();
                
                // Store globally for debugging
                window.magicCursor = this.components.magicCursor;
                window.portfolioApp = this;
                
                this.isInitialized = true;
                STATE.isLoaded = true;
                
                console.log('✅ Portfolio Application initialized successfully!');
                this.logInitializationSummary();
                
            } catch (error) {
                console.error('❌ Failed to initialize Portfolio Application:', error);
                this.handleInitializationError(error);
            }
        }

        logInitializationSummary() {
            console.group('🎯 Portfolio App Summary');
            console.log('🎨 Theme:', STATE.currentTheme);
            console.log('📱 Mobile:', STATE.isMobile ? 'Yes' : 'No');  
            console.log('👆 Touch Device:', STATE.isTouch ? 'Yes' : 'No');
            console.log('🔇 Reduced Motion:', STATE.isReducedMotion ? 'Yes' : 'No');
            console.log('🧩 Components:', Object.keys(this.components).length);
            console.log('⚡ Init Time:', `${performance.now().toFixed(2)}ms`);
            console.groupEnd();
        }

        handleInitializationError(error) {
            this.createFallbackExperience();
            this.showErrorMessage();
        }

        createFallbackExperience() {
            if (DOM.body) {
                DOM.body.style.cursor = 'auto';
            }
            
            const style = document.createElement('style');
            style.textContent = `
                .fade-in {
                    opacity: 1 !important;
                    transform: translateY(0) !important;
                }
            `;
            document.head.appendChild(style);
            
            if (DOM.emailButton) {
                DOM.emailButton.addEventListener('click', () => {
                    navigator.clipboard?.writeText('simantaparidaux@gmail.com')
                        .then(() => console.log('Email copied'))
                        .catch(() => console.log('Copy failed'));
                });
            }
        }

        showErrorMessage() {
            const errorMessage = document.createElement('div');
            errorMessage.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: #EF4444;
                color: white;
                padding: 12px 16px;
                border-radius: 6px;
                font-size: 13px;
                z-index: 10000;
                max-width: 280px;
                font-family: var(--font-family);
            `;
            errorMessage.textContent = 'Some features may not work properly. Please refresh the page.';
            
            document.body.appendChild(errorMessage);
            
            setTimeout(() => {
                if (errorMessage.parentNode) {
                    errorMessage.parentNode.removeChild(errorMessage);
                }
            }, 4000);
        }

        // Public API methods
        getComponentStatus() {
            const status = {};
            Object.keys(this.components).forEach(key => {
                status[key] = this.components[key] ? 'initialized' : 'failed';
            });
            return status;
        }

        toggleTheme() {
            if (this.components.themeManager) {
                this.components.themeManager.toggleTheme();
            }
        }

        copyEmail() {
            if (this.components.emailCopyManager) {
                this.components.emailCopyManager.copyEmail();
            }
        }

        destroy() {
            Object.values(this.components).forEach(component => {
                if (component && typeof component.destroy === 'function') {
                    component.destroy();
                }
            });
            
            if (STATE.rafId) {
                cancelAnimationFrame(STATE.rafId);
            }
            
            this.components = {};
            this.isInitialized = false;
            
            console.log('🧹 Portfolio Application destroyed');
        }
    }

    // ================================================
    // INITIALIZE APPLICATION
    // ================================================
    
    // Start the application
    const app = new PortfolioApp();

    // Expose for debugging and external access
    window.portfolioApp = app;
    
    // Legacy support for global functions
    window.copyEmailToClipboard = () => {
        if (app.components.emailCopyManager) {
            app.components.emailCopyManager.copyEmail();
        } else {
            navigator.clipboard?.writeText('simantaparidaux@gmail.com')
                .then(() => console.log('Email copied via fallback'))
                .catch(() => console.log('Copy failed'));
        }
    };

    // Page visibility changes
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            if (app.components.galleryManager) {
                const gallery = DOM.galleryGrid;
                if (gallery) {
                    gallery.style.animationPlayState = 'paused';
                }
            }
            
            if (STATE.rafId) {
                cancelAnimationFrame(STATE.rafId);
            }
        } else {
            if (app.components.galleryManager) {
                const gallery = DOM.galleryGrid;
                if (gallery && !STATE.isReducedMotion) {
                    gallery.style.animationPlayState = 'running';
                }
            }
            
            if (app.components.magicCursor && app.components.magicCursor.startAnimation) {
                app.components.magicCursor.startAnimation();
            }
        }
    }, { passive: true });

    // Development helpers
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        window.DEV_TOOLS = {
            app,
            STATE,
            DOM,
            Utils,
            toggleTheme: () => app.toggleTheme(),
            copyEmail: () => app.copyEmail(),
            getStatus: () => app.getComponentStatus(),
            showTrailCount: () => {
                if (app.components.magicCursor) {
                    console.log('Active cursor trails:', app.components.magicCursor.trails.length);
                }
            },
            getPerformanceMetrics: () => {
                if (app.components.performanceMonitor) {
                    return app.components.performanceMonitor.metrics;
                }
            }
        };
        
        console.log('🛠️ Development tools available at window.DEV_TOOLS');
    }

    // Cleanup on page unload
    window.addEventListener('beforeunload', () => {
        if (app && typeof app.destroy === 'function') {
            app.destroy();
        }
    }, { passive: true });

})();

// ================================================
// END OF FIXED JAVASCRIPT FILE
// ================================================