// Premium Features for $50K Rene's Adventures Website
// Real-time availability, weather integration, and advanced booking features

class PremiumFeatures {
    constructor() {
        this.weatherApiKey = null; // Will be configured with actual API key
        this.availabilityCache = new Map();
        this.weatherCache = new Map();
        
        // Premium feature flags
        this.features = {
            realTimeAvailability: true,
            weatherIntegration: true,
            dynamicPricing: true,
            conciergeService: true,
            vipTreatment: true
        };
        
        this.init();
    }
    
    init() {
        this.setupRealTimeAvailability();
        this.setupWeatherIntegration();
        this.setupConciergeChat();
        this.setupVIPFeatures();
        console.log('Premium Features initialized - $50K experience activated!');
    }
    
    // Real-time Availability System
    setupRealTimeAvailability() {
        const dateInputs = document.querySelectorAll('input[type="date"]');
        
        dateInputs.forEach(input => {
            input.addEventListener('change', async (e) => {
                const selectedDate = e.target.value;
                if (selectedDate) {
                    await this.checkRealTimeAvailability(selectedDate, e.target);
                }
            });
        });
    }
    
    async checkRealTimeAvailability(date, inputElement) {
        const dateKey = date;
        
        // Check cache first
        if (this.availabilityCache.has(dateKey)) {
            this.displayAvailability(this.availabilityCache.get(dateKey), inputElement);
            return;
        }
        
        // Show loading
        this.showAvailabilityLoading(inputElement);
        
        try {
            // Simulate real-time availability check
            // In production, this would call actual booking system API
            const availability = await this.fetchAvailability(date);
            
            this.availabilityCache.set(dateKey, availability);
            this.displayAvailability(availability, inputElement);
        } catch (error) {
            console.error('Availability check failed:', error);
            this.showAvailabilityError(inputElement);
        }
    }
    
    async fetchAvailability(date) {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 800));
        
        const selectedDate = new Date(date);
        const dayOfWeek = selectedDate.getDay();
        
        // Mock availability logic
        if (dayOfWeek === 0) { // Sunday
            return {
                available: false,
                reason: 'Closed on Sundays - Maintenance Day',
                alternatives: this.suggestAlternativeDates(selectedDate)
            };
        }
        
        // Check for weather conditions
        const weather = await this.getWeatherForecast(selectedDate);
        if (weather && weather.conditions === 'severe') {
            return {
                available: false,
                reason: 'Weather Advisory - High Winds/Storms Expected',
                alternatives: this.suggestAlternativeDates(selectedDate)
            };
        }
        
        // Random availability for demo (in production, check actual calendar)
        const isAvailable = Math.random() > 0.2; // 80% availability rate
        const spotsRemaining = Math.floor(Math.random() * 4) + 1;
        
        return {
            available: isAvailable,
            spots: isAvailable ? spotsRemaining : 0,
            reason: isAvailable ? 
                (spotsRemaining <= 2 ? 'Limited Availability' : 'Available') : 
                'Fully Booked',
            weather: weather,
            alternatives: isAvailable ? [] : this.suggestAlternativeDates(selectedDate)
        };
    }
    
    displayAvailability(availability, inputElement) {
        const container = inputElement.closest('.form-group');
        const existingIndicator = container.querySelector('.availability-indicator');
        
        if (existingIndicator) {
            existingIndicator.remove();
        }
        
        const indicator = document.createElement('div');
        indicator.className = `availability-indicator ${availability.available ? 'available' : 'unavailable'}`;
        
        let html = `
            <div class="availability-status">
                <i class="fas fa-${availability.available ? 'check-circle' : 'times-circle'}"></i>
                <span class="status-text">${availability.reason}</span>
            </div>
        `;
        
        if (availability.available && availability.spots) {
            html += `
                <div class="spots-remaining">
                    <i class="fas fa-users"></i>
                    <span>${availability.spots} ${availability.spots === 1 ? 'spot' : 'spots'} remaining</span>
                </div>
            `;
        }
        
        if (availability.weather) {
            html += `
                <div class="weather-preview">
                    <i class="fas fa-${this.getWeatherIcon(availability.weather.conditions)}"></i>
                    <span>${availability.weather.temp}°F, ${availability.weather.conditions}</span>
                </div>
            `;
        }
        
        if (availability.alternatives && availability.alternatives.length > 0) {
            html += `
                <div class="alternative-dates">
                    <span class="alt-label">Available dates nearby:</span>
                    <div class="alt-dates">
                        ${availability.alternatives.map(alt => 
                            `<button type="button" class="alt-date-btn" data-date="${alt.date}">
                                ${alt.display}
                            </button>`
                        ).join('')}
                    </div>
                </div>
            `;
        }
        
        indicator.innerHTML = html;
        container.appendChild(indicator);
        
        // Add event listeners for alternative dates
        const altButtons = indicator.querySelectorAll('.alt-date-btn');
        altButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                inputElement.value = btn.dataset.date;
                inputElement.dispatchEvent(new Event('change'));
            });
        });
    }
    
    suggestAlternativeDates(baseDate) {
        const alternatives = [];
        const currentDate = new Date(baseDate);
        
        // Suggest next 5 available dates
        for (let i = 1; i <= 10 && alternatives.length < 3; i++) {
            const testDate = new Date(currentDate);
            testDate.setDate(testDate.getDate() + i);
            
            // Skip Sundays
            if (testDate.getDay() !== 0) {
                alternatives.push({
                    date: testDate.toISOString().split('T')[0],
                    display: testDate.toLocaleDateString('en-US', { 
                        weekday: 'short', 
                        month: 'short', 
                        day: 'numeric' 
                    })
                });
            }
        }
        
        return alternatives;
    }
    
    // Weather Integration System
    setupWeatherIntegration() {
        // Initialize weather checking for booking dates
        console.log('Weather integration ready');
    }
    
    async getWeatherForecast(date) {
        const dateKey = date.toDateString();
        
        if (this.weatherCache.has(dateKey)) {
            return this.weatherCache.get(dateKey);
        }
        
        try {
            // Mock weather data - in production, integrate with actual weather API
            const mockWeather = {
                temp: Math.floor(Math.random() * 10) + 75, // 75-85°F
                conditions: ['sunny', 'partly-cloudy', 'cloudy', 'windy'][Math.floor(Math.random() * 4)],
                windSpeed: Math.floor(Math.random() * 20) + 5, // 5-25 mph
                waveHeight: Math.floor(Math.random() * 3) + 1 // 1-4 feet
            };
            
            this.weatherCache.set(dateKey, mockWeather);
            return mockWeather;
        } catch (error) {
            console.error('Weather forecast failed:', error);
            return null;
        }
    }
    
    getWeatherIcon(condition) {
        const icons = {
            'sunny': 'sun',
            'partly-cloudy': 'cloud-sun',
            'cloudy': 'cloud',
            'windy': 'wind',
            'severe': 'exclamation-triangle'
        };
        return icons[condition] || 'question';
    }
    
    // Concierge Chat System
    setupConciergeChat() {
        this.createConciergeButton();
        this.initializeChatSystem();
    }
    
    createConciergeButton() {
        const conciergeHTML = `
            <div id="concierge-chat" class="concierge-system">
                <button id="concierge-toggle" class="concierge-btn">
                    <i class="fas fa-concierge-bell"></i>
                    <span class="concierge-badge">1</span>
                </button>
                <div id="concierge-panel" class="concierge-panel">
                    <div class="concierge-header">
                        <div class="concierge-avatar">
                            <img src="https://page.gensparksite.com/v1/base64_upload/97b6b4e552eae7efd1654b0b0d80c490" alt="Captain Rene">
                        </div>
                        <div class="concierge-info">
                            <h4>Captain Rene</h4>
                            <span class="status online">Available Now</span>
                        </div>
                        <button id="concierge-close" class="close-btn">×</button>
                    </div>
                    <div class="concierge-messages">
                        <div class="message incoming">
                            <div class="message-text">
                                Ahoy! I'm Captain Rene. Need help planning your perfect Belize adventure? 
                                I'm here to answer any questions about our charters, weather conditions, or special requests!
                            </div>
                            <div class="message-time">Just now</div>
                        </div>
                    </div>
                    <div class="concierge-quick-actions">
                        <button class="quick-action" data-action="weather">
                            <i class="fas fa-cloud-sun"></i>
                            Weather Info
                        </button>
                        <button class="quick-action" data-action="availability">
                            <i class="fas fa-calendar"></i>
                            Check Dates
                        </button>
                        <button class="quick-action" data-action="call">
                            <i class="fas fa-phone"></i>
                            Call Now
                        </button>
                    </div>
                    <div class="concierge-input">
                        <input type="text" id="concierge-message" placeholder="Ask Captain Rene anything...">
                        <button id="send-message">
                            <i class="fas fa-paper-plane"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', conciergeHTML);
    }
    
    initializeChatSystem() {
        const toggleBtn = document.getElementById('concierge-toggle');
        const closeBtn = document.getElementById('concierge-close');
        const panel = document.getElementById('concierge-panel');
        const messageInput = document.getElementById('concierge-message');
        const sendBtn = document.getElementById('send-message');
        
        toggleBtn.addEventListener('click', () => {
            panel.classList.toggle('open');
            document.querySelector('.concierge-badge').style.display = 'none';
        });
        
        closeBtn.addEventListener('click', () => {
            panel.classList.remove('open');
        });
        
        // Quick actions
        document.querySelectorAll('.quick-action').forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.dataset.action;
                this.handleQuickAction(action);
            });
        });
        
        // Message sending
        const sendMessage = () => {
            const message = messageInput.value.trim();
            if (message) {
                this.addMessage(message, 'outgoing');
                messageInput.value = '';
                // Simulate captain response
                setTimeout(() => {
                    this.generateCaptainResponse(message);
                }, 1000);
            }
        };
        
        sendBtn.addEventListener('click', sendMessage);
        messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                sendMessage();
            }
        });
    }
    
    addMessage(text, type) {
        const messagesContainer = document.querySelector('.concierge-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        
        messageDiv.innerHTML = `
            <div class="message-text">${text}</div>
            <div class="message-time">${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
        `;
        
        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
    
    generateCaptainResponse(userMessage) {
        const responses = {
            weather: "Current conditions are perfect for fishing! Seas are calm at 2-3 feet, winds are light from the northeast. Visibility is excellent at 100+ feet. Great day to be on the water! 🌊",
            fishing: "The fishing has been fantastic lately! We've been seeing great Mahi-Mahi action 15-20 miles out, and the reef fishing for Snapper and Grouper is excellent. What species are you hoping to target?",
            price: "Our pricing varies by trip type and group size. Deep sea fishing runs $650-900, snorkeling tours $400-600. I can give you an exact quote based on your group size and preferred date. How many in your group?",
            availability: "I have good availability coming up! What dates were you considering? I can check real-time availability and weather conditions for your preferred dates.",
            default: "Thanks for your message! I'm here to help with any questions about our charters. Feel free to ask about fishing conditions, pricing, weather, or anything else. You can also call me directly at +501-XXX-XXXX for immediate assistance! 📞"
        };
        
        let response = responses.default;
        
        if (userMessage.toLowerCase().includes('weather')) response = responses.weather;
        else if (userMessage.toLowerCase().includes('fish')) response = responses.fishing;
        else if (userMessage.toLowerCase().includes('price') || userMessage.toLowerCase().includes('cost')) response = responses.price;
        else if (userMessage.toLowerCase().includes('available') || userMessage.toLowerCase().includes('date')) response = responses.availability;
        
        this.addMessage(response, 'incoming');
    }
    
    handleQuickAction(action) {
        switch (action) {
            case 'weather':
                this.addMessage("What's the current weather and fishing conditions?", 'outgoing');
                setTimeout(() => this.generateCaptainResponse('weather'), 500);
                break;
            case 'availability':
                this.addMessage("Can you check availability for my dates?", 'outgoing');
                setTimeout(() => this.generateCaptainResponse('availability'), 500);
                break;
            case 'call':
                window.location.href = 'tel:+501XXXXXXX';
                break;
        }
    }
    
    // VIP Features
    setupVIPFeatures() {
        this.detectReturningCustomer();
        this.setupPersonalization();
    }
    
    detectReturningCustomer() {
        const isReturning = localStorage.getItem('renes_returning_customer');
        
        if (isReturning) {
            this.showVIPWelcome();
        }
    }
    
    showVIPWelcome() {
        const vipWelcome = document.createElement('div');
        vipWelcome.className = 'vip-welcome-banner';
        vipWelcome.innerHTML = `
            <div class="vip-content">
                <i class="fas fa-crown"></i>
                <span>Welcome back, Captain's Mate! Your VIP status includes priority booking and 10% loyalty discount.</span>
                <button class="vip-close">×</button>
            </div>
        `;
        
        document.body.appendChild(vipWelcome);
        
        setTimeout(() => {
            vipWelcome.classList.add('show');
        }, 1000);
        
        vipWelcome.querySelector('.vip-close').addEventListener('click', () => {
            vipWelcome.remove();
        });
    }
    
    setupPersonalization() {
        // Personalize experience based on previous bookings or preferences
        const savedPreferences = localStorage.getItem('charter_preferences');
        
        if (savedPreferences) {
            try {
                const prefs = JSON.parse(savedPreferences);
                this.applyPersonalization(prefs);
            } catch (error) {
                console.log('Could not load preferences:', error);
            }
        }
    }
    
    applyPersonalization(preferences) {
        // Pre-fill forms with preferred options
        if (preferences.charterType) {
            const charterSelect = document.getElementById('charter-type');
            if (charterSelect) {
                charterSelect.value = preferences.charterType;
            }
        }
        
        if (preferences.groupSize) {
            const groupSelect = document.getElementById('group-size');
            if (groupSelect) {
                groupSelect.value = preferences.groupSize;
            }
        }
    }
    
    // Loading states
    showAvailabilityLoading(inputElement) {
        const container = inputElement.closest('.form-group');
        const loader = document.createElement('div');
        loader.className = 'availability-loader';
        loader.innerHTML = `
            <div class="loader-spinner"></div>
            <span>Checking availability...</span>
        `;
        container.appendChild(loader);
    }
    
    showAvailabilityError(inputElement) {
        const container = inputElement.closest('.form-group');
        const existingLoader = container.querySelector('.availability-loader');
        if (existingLoader) {
            existingLoader.remove();
        }
        
        const error = document.createElement('div');
        error.className = 'availability-error';
        error.innerHTML = `
            <i class="fas fa-exclamation-triangle"></i>
            <span>Unable to check availability. Please call us directly.</span>
        `;
        container.appendChild(error);
    }
}

// Initialize Premium Features when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    window.PremiumFeatures = new PremiumFeatures();
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PremiumFeatures;
}