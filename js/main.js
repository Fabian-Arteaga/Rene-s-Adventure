// Rene's Adventures - Main JavaScript Functions

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all components
    initializeNavigation();
    initializeHero();
    initializeGallery();
    initializeMusic();
    initializeAnimations();
    initializeScrollEffects();
    initializeModal();
    initializeLazyLoading();
    
    // Initialize forms
    if (document.getElementById('charter-booking-form')) {
        initializeBookingForm();
    }
    
    console.log('Rene\'s Adventures website loaded successfully!');
});

// Navigation Functions
function initializeNavigation() {
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    
    // Mobile menu toggle
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('active');
            
            // Prevent body scroll when menu is open
            document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
        });
    }
    
    // Close mobile menu when clicking on links
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
            document.body.style.overflow = '';
        });
    });
    
    // Close mobile menu when clicking outside
    document.addEventListener('click', function(event) {
        if (navMenu.classList.contains('active') && 
            !navMenu.contains(event.target) && 
            !navToggle.contains(event.target)) {
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
    
    // Navbar scroll effect
    let lastScrollTop = 0;
    window.addEventListener('scroll', function() {
        const currentScrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        // Add/remove scrolled class
        if (currentScrollTop > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        
        // Hide/show navbar on scroll (mobile)
        if (window.innerWidth <= 768) {
            if (currentScrollTop > lastScrollTop && currentScrollTop > 200) {
                navbar.style.transform = 'translateY(-100%)';
            } else {
                navbar.style.transform = 'translateY(0)';
            }
        }
        
        lastScrollTop = currentScrollTop <= 0 ? 0 : currentScrollTop;
    }, { passive: true });
    
    // Active navigation highlight
    updateActiveNavigation();
    window.addEventListener('scroll', updateActiveNavigation, { passive: true });
}

function updateActiveNavigation() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    
    let currentSection = '';
    const scrollPosition = window.scrollY + 200;
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        
        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            currentSection = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${currentSection}`) {
            link.classList.add('active');
        }
    });
}

// Hero Section Functions
function initializeHero() {
    const heroVideos = document.querySelectorAll('.hero-video');
    const videoButtons = document.querySelectorAll('.video-btn');
    const videoTitle = document.querySelector('.video-title');
    const titleMain = document.getElementById('title-main');
    const titleSub = document.getElementById('title-sub');
    
    // Video content data
    const videoContent = {
        fishing: {
            title: 'Deep Sea Fishing Adventure',
            mainTitle: 'Experience the <span class="highlight">Ultimate</span>',
            subTitle: 'Fishing Adventure in Belize'
        },
        snorkeling: {
            title: 'Barrier Reef Snorkeling',
            mainTitle: 'Explore the <span class="highlight">World\'s</span>',
            subTitle: '2nd Largest Barrier Reef'
        },
        sunset: {
            title: 'Romantic Sunset Cruise',
            mainTitle: 'Witness <span class="highlight">Caribbean</span>',
            subTitle: 'Sunset Paradise'
        },
        island: {
            title: 'Island Paradise Adventure',
            mainTitle: 'Discover <span class="highlight">Secret</span>',
            subTitle: 'Island Destinations'
        }
    };
    
    // Initialize first video
    const activeVideo = document.querySelector('.hero-video.active');
    if (activeVideo) {
        activeVideo.play().catch(e => {
            console.log('Video autoplay prevented:', e);
        });
    }
    
    // Video switching functionality
    videoButtons.forEach(button => {
        button.addEventListener('click', function() {
            const videoType = this.getAttribute('data-video');
            
            // Update active button
            videoButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Switch videos
            heroVideos.forEach(video => {
                video.classList.remove('active');
                video.pause();
            });
            
            const newVideo = document.getElementById(`hero-video-${videoType}`);
            if (newVideo) {
                newVideo.classList.add('active');
                newVideo.play().catch(e => {
                    console.log('Video autoplay prevented:', e);
                });
            }
            
            // Update content
            const content = videoContent[videoType];
            if (content && videoTitle && titleMain && titleSub) {
                videoTitle.textContent = content.title;
                
                // Animate title change
                titleMain.style.opacity = '0';
                titleSub.style.opacity = '0';
                
                setTimeout(() => {
                    titleMain.innerHTML = content.mainTitle;
                    titleSub.textContent = content.subTitle;
                    titleMain.style.opacity = '1';
                    titleSub.style.opacity = '1';
                }, 300);
            }
        });
    });
    
    // Auto-rotate videos every 10 seconds (optional)
    let currentVideoIndex = 0;
    const videoTypes = ['fishing', 'snorkeling', 'sunset', 'island'];
    
    // Uncomment to enable auto-rotation
    /*
    setInterval(() => {
        currentVideoIndex = (currentVideoIndex + 1) % videoTypes.length;
        const nextButton = document.querySelector(`[data-video="${videoTypes[currentVideoIndex]}"]`);
        if (nextButton) {
            nextButton.click();
        }
    }, 10000);
    */
    
    // Ensure all videos have proper attributes for mobile
    heroVideos.forEach(video => {
        video.setAttribute('playsinline', '');
        video.setAttribute('webkit-playsinline', '');
    });
    
    // Animate hero statistics
    animateCounters();
}

function animateCounters() {
    const counters = document.querySelectorAll('.stat-number');
    const duration = 2000; // 2 seconds
    
    counters.forEach(counter => {
        const target = parseInt(counter.textContent.replace(/[^\d]/g, ''));
        const increment = target / (duration / 16); // 60fps
        let current = 0;
        
        const updateCounter = () => {
            if (current < target) {
                current += increment;
                if (current > target) current = target;
                
                // Format number with + for 500+ case
                const displayValue = Math.floor(current);
                if (counter.textContent.includes('+')) {
                    counter.textContent = displayValue + '+';
                } else if (counter.textContent.includes('%')) {
                    counter.textContent = displayValue + '%';
                } else {
                    counter.textContent = displayValue + '+';
                }
                
                requestAnimationFrame(updateCounter);
            }
        };
        
        // Start animation when element comes into view
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    updateCounter();
                    observer.unobserve(entry.target);
                }
            });
        });
        
        observer.observe(counter.parentElement);
    });
}

// Gallery Functions
function initializeGallery() {
    const galleryTabs = document.querySelectorAll('.tab-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');
    
    // Gallery tab filtering
    galleryTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const filter = this.getAttribute('data-tab');
            
            // Update active tab
            galleryTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            // Filter gallery items
            galleryItems.forEach(item => {
                if (filter === 'all' || item.classList.contains(filter)) {
                    item.style.display = 'block';
                    // Stagger animation
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'scale(1)';
                    }, Math.random() * 300);
                } else {
                    item.style.opacity = '0';
                    item.style.transform = 'scale(0.8)';
                    setTimeout(() => {
                        item.style.display = 'none';
                    }, 300);
                }
            });
        });
    });
    
    // Gallery zoom functionality
    const zoomButtons = document.querySelectorAll('.gallery-zoom');
    zoomButtons.forEach(button => {
        button.addEventListener('click', function() {
            const imageUrl = this.getAttribute('data-image');
            openImageModal(imageUrl);
        });
    });
}

function openImageModal(imageUrl) {
    const modal = document.getElementById('image-modal');
    const modalImage = document.getElementById('modal-image');
    
    if (modal && modalImage) {
        modalImage.src = imageUrl;
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
}

// Music Functions
function initializeMusic() {
    const musicToggle = document.getElementById('music-toggle');
    const backgroundMusic = document.getElementById('background-music');
    
    if (musicToggle && backgroundMusic) {
        // Set initial volume
        backgroundMusic.volume = 0.3;
        
        musicToggle.addEventListener('click', function() {
            if (backgroundMusic.paused) {
                playBackgroundMusic();
            } else {
                pauseBackgroundMusic();
            }
        });
        
        // Handle music end
        backgroundMusic.addEventListener('ended', function() {
            musicToggle.classList.remove('playing');
            musicToggle.innerHTML = '<i class="fas fa-music"></i>';
        });
    }
}

function playBackgroundMusic() {
    const musicToggle = document.getElementById('music-toggle');
    const backgroundMusic = document.getElementById('background-music');
    
    if (backgroundMusic) {
        backgroundMusic.play().then(() => {
            musicToggle.classList.add('playing');
            musicToggle.innerHTML = '<i class="fas fa-pause"></i>';
        }).catch(e => {
            console.log('Music play prevented:', e);
        });
    }
}

function pauseBackgroundMusic() {
    const musicToggle = document.getElementById('music-toggle');
    const backgroundMusic = document.getElementById('background-music');
    
    if (backgroundMusic) {
        backgroundMusic.pause();
        musicToggle.classList.remove('playing');
        musicToggle.innerHTML = '<i class="fas fa-music"></i>';
    }
}

// Animation Functions
function initializeAnimations() {
    // Initialize AOS (Animate On Scroll)
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 800,
            easing: 'ease-in-out',
            once: true,
            offset: 100
        });
    }
    
    // Custom animations
    initializeScrollAnimations();
}

function initializeScrollAnimations() {
    const animatedElements = document.querySelectorAll('[data-animate]');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const animation = entry.target.getAttribute('data-animate');
                entry.target.classList.add(animation);
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    animatedElements.forEach(element => {
        observer.observe(element);
    });
}

// Scroll Effects
function initializeScrollEffects() {
    // Parallax effect for hero section
    const heroSection = document.querySelector('.hero');
    const heroVideo = document.querySelector('.hero-video');
    
    if (heroSection && heroVideo) {
        window.addEventListener('scroll', function() {
            const scrolled = window.pageYOffset;
            const parallaxSpeed = 0.5;
            
            if (scrolled < heroSection.offsetHeight) {
                heroVideo.style.transform = `translateY(${scrolled * parallaxSpeed}px)`;
            }
        }, { passive: true });
    }
    
    // Smooth scroll for navigation links
    const smoothScrollLinks = document.querySelectorAll('a[href^="#"]');
    smoothScrollLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                const offsetTop = targetSection.offsetTop - 80; // Account for fixed navbar
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Modal Functions
function initializeModal() {
    const modal = document.getElementById('image-modal');
    const modalClose = document.querySelector('.modal-close');
    
    if (modal) {
        // Close modal on X button click
        if (modalClose) {
            modalClose.addEventListener('click', closeImageModal);
        }
        
        // Close modal on background click
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeImageModal();
            }
        });
        
        // Close modal on Escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && modal.style.display === 'block') {
                closeImageModal();
            }
        });
    }
}

function closeImageModal() {
    const modal = document.getElementById('image-modal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = '';
    }
}

// Lazy Loading
function initializeLazyLoading() {
    const lazyImages = document.querySelectorAll('img[data-src]');
    
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });
        
        lazyImages.forEach(img => imageObserver.observe(img));
    } else {
        // Fallback for older browsers
        lazyImages.forEach(img => {
            img.src = img.dataset.src;
        });
    }
}

// Booking Form Functions
function initializeBookingForm() {
    const bookingForm = document.getElementById('charter-booking-form');
    const submitButton = document.getElementById('submit-booking');
    
    if (bookingForm) {
        // Form validation
        const inputs = bookingForm.querySelectorAll('input[required], select[required]');
        inputs.forEach(input => {
            input.addEventListener('blur', validateField);
            input.addEventListener('input', clearFieldError);
        });
        
        // Date validation
        const preferredDate = document.getElementById('preferred-date');
        const backupDate = document.getElementById('backup-date');
        
        if (preferredDate) {
            // Set minimum date to tomorrow
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            preferredDate.min = tomorrow.toISOString().split('T')[0];
            
            preferredDate.addEventListener('change', function() {
                if (backupDate) {
                    backupDate.min = this.value;
                }
            });
        }
        
        // Dynamic pricing calculation
        const charterType = document.getElementById('charter-type');
        const groupSize = document.getElementById('group-size');
        
        if (charterType && groupSize) {
            charterType.addEventListener('change', calculateEstimate);
            groupSize.addEventListener('change', calculateEstimate);
        }
        
        // Form submission
        if (submitButton) {
            submitButton.addEventListener('click', handleBookingSubmission);
        }
    }
}

function validateField(event) {
    const field = event.target;
    const value = field.value.trim();
    
    clearFieldError(event);
    
    // Required field validation
    if (field.hasAttribute('required') && !value) {
        showFieldError(field, 'This field is required');
        return false;
    }
    
    // Email validation
    if (field.type === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            showFieldError(field, 'Please enter a valid email address');
            return false;
        }
    }
    
    // Phone validation
    if (field.type === 'tel' && value) {
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        if (!phoneRegex.test(value.replace(/[\s\-\(\)]/g, ''))) {
            showFieldError(field, 'Please enter a valid phone number');
            return false;
        }
    }
    
    return true;
}

function showFieldError(field, message) {
    clearFieldError({ target: field });
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'field-error';
    errorDiv.textContent = message;
    errorDiv.style.color = 'var(--coral)';
    errorDiv.style.fontSize = '0.8rem';
    errorDiv.style.marginTop = '0.25rem';
    
    field.style.borderColor = 'var(--coral)';
    field.parentNode.appendChild(errorDiv);
}

function clearFieldError(event) {
    const field = event.target;
    const existingError = field.parentNode.querySelector('.field-error');
    
    if (existingError) {
        existingError.remove();
    }
    
    field.style.borderColor = '';
}

function calculateEstimate() {
    const charterType = document.getElementById('charter-type').value;
    const groupSize = document.getElementById('group-size').value;
    
    // Base prices (in USD)
    const prices = {
        'deep-sea-fishing': { base: 650, max: 900 },
        'snorkeling-tour': { base: 400, max: 600 },
        'sunset-cruise': { base: 500, max: 750 },
        'custom-charter': { base: 450, max: 800 }
    };
    
    if (charterType && groupSize && prices[charterType]) {
        const basePrice = prices[charterType].base;
        const maxPrice = prices[charterType].max;
        
        let estimatedPrice = basePrice;
        
        // Adjust based on group size
        if (groupSize === '5-6') {
            estimatedPrice = Math.round((basePrice + maxPrice) / 2);
        } else if (groupSize === '6+') {
            estimatedPrice = maxPrice;
        }
        
        // Show estimate (you can add this to UI)
        console.log(`Estimated price: $${estimatedPrice}`);
        
        // Update UI if estimate element exists
        const estimateElement = document.getElementById('price-estimate');
        if (estimateElement) {
            estimateElement.textContent = `Estimated Price: $${estimatedPrice}`;
        }
    }
}

async function handleBookingSubmission(event) {
    event.preventDefault();
    
    const form = document.getElementById('charter-booking-form');
    const submitButton = document.getElementById('submit-booking');
    const buttonText = submitButton.querySelector('span');
    const buttonLoader = submitButton.querySelector('.btn-loader');
    
    // Validate form
    if (!validateBookingForm()) {
        return;
    }
    
    // Show loading state
    submitButton.disabled = true;
    buttonText.textContent = 'Sending Request...';
    buttonLoader.style.display = 'inline-block';
    
    try {
        // Collect form data
        const formData = new FormData(form);
        const bookingData = Object.fromEntries(formData.entries());
        
        // Add timestamp
        bookingData.submitted_at = new Date().toISOString();
        
        // Process addons array
        const addons = formData.getAll('addons[]');
        bookingData.addons = addons;
        
        // Submit to GoHighLevel (this will be implemented with API integration)
        const response = await submitToGHL(bookingData);
        
        if (response.success) {
            showSuccessMessage();
            form.reset();
        } else {
            throw new Error(response.message || 'Submission failed');
        }
        
    } catch (error) {
        console.error('Booking submission error:', error);
        showErrorMessage('There was an error submitting your request. Please try again or call us directly.');
    } finally {
        // Reset button state
        submitButton.disabled = false;
        buttonText.textContent = 'Send Booking Request';
        buttonLoader.style.display = 'none';
    }
}

function validateBookingForm() {
    const form = document.getElementById('charter-booking-form');
    const requiredFields = form.querySelectorAll('input[required], select[required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
        if (!validateField({ target: field })) {
            isValid = false;
        }
    });
    
    return isValid;
}

async function submitToGHL(bookingData) {
    // This function will be enhanced with actual GoHighLevel integration
    // For now, simulate API call
    console.log('Booking data to submit:', bookingData);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // For development, always return success
    // In production, this will make actual API calls to GoHighLevel
    return {
        success: true,
        message: 'Booking request submitted successfully',
        data: bookingData
    };
}

function showSuccessMessage() {
    const form = document.getElementById('charter-booking-form');
    const successMessage = document.createElement('div');
    
    successMessage.className = 'message success';
    successMessage.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <div>
            <strong>Booking Request Sent!</strong>
            <p>Thank you for your interest! Captain Rene or his team will contact you within 15 minutes during business hours to confirm your adventure.</p>
        </div>
    `;
    
    form.parentNode.insertBefore(successMessage, form);
    
    // Scroll to success message
    successMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    
    // Auto-remove after 10 seconds
    setTimeout(() => {
        successMessage.remove();
    }, 10000);
}

function showErrorMessage(message) {
    const form = document.getElementById('charter-booking-form');
    const errorMessage = document.createElement('div');
    
    errorMessage.className = 'message error';
    errorMessage.innerHTML = `
        <i class="fas fa-exclamation-triangle"></i>
        <div>
            <strong>Submission Error</strong>
            <p>${message}</p>
        </div>
    `;
    
    form.parentNode.insertBefore(errorMessage, form);
    
    // Scroll to error message
    errorMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    
    // Auto-remove after 8 seconds
    setTimeout(() => {
        errorMessage.remove();
    }, 8000);
}

// Utility Functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Performance Optimization
const optimizedScrollHandler = throttle(function() {
    updateActiveNavigation();
}, 100);

const optimizedResizeHandler = debounce(function() {
    // Handle window resize events
    if (typeof AOS !== 'undefined') {
        AOS.refresh();
    }
}, 250);

window.addEventListener('scroll', optimizedScrollHandler, { passive: true });
window.addEventListener('resize', optimizedResizeHandler, { passive: true });

// Error Handling
window.addEventListener('error', function(event) {
    console.error('JavaScript Error:', event.error);
    
    // Log to analytics if available
    if (typeof gtag !== 'undefined') {
        gtag('event', 'exception', {
            description: event.error.toString(),
            fatal: false
        });
    }
});

// Service Worker Registration (for future PWA implementation)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('ServiceWorker registration successful');
            })
            .catch(error => {
                console.log('ServiceWorker registration failed');
            });
    });
}

// Export functions for testing
window.RenesAdventures = {
    playBackgroundMusic,
    pauseBackgroundMusic,
    openImageModal,
    closeImageModal,
    validateField,
    calculateEstimate
};