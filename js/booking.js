

class CharterbookingSystem {
    constructor() {
        this.pricing = {
            'deep-sea-fishing': {
                base: 650,
                max: 900,
                duration: '6-8 hours',
                includes: ['Professional equipment', 'Bait & tackle', 'Fish cleaning', 'Ice & cooler']
            },
            'snorkeling-tour': {
                base: 400,
                max: 600,
                duration: '4-6 hours',
                includes: ['Snorkel gear', 'Life jackets', 'Underwater cameras', 'Refreshments']
            },
            'sunset-cruise': {
                base: 500,
                max: 750,
                duration: '3-4 hours',
                includes: ['Appetizers', 'Beverages', 'Music system', 'Professional photos']
            },
            'custom-charter': {
                base: 450,
                max: 800,
                duration: 'Flexible',
                includes: ['Customized itinerary', 'Professional guide', 'Safety equipment']
            }
        };
        
        this.addons = {
            photography: { price: 100, name: 'Professional Photography Package' },
            fish_cleaning: { price: 50, name: 'Fish Cleaning & Packaging' },
            lunch: { price: 75, name: 'Gourmet Lunch Package' },
            transportation: { price: 60, name: 'Hotel Transportation' }
        };
        
        this.seasonalMultipliers = {
            peak: 1.3,      // Dec-Apr (Peak tourist season)
            high: 1.2,      // May-Jul (High season)
            standard: 1.0,  // Aug-Nov (Standard season)
        };
        
        this.weatherApi = {
            key: null, // Would be set with actual API key
            baseUrl: 'https://api.openweathermap.org/data/2.5'
        };
        
        this.init();
    }
    
    init() {
        this.setupFormValidation();
        this.setupRealTimePricing();
        this.setupDateValidation();
        this.setupAvailabilityCheck();
        this.setupProgressTracking();
        this.setupAutoSave();
        this.loadSavedData();
        
        console.log('Advanced Charter Booking System initialized');
    }
    
    // Enhanced form validation with real-time feedback
    setupFormValidation() {
        const form = document.getElementById('charter-booking-form');
        if (!form) return;
        
        const fields = form.querySelectorAll('input, select, textarea');
        
        fields.forEach(field => {
            // Real-time validation
            field.addEventListener('input', this.validateFieldRealTime.bind(this));
            field.addEventListener('blur', this.validateFieldComplete.bind(this));
            
            // Enhanced UX feedback
            field.addEventListener('focus', this.handleFieldFocus.bind(this));
        });
        
        // Form submission with enhanced validation
        form.addEventListener('submit', this.handleFormSubmission.bind(this));
    }
    
    validateFieldRealTime(event) {
        const field = event.target;
        const fieldName = field.name;
        
        // Clear previous validation state
        this.clearFieldValidation(field);
        
        // Skip validation for empty optional fields
        if (!field.required && !field.value.trim()) {
            return;
        }
        
        let isValid = true;
        let message = '';
        
        switch (fieldName) {
            case 'full_name':
                if (field.value.trim().length < 2) {
                    isValid = false;
                    message = 'Please enter your full name';
                } else if (!/^[a-zA-Z\s\-']+$/.test(field.value)) {
                    isValid = false;
                    message = 'Name can only contain letters, spaces, hyphens, and apostrophes';
                }
                break;
                
            case 'email':
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(field.value)) {
                    isValid = false;
                    message = 'Please enter a valid email address';
                }
                break;
                
            case 'phone':
            case 'whatsapp':
                const phoneRegex = /^[\+]?[\d\s\-\(\)]{10,}$/;
                if (field.value && !phoneRegex.test(field.value)) {
                    isValid = false;
                    message = 'Please enter a valid phone number';
                }
                break;
                
            case 'preferred_date':
            case 'backup_date':
                if (field.value) {
                    const selectedDate = new Date(field.value);
                    const tomorrow = new Date();
                    tomorrow.setDate(tomorrow.getDate() + 1);
                    
                    if (selectedDate < tomorrow) {
                        isValid = false;
                        message = 'Please select a date at least 1 day in advance';
                    }
                    
                    // Check if it's a Sunday (Captain's day off)
                    if (selectedDate.getDay() === 0) {
                        isValid = false;
                        message = 'We\'re closed on Sundays. Please choose another date.';
                    }
                }
                break;
        }
        
        this.setFieldValidation(field, isValid, message);
        
        // Update pricing if relevant fields changed
        if (['charter_type', 'group_size', 'preferred_date'].includes(fieldName)) {
            this.updatePricing();
        }
        
        return isValid;
    }
    
    validateFieldComplete(event) {
        const field = event.target;
        
        // Run complete validation
        const isValid = this.validateFieldRealTime(event);
        
        // Additional checks for required fields
        if (field.required && !field.value.trim()) {
            this.setFieldValidation(field, false, 'This field is required');
            return false;
        }
        
        // Cross-field validation
        this.validateCrossFields();
        
        return isValid;
    }
    
    validateCrossFields() {
        const preferredDate = document.getElementById('preferred-date');
        const backupDate = document.getElementById('backup-date');
        
        // Ensure backup date is after preferred date
        if (preferredDate?.value && backupDate?.value) {
            const preferred = new Date(preferredDate.value);
            const backup = new Date(backupDate.value);
            
            if (backup <= preferred) {
                this.setFieldValidation(backupDate, false, 'Backup date must be after preferred date');
            } else {
                this.clearFieldValidation(backupDate);
            }
        }
    }
    
    setFieldValidation(field, isValid, message = '') {
        const fieldGroup = field.closest('.form-group');
        const existingMessage = fieldGroup.querySelector('.validation-message');
        
        // Remove existing validation
        if (existingMessage) {
            existingMessage.remove();
        }
        
        field.classList.remove('valid', 'invalid');
        
        if (isValid) {
            field.classList.add('valid');
        } else {
            field.classList.add('invalid');
            
            if (message) {
                const messageElement = document.createElement('div');
                messageElement.className = 'validation-message error';
                messageElement.textContent = message;
                fieldGroup.appendChild(messageElement);
            }
        }
        
        // Update form progress
        this.updateFormProgress();
    }
    
    clearFieldValidation(field) {
        const fieldGroup = field.closest('.form-group');
        const existingMessage = fieldGroup?.querySelector('.validation-message');
        
        if (existingMessage) {
            existingMessage.remove();
        }
        
        field.classList.remove('valid', 'invalid');
    }
    
    handleFieldFocus(event) {
        const field = event.target;
        const fieldGroup = field.closest('.form-group');
        
        // Add focus styling
        fieldGroup.classList.add('focused');
        
        // Show helpful hints
        this.showFieldHint(field);
        
        // Remove focus on blur
        field.addEventListener('blur', () => {
            fieldGroup.classList.remove('focused');
        }, { once: true });
    }
    
    showFieldHint(field) {
        const hints = {
            'phone': 'Include country code for international numbers',
            'whatsapp': 'WhatsApp number for instant trip updates and photos',
            'preferred_date': 'Weather conditions may affect availability',
            'experience_level': 'Helps us prepare the right equipment for you',
            'dietary_restrictions': 'Important for meal planning and safety',
            'additional_requests': 'Let us know about any special needs or celebrations'
        };
        
        const hint = hints[field.name];
        if (hint) {
            // Could show tooltip or update help text
            console.log(`Hint for ${field.name}: ${hint}`);
        }
    }
    
    // Real-time pricing calculator
    setupRealTimePricing() {
        const charterType = document.getElementById('charter-type');
        const groupSize = document.getElementById('group-size');
        const preferredDate = document.getElementById('preferred-date');
        
        [charterType, groupSize, preferredDate].forEach(element => {
            if (element) {
                element.addEventListener('change', this.updatePricing.bind(this));
            }
        });
        
        // Create pricing display
        this.createPricingDisplay();
    }
    
    createPricingDisplay() {
        const form = document.getElementById('charter-booking-form');
        if (!form || document.getElementById('pricing-display')) return;
        
        const pricingHTML = `
            <div id="pricing-display" class="pricing-display">
                <div class="pricing-header">
                    <h4><i class="fas fa-calculator"></i> Trip Estimate</h4>
                </div>
                <div class="pricing-content">
                    <div class="price-breakdown" id="price-breakdown">
                        <p class="select-options">Select charter type and group size to see pricing</p>
                    </div>
                    <div class="total-price" id="total-price" style="display: none;">
                        <span class="total-label">Estimated Total:</span>
                        <span class="total-amount">$0</span>
                        <span class="total-note">*Plus taxes and fees</span>
                    </div>
                </div>
            </div>
        `;
        
        // Insert before form actions
        const formActions = form.querySelector('.form-actions');
        if (formActions) {
            formActions.insertAdjacentHTML('beforebegin', pricingHTML);
        }
    }
    
    updatePricing() {
        const charterType = document.getElementById('charter-type')?.value;
        const groupSize = document.getElementById('group-size')?.value;
        const preferredDate = document.getElementById('preferred-date')?.value;
        
        const priceBreakdown = document.getElementById('price-breakdown');
        const totalPrice = document.getElementById('total-price');
        
        if (!charterType || !groupSize || !priceBreakdown) {
            return;
        }
        
        const basePrice = this.calculateBasePrice(charterType, groupSize, preferredDate);
        const addonsPrice = this.calculateAddonsPrice();
        const taxes = (basePrice + addonsPrice) * 0.185; // 12.5% tax + 6% service fee
        const total = basePrice + addonsPrice + taxes;
        
        // Update price breakdown
        priceBreakdown.innerHTML = this.generatePriceBreakdownHTML(charterType, groupSize, basePrice, addonsPrice, taxes);
        
        // Update total
        if (totalPrice) {
            totalPrice.style.display = 'flex';
            totalPrice.querySelector('.total-amount').textContent = `$${Math.round(total)}`;
        }
        
        // Store calculated price for form submission
        this.currentEstimate = {
            base: basePrice,
            addons: addonsPrice,
            taxes: taxes,
            total: total
        };
    }
    
    calculateBasePrice(charterType, groupSize, date) {
        // Enhanced pricing for all charter types including premium services
        const allPricing = {
            ...this.pricing,
            'fly-fishing': { base: 800, max: 1200, duration: 'Full Day', includes: ['Fly equipment', 'Expert guide', 'Flats access'] },
            'night-fishing': { base: 750, max: 950, duration: '6 hours', includes: ['LED lights', 'Night equipment', 'Safety gear'] },
            'whale-sharks': { base: 650, max: 850, duration: '6 hours', includes: ['Swimming gear', 'Marine biologist', 'Photo service'] },
            'multi-day': { base: 1200, max: 2500, duration: '3-7 days', includes: ['All activities', 'Meals', 'Accommodation'] },
            'corporate': { base: 1500, max: 3500, duration: 'Custom', includes: ['Business amenities', 'Catering', 'Team activities'] },
            'photography': { base: 950, max: 1400, duration: 'Full Day', includes: ['Professional photographer', 'Locations', 'Edited photos'] }
        };
        
        if (!allPricing[charterType]) return 0;
        
        const pricing = allPricing[charterType];
        let basePrice = pricing.base;
        
        // Enhanced group size multipliers for premium services
        const groupMultipliers = {
            '1-2': 1.0,
            '3-4': 1.1,
            '5-6': 1.3,
            '6+': charterType.includes('corporate') ? 1.8 : 1.6
        };
        
        if (groupMultipliers[groupSize]) {
            basePrice *= groupMultipliers[groupSize];
        }
        
        // Premium service multipliers
        const premiumMultipliers = {
            'fly-fishing': 1.2,
            'multi-day': 1.0, // Already calculated per person
            'corporate': 1.3,
            'photography': 1.1,
            'whale-sharks': 1.15
        };
        
        if (premiumMultipliers[charterType]) {
            basePrice *= premiumMultipliers[charterType];
        }
        
        // Seasonal pricing
        if (date) {
            const season = this.determineSeason(new Date(date));
            basePrice *= this.seasonalMultipliers[season];
            
            // Special seasonal adjustments
            if (charterType === 'whale-sharks') {
                const month = new Date(date).getMonth() + 1;
                // Whale sharks are only available March-June
                if (month < 3 || month > 6) {
                    return 0; // Not available
                }
            }
        }
        
        return Math.round(basePrice);
    }
    
    calculateAddonsPrice() {
        const checkboxes = document.querySelectorAll('input[name=\"addons[]\"]');
        let total = 0;
        
        checkboxes.forEach(checkbox => {
            if (checkbox.checked && this.addons[checkbox.value]) {
                total += this.addons[checkbox.value].price;
            }
        });
        
        return total;
    }
    
    determineSeason(date) {
        const month = date.getMonth() + 1; // JavaScript months are 0-indexed
        
        if (month >= 12 || month <= 4) {
            return 'peak'; // Dec-Apr
        } else if (month >= 5 && month <= 7) {
            return 'high'; // May-Jul
        } else {
            return 'standard'; // Aug-Nov
        }
    }
    
    generatePriceBreakdownHTML(charterType, groupSize, basePrice, addonsPrice, taxes) {
        const pricing = this.pricing[charterType];
        
        let html = `
            <div class="price-item">
                <span class="price-label">${this.getCharterTypeDisplay(charterType)} (${groupSize} people)</span>
                <span class="price-value">$${basePrice}</span>
            </div>
            <div class="price-details">
                <small>Duration: ${pricing.duration}</small>
            </div>
        `;
        
        // Add selected addons
        const checkboxes = document.querySelectorAll('input[name=\"addons[]\\"]:checked');
        checkboxes.forEach(checkbox => {
            const addon = this.addons[checkbox.value];
            if (addon) {
                html += `
                    <div class="price-item addon">
                        <span class="price-label">${addon.name}</span>
                        <span class="price-value">+$${addon.price}</span>
                    </div>
                `;
            }
        });
        
        // Subtotal
        const subtotal = basePrice + addonsPrice;
        html += `
            <div class="price-subtotal">
                <span class="price-label">Subtotal</span>
                <span class="price-value">$${subtotal}</span>
            </div>
            <div class="price-item tax">
                <span class="price-label">Taxes & Service Fee (18.5%)</span>
                <span class="price-value">+$${Math.round(taxes)}</span>
            </div>
        `;
        
        return html;
    }
    
    getCharterTypeDisplay(charterType) {
        const displayNames = {
            'deep-sea-fishing': 'Deep Sea Fishing',
            'snorkeling-tour': 'Barrier Reef Snorkeling',
            'sunset-cruise': 'Luxury Sunset Cruise',
            'custom-charter': 'Custom Charter',
            'fly-fishing': 'Fly Fishing Expedition',
            'night-fishing': 'Night Fishing Adventure',
            'whale-sharks': 'Whale Shark Encounter',
            'multi-day': 'Multi-Day Adventure Package',
            'corporate': 'Corporate Event Charter',
            'photography': 'Photography Expedition'
        };
        return displayNames[charterType] || 'Charter';
    }
    
    // Enhanced date validation with weather integration
    setupDateValidation() {
        const preferredDate = document.getElementById('preferred-date');
        const backupDate = document.getElementById('backup-date');
        
        if (preferredDate) {
            preferredDate.addEventListener('change', this.checkDateAvailability.bind(this));
        }
        
        if (backupDate) {
            backupDate.addEventListener('change', this.checkDateAvailability.bind(this));
        }
    }
    
    async checkDateAvailability(event) {
        const date = event.target.value;
        if (!date) return;
        
        const selectedDate = new Date(date);
        const fieldGroup = event.target.closest('.form-group');
        
        // Remove existing weather info
        const existingWeather = fieldGroup.querySelector('.weather-info');
        if (existingWeather) {
            existingWeather.remove();
        }
        
        // Check weather conditions
        try {
            const weatherInfo = await this.getWeatherForecast(selectedDate);
            if (weatherInfo) {
                this.displayWeatherInfo(fieldGroup, weatherInfo);
            }
        } catch (error) {
            console.log('Weather forecast unavailable');
        }
        
        // Check booking availability (mock for now)
        const availability = this.checkBookingAvailability(selectedDate);
        this.displayAvailabilityInfo(fieldGroup, availability);
    }
    
    async getWeatherForecast(date) {
        // Mock weather data - in production, integrate with weather API
        const daysDiff = Math.ceil((date - new Date()) / (1000 * 60 * 60 * 24));
        
        if (daysDiff > 7) {
            return null; // No forecast beyond 7 days
        }
        
        // Mock weather conditions
        const conditions = ['sunny', 'partly-cloudy', 'cloudy', 'rainy'];
        const condition = conditions[Math.floor(Math.random() * conditions.length)];
        
        return {
            condition: condition,
            temperature: Math.floor(Math.random() * 10) + 75, // 75-85°F
            windSpeed: Math.floor(Math.random() * 15) + 5, // 5-20 mph
            suitable: condition !== 'rainy'
        };
    }
    
    checkBookingAvailability(date) {
        // Mock availability check - in production, check actual calendar
        const dayOfWeek = date.getDay();
        
        if (dayOfWeek === 0) { // Sunday
            return {
                available: false,
                reason: 'Closed on Sundays'
            };
        }
        
        // Random availability for demo
        const available = Math.random() > 0.3;
        
        return {
            available: available,
            reason: available ? 'Available' : 'Limited availability - call for confirmation',
            spots: available ? Math.floor(Math.random() * 3) + 1 : 0
        };
    }
    
    displayWeatherInfo(container, weather) {
        const weatherHTML = `
            <div class="weather-info ${weather.suitable ? 'suitable' : 'warning'}">
                <div class="weather-icon">
                    <i class="fas fa-${this.getWeatherIcon(weather.condition)}"></i>
                </div>
                <div class="weather-details">
                    <span class="weather-condition">${weather.condition.replace('-', ' ')}</span>
                    <span class="weather-temp">${weather.temperature}°F</span>
                    <span class="weather-wind">Wind: ${weather.windSpeed} mph</span>
                </div>
                <div class="weather-status">
                    ${weather.suitable ? 
                        '<i class="fas fa-check text-success"></i> Great fishing weather!' : 
                        '<i class="fas fa-exclamation-triangle text-warning"></i> Weather may affect trip'
                    }
                </div>
            </div>
        `;
        
        container.insertAdjacentHTML('beforeend', weatherHTML);
    }
    
    displayAvailabilityInfo(container, availability) {
        const availabilityHTML = `
            <div class="availability-info ${availability.available ? 'available' : 'limited'}">
                <i class="fas fa-${availability.available ? 'check-circle' : 'clock'}"></i>
                <span>${availability.reason}</span>
                ${availability.spots ? `<span class="spots">${availability.spots} spots remaining</span>` : ''}
            </div>
        `;
        
        container.insertAdjacentHTML('beforeend', availabilityHTML);
    }
    
    getWeatherIcon(condition) {
        const icons = {
            'sunny': 'sun',
            'partly-cloudy': 'cloud-sun',
            'cloudy': 'cloud',
            'rainy': 'cloud-rain'
        };
        return icons[condition] || 'cloud';
    }
    
    // Availability checking system
    setupAvailabilityCheck() {
        // Real-time availability checking would be implemented here
        // This would integrate with a booking calendar system
    }
    
    // Form progress tracking
    setupProgressTracking() {
        this.createProgressIndicator();
        this.updateFormProgress();
    }
    
    createProgressIndicator() {
        const form = document.getElementById('charter-booking-form');
        const formHeader = form?.querySelector('.form-header');
        
        if (!formHeader || document.getElementById('form-progress')) return;
        
        const progressHTML = `
            <div id="form-progress" class="form-progress">
                <div class="progress-bar">
                    <div class="progress-fill" id="progress-fill"></div>
                </div>
                <div class="progress-text">
                    <span id="progress-percentage">0%</span> Complete
                </div>
            </div>
        `;
        
        formHeader.insertAdjacentHTML('afterend', progressHTML);
    }
    
    updateFormProgress() {
        const form = document.getElementById('charter-booking-form');
        const requiredFields = form?.querySelectorAll('input[required], select[required]');
        const progressFill = document.getElementById('progress-fill');
        const progressPercentage = document.getElementById('progress-percentage');
        
        if (!requiredFields || !progressFill) return;
        
        let completedFields = 0;
        requiredFields.forEach(field => {
            if (field.value.trim() !== '' && !field.classList.contains('invalid')) {
                completedFields++;
            }
        });
        
        const percentage = Math.round((completedFields / requiredFields.length) * 100);
        
        progressFill.style.width = `${percentage}%`;
        if (progressPercentage) {
            progressPercentage.textContent = `${percentage}%`;
        }
        
        // Update submit button state
        const submitButton = document.getElementById('submit-booking');
        if (submitButton) {
            if (percentage === 100) {
                submitButton.classList.add('ready');
                submitButton.disabled = false;
            } else {
                submitButton.classList.remove('ready');
            }
        }
    }
    
    // Auto-save functionality
    setupAutoSave() {
        const form = document.getElementById('charter-booking-form');
        if (!form) return;
        
        // Save form data periodically
        setInterval(() => {
            this.saveFormData();
        }, 30000); // Save every 30 seconds
        
        // Save on input changes
        form.addEventListener('input', this.debounce(this.saveFormData.bind(this), 5000));
    }
    
    saveFormData() {
        const form = document.getElementById('charter-booking-form');
        if (!form) return;
        
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        // Add addons array
        const addons = formData.getAll('addons[]');
        if (addons.length > 0) {
            data.addons = addons;
        }
        
        // Add timestamp and pricing
        data.saved_at = new Date().toISOString();
        data.current_estimate = this.currentEstimate;
        
        localStorage.setItem('charter_booking_draft', JSON.stringify(data));
        console.log('Form data auto-saved');
    }
    
    loadSavedData() {
        const savedData = localStorage.getItem('charter_booking_draft');
        if (!savedData) return;
        
        try {
            const data = JSON.parse(savedData);
            
            // Check if saved data is recent (within 24 hours)
            if (data.saved_at && new Date() - new Date(data.saved_at) > 24 * 60 * 60 * 1000) {
                localStorage.removeItem('charter_booking_draft');
                return;
            }
            
            // Restore form data
            Object.keys(data).forEach(key => {
                const field = document.querySelector(`[name="${key}"]`);
                if (field && key !== 'addons' && key !== 'saved_at' && key !== 'current_estimate') {
                    field.value = data[key];
                    
                    // Trigger validation
                    field.dispatchEvent(new Event('input'));
                }
            });
            
            // Restore addons
            if (data.addons && Array.isArray(data.addons)) {
                data.addons.forEach(addon => {
                    const checkbox = document.querySelector(`input[name="addons[]"][value="${addon}"]`);
                    if (checkbox) {
                        checkbox.checked = true;
                    }
                });
            }
            
            // Update pricing
            this.updatePricing();
            
            // Show restoration notice
            this.showRestorationNotice();
            
        } catch (error) {
            console.error('Error loading saved form data:', error);
            localStorage.removeItem('charter_booking_draft');
        }
    }
    
    showRestorationNotice() {
        const form = document.getElementById('charter-booking-form');
        if (!form) return;
        
        const notice = document.createElement('div');
        notice.className = 'message info auto-saved';
        notice.innerHTML = `
            <i class="fas fa-info-circle"></i>
            <span>Your previous form data has been restored.</span>
            <button type="button" class="btn-small" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        form.insertAdjacentElement('beforebegin', notice);
        
        // Auto-remove after 10 seconds
        setTimeout(() => {
            if (notice.parentElement) {
                notice.remove();
            }
        }, 10000);
    }
    
    // Enhanced form submission
    async handleFormSubmission(event) {
        event.preventDefault();
        
        // Final validation
        if (!this.validateCompleteForm()) {
            this.focusFirstError();
            return;
        }
        
        // Add pricing data to submission
        const formData = new FormData(event.target);
        if (this.currentEstimate) {
            formData.append('estimated_price', this.currentEstimate.total);
            formData.append('price_breakdown', JSON.stringify(this.currentEstimate));
        }
        
        // Clear auto-save data on successful submission
        try {
            const result = await this.submitBookingForm(formData);
            if (result.success) {
                localStorage.removeItem('charter_booking_draft');
            }
        } catch (error) {
            console.error('Form submission error:', error);
        }
    }
    
    validateCompleteForm() {
        const form = document.getElementById('charter-booking-form');
        const requiredFields = form.querySelectorAll('input[required], select[required]');
        let isValid = true;
        
        requiredFields.forEach(field => {
            if (!this.validateFieldComplete({ target: field })) {
                isValid = false;
            }
        });
        
        return isValid;
    }
    
    focusFirstError() {
        const firstError = document.querySelector('.form-group input.invalid, .form-group select.invalid');
        if (firstError) {
            firstError.focus();
            firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }
    
    async submitBookingForm(formData) {
        // This integrates with the main form submission handler
        if (window.submitToGHL) {
            return await window.submitToGHL(formData);
        } else {
            console.warn('GoHighLevel integration not available');
            return { success: false, message: 'Integration not configured' };
        }
    }
    
    // Utility function for debouncing
    debounce(func, wait) {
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
}

// Initialize the booking system
document.addEventListener('DOMContentLoaded', function() {
    window.CharterBookingSystem = new CharterbookingSystem();
});