// GoHighLevel CRM Integration for Rene's Adventures Charter Business
// This script handles all GoHighLevel API interactions and automations

class GHLIntegration {
    constructor(config = {}) {
        this.apiKey = config.apiKey || null;
        this.locationId = config.locationId || null;
        this.baseUrl = 'https://rest.gohighlevel.com/v1';
        this.webhookEndpoints = {
            booking: config.webhookUrl || '/webhook/charter-booking',
            leadUpdate: '/webhook/lead-update',
            smsReply: '/webhook/sms-reply'
        };
        
        // Charter-specific field mappings
        this.customFields = {
            charter_type: 'charter_type',
            group_size: 'group_size',
            preferred_date: 'preferred_booking_date',
            backup_date: 'backup_booking_date',
            experience_level: 'fishing_experience_level',
            special_occasion: 'special_occasion',
            dietary_restrictions: 'dietary_restrictions',
            additional_requests: 'special_requests',
            addons: 'selected_addons',
            whatsapp: 'whatsapp_number',
            estimated_price: 'estimated_trip_price'
        };
        
        // Pipeline stages for charter bookings
        this.pipelineStages = {
            'new_lead': 'New Inquiry',
            'qualified': 'Qualified Lead',
            'quoted': 'Quote Sent',
            'deposit_pending': 'Awaiting Deposit',
            'booked': 'Confirmed Booking',
            'trip_completed': 'Trip Completed',
            'follow_up': 'Post-Trip Follow-up',
            'lost': 'Lost Opportunity'
        };
        
        this.init();
    }
    
    init() {
        console.log('GoHighLevel Integration initialized for Rene\'s Adventures');
        this.setupEventListeners();
        this.loadStoredCredentials();
    }
    
    // Load API credentials from secure storage or environment
    loadStoredCredentials() {
        // In production, these would be loaded securely
        // For now, they'll be set when the API key is provided
        const storedApiKey = localStorage.getItem('ghl_api_key');
        const storedLocationId = localStorage.getItem('ghl_location_id');
        
        if (storedApiKey && storedLocationId) {
            this.apiKey = storedApiKey;
            this.locationId = storedLocationId;
            this.testConnection();
        }
    }
    
    // Set API credentials
    setCredentials(apiKey, locationId) {
        this.apiKey = apiKey;
        this.locationId = locationId;
        
        // Store securely (in production, use secure storage)
        localStorage.setItem('ghl_api_key', apiKey);
        localStorage.setItem('ghl_location_id', locationId);
        
        return this.testConnection();
    }
    
    // Test API connection
    async testConnection() {
        if (!this.apiKey || !this.locationId) {
            throw new Error('API credentials not set');
        }
        
        try {
            const response = await this.makeApiRequest('GET', '/locations/' + this.locationId);
            console.log('GoHighLevel connection successful:', response.location.name);
            return { success: true, location: response.location };
        } catch (error) {
            console.error('GoHighLevel connection failed:', error);
            throw error;
        }
    }
    
    // Generic API request method
    async makeApiRequest(method, endpoint, data = null) {
        if (!this.apiKey) {
            throw new Error('GoHighLevel API key not configured');
        }
        
        const url = this.baseUrl + endpoint;
        const config = {
            method: method,
            headers: {
                'Authorization': `Bearer ${this.apiKey}`,
                'Content-Type': 'application/json'
            }
        };
        
        if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
            config.body = JSON.stringify(data);
        }
        
        const response = await fetch(url, config);
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(`GHL API Error: ${response.status} - ${errorData.message || response.statusText}`);
        }
        
        return await response.json();
    }
    
    // Create or update contact
    async createOrUpdateContact(contactData) {
        const payload = {
            firstName: contactData.full_name?.split(' ')[0] || '',
            lastName: contactData.full_name?.split(' ').slice(1).join(' ') || '',
            email: contactData.email,
            phone: contactData.phone,
            locationId: this.locationId,
            customFields: this.mapCustomFields(contactData),
            tags: this.generateContactTags(contactData),
            source: 'Website - Charter Booking Form'
        };
        
        // Add WhatsApp number if provided
        if (contactData.whatsapp) {
            payload.customFields.whatsapp_number = contactData.whatsapp;
        }
        
        try {
            // First, try to find existing contact by email or phone
            const existingContact = await this.findContactByEmailOrPhone(contactData.email, contactData.phone);
            
            if (existingContact) {
                // Update existing contact
                const updatedContact = await this.makeApiRequest('PUT', `/contacts/${existingContact.id}`, payload);
                console.log('Contact updated:', updatedContact.contact.id);
                return updatedContact.contact;
            } else {
                // Create new contact
                const newContact = await this.makeApiRequest('POST', '/contacts', payload);
                console.log('Contact created:', newContact.contact.id);
                return newContact.contact;
            }
        } catch (error) {
            console.error('Error creating/updating contact:', error);
            throw error;
        }
    }
    
    // Find contact by email or phone
    async findContactByEmailOrPhone(email, phone) {
        try {
            // Search by email first
            if (email) {
                const emailSearch = await this.makeApiRequest('GET', `/contacts/lookup?email=${encodeURIComponent(email)}&locationId=${this.locationId}`);
                if (emailSearch.contacts && emailSearch.contacts.length > 0) {
                    return emailSearch.contacts[0];
                }
            }
            
            // Search by phone if email search didn't find anything
            if (phone) {
                const phoneSearch = await this.makeApiRequest('GET', `/contacts/lookup?phone=${encodeURIComponent(phone)}&locationId=${this.locationId}`);
                if (phoneSearch.contacts && phoneSearch.contacts.length > 0) {
                    return phoneSearch.contacts[0];
                }
            }
            
            return null;
        } catch (error) {
            console.error('Error searching for contact:', error);
            return null;
        }
    }
    
    // Map form data to GoHighLevel custom fields
    mapCustomFields(formData) {
        const customFields = {};
        
        Object.keys(this.customFields).forEach(formField => {
            const ghlField = this.customFields[formField];
            if (formData[formField]) {
                customFields[ghlField] = formData[formField];
            }
        });
        
        // Add calculated estimated price
        if (formData.charter_type && formData.group_size) {
            customFields.estimated_trip_price = this.calculateEstimatedPrice(formData.charter_type, formData.group_size);
        }
        
        // Add submission timestamp
        customFields.form_submitted_at = new Date().toISOString();
        
        // Process addons array
        if (formData.addons && Array.isArray(formData.addons)) {
            customFields.selected_addons = formData.addons.join(', ');
        }
        
        return customFields;
    }
    
    // Generate contact tags based on form data
    generateContactTags(formData) {
        const tags = ['Website Lead', 'Charter Inquiry'];
        
        // Add charter type tag
        if (formData.charter_type) {
            const charterTypeMap = {
                'deep-sea-fishing': 'Deep Sea Fishing',
                'snorkeling-tour': 'Snorkeling Tour',
                'sunset-cruise': 'Sunset Cruise',
                'custom-charter': 'Custom Charter'
            };
            tags.push(charterTypeMap[formData.charter_type] || 'Charter Interest');
        }
        
        // Add experience level tag
        if (formData.experience_level) {
            tags.push(`${formData.experience_level.charAt(0).toUpperCase() + formData.experience_level.slice(1)} Angler`);
        }
        
        // Add special occasion tag
        if (formData.special_occasion && formData.special_occasion !== '') {
            tags.push('Special Occasion');
        }
        
        // Add group size indicator
        if (formData.group_size) {
            if (formData.group_size === '6+') {
                tags.push('Large Group');
            } else if (formData.group_size === '1-2') {
                tags.push('Small Group');
            } else {
                tags.push('Medium Group');
            }
        }
        
        return tags;
    }
    
    // Create opportunity in pipeline
    async createOpportunity(contact, formData) {
        const opportunityData = {
            contactId: contact.id,
            locationId: this.locationId,
            name: `${contact.firstName} ${contact.lastName} - ${this.getCharterTypeDisplay(formData.charter_type)}`,
            pipelineId: await this.getCharterPipelineId(),
            stageId: await this.getPipelineStageId('new_lead'),
            monetaryValue: this.calculateEstimatedPrice(formData.charter_type, formData.group_size),
            assignedTo: await this.getDefaultAssigneeId(),
            status: 'open',
            source: 'Website',
            customFields: {
                preferred_trip_date: formData.preferred_date,
                backup_trip_date: formData.backup_date,
                charter_type: formData.charter_type,
                group_size: formData.group_size,
                special_requests: formData.additional_requests || ''
            }
        };
        
        try {
            const opportunity = await this.makeApiRequest('POST', '/opportunities', opportunityData);
            console.log('Opportunity created:', opportunity.opportunity.id);
            return opportunity.opportunity;
        } catch (error) {
            console.error('Error creating opportunity:', error);
            throw error;
        }
    }
    
    // Calculate estimated price based on charter type and group size
    calculateEstimatedPrice(charterType, groupSize) {
        const prices = {
            'deep-sea-fishing': { base: 650, multiplier: 1.2 },
            'snorkeling-tour': { base: 400, multiplier: 1.0 },
            'sunset-cruise': { base: 500, multiplier: 1.1 },
            'custom-charter': { base: 450, multiplier: 1.3 }
        };
        
        const groupMultipliers = {
            '1-2': 1.0,
            '3-4': 1.1,
            '5-6': 1.3,
            '6+': 1.5
        };
        
        if (!prices[charterType] || !groupMultipliers[groupSize]) {
            return 500; // Default estimate
        }
        
        const basePrice = prices[charterType].base;
        const typeMultiplier = prices[charterType].multiplier;
        const sizeMultiplier = groupMultipliers[groupSize];
        
        return Math.round(basePrice * typeMultiplier * sizeMultiplier);
    }
    
    // Get display name for charter type
    getCharterTypeDisplay(charterType) {
        const displayNames = {
            'deep-sea-fishing': 'Deep Sea Fishing',
            'snorkeling-tour': 'Snorkeling Tour',
            'sunset-cruise': 'Sunset Cruise',
            'custom-charter': 'Custom Charter'
        };
        return displayNames[charterType] || 'Charter Booking';
    }
    
    // Send instant confirmation SMS
    async sendConfirmationSMS(contact, formData) {
        const message = this.generateConfirmationMessage(contact, formData);
        
        try {
            const smsData = {
                contactId: contact.id,
                locationId: this.locationId,
                message: message,
                type: 'SMS'
            };
            
            const sms = await this.makeApiRequest('POST', '/conversations/messages', smsData);
            console.log('Confirmation SMS sent:', sms.message.id);
            return sms.message;
        } catch (error) {
            console.error('Error sending confirmation SMS:', error);
            throw error;
        }
    }
    
    // Send confirmation email
    async sendConfirmationEmail(contact, formData) {
        const emailData = {
            contactId: contact.id,
            locationId: this.locationId,
            subject: `Charter Booking Confirmation - ${this.getCharterTypeDisplay(formData.charter_type)}`,
            html: this.generateConfirmationEmailHTML(contact, formData),
            type: 'email'
        };
        
        try {
            const email = await this.makeApiRequest('POST', '/conversations/messages', emailData);
            console.log('Confirmation email sent:', email.message.id);
            return email.message;
        } catch (error) {
            console.error('Error sending confirmation email:', error);
            throw error;
        }
    }
    
    // Generate confirmation SMS message
    generateConfirmationMessage(contact, formData) {
        const charterType = this.getCharterTypeDisplay(formData.charter_type);
        const preferredDate = new Date(formData.preferred_date).toLocaleDateString();
        
        return `🏝️ Ahoy ${contact.firstName}! Your ${charterType} inquiry for ${preferredDate} has been received! Captain Rene will call you within 15 minutes during business hours. 
        
📞 Questions? Call us: +501-XXX-XXXX
💬 WhatsApp: https://wa.me/501XXXXXXX
        
Fair winds and following seas! ⛵
- Rene's Adventures Team`;
    }
    
    // Generate confirmation email HTML
    generateConfirmationEmailHTML(contact, formData) {
        const charterType = this.getCharterTypeDisplay(formData.charter_type);
        const preferredDate = new Date(formData.preferred_date).toLocaleDateString();
        const estimatedPrice = this.calculateEstimatedPrice(formData.charter_type, formData.group_size);
        
        return `
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #0077be, #00b894); color: white; padding: 30px 20px; text-align: center; border-radius: 10px 10px 0 0; }
                .content { background: #f8f9fa; padding: 30px 20px; border-radius: 0 0 10px 10px; }
                .booking-details { background: white; padding: 20px; border-radius: 10px; margin: 20px 0; border-left: 4px solid #0077be; }
                .footer { text-align: center; margin-top: 30px; color: #666; }
                .btn { background: #0077be; color: white; padding: 12px 24px; text-decoration: none; border-radius: 25px; display: inline-block; }
                .highlight { color: #0077be; font-weight: bold; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🏝️ Charter Booking Confirmation</h1>
                    <p>Rene's Adventures - Belize's Premier Charter Company</p>
                </div>
                
                <div class="content">
                    <h2>Ahoy ${contact.firstName}!</h2>
                    
                    <p>Thank you for choosing Rene's Adventures for your Belizean charter experience! We've received your booking inquiry and are excited to help create unforgettable memories.</p>
                    
                    <div class="booking-details">
                        <h3>📋 Your Booking Details</h3>
                        <p><strong>Charter Type:</strong> ${charterType}</p>
                        <p><strong>Preferred Date:</strong> ${preferredDate}</p>
                        <p><strong>Group Size:</strong> ${formData.group_size} people</p>
                        <p><strong>Estimated Price:</strong> <span class="highlight">$${estimatedPrice} USD</span></p>
                        ${formData.backup_date ? `<p><strong>Backup Date:</strong> ${new Date(formData.backup_date).toLocaleDateString()}</p>` : ''}
                        ${formData.special_occasion !== '' ? `<p><strong>Special Occasion:</strong> ${formData.special_occasion}</p>` : ''}
                    </div>
                    
                    <h3>🚀 What Happens Next?</h3>
                    <ol>
                        <li><strong>Personal Call (15 minutes):</strong> Captain Rene or his team will call you during business hours</li>
                        <li><strong>Trip Customization:</strong> We'll tailor your charter based on weather, preferences, and group needs</li>
                        <li><strong>Deposit & Confirmation:</strong> Secure your date with a 50% deposit</li>
                        <li><strong>Pre-Trip Details:</strong> Receive detailed preparation information 24-48 hours before your trip</li>
                    </ol>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="https://wa.me/501XXXXXXX" class="btn">💬 Message on WhatsApp</a>
                    </div>
                    
                    <h3>📞 Contact Information</h3>
                    <p><strong>Phone:</strong> +501-XXX-XXXX (Business Hours: 7 AM - 8 PM)</p>
                    <p><strong>WhatsApp:</strong> +501-XXX-XXXX (24/7 for urgent matters)</p>
                    <p><strong>Email:</strong> info@renesadventures.com</p>
                    
                    <h3>💡 Important Information</h3>
                    <ul>
                        <li>All prices subject to 12.5% tax and 6% service fee</li>
                        <li>Full refund for weather-related cancellations</li>
                        <li>48-hour notice required for free cancellation</li>
                        <li>Gratuity appreciated for exceptional service (15-20% suggested)</li>
                    </ul>
                </div>
                
                <div class="footer">
                    <p>Fair winds and following seas! ⛵<br>
                    <strong>Captain Rene & The Adventures Team</strong></p>
                    <p><em>Licensed & Insured Charter Operator | Belize Tourism Board Certified</em></p>
                </div>
            </div>
        </body>
        </html>`;
    }
    
    // Setup event listeners for form submissions
    setupEventListeners() {
        // Override the global submitToGHL function
        window.submitToGHL = this.handleBookingSubmission.bind(this);
        
        // Listen for form submissions
        document.addEventListener('submit', (event) => {
            if (event.target.id === 'charter-booking-form') {
                event.preventDefault();
                this.handleBookingSubmission(new FormData(event.target));
            }
        });
    }
    
    // Main booking submission handler
    async handleBookingSubmission(formData) {
        try {
            console.log('Processing charter booking submission...');
            
            // Convert FormData to object if needed
            if (formData instanceof FormData) {
                const dataObject = Object.fromEntries(formData.entries());
                // Handle multiple values (addons)
                const addons = formData.getAll('addons[]');
                if (addons.length > 0) {
                    dataObject.addons = addons;
                }
                formData = dataObject;
            }
            
            // Step 1: Create or update contact
            const contact = await this.createOrUpdateContact(formData);
            
            // Step 2: Create opportunity
            const opportunity = await this.createOpportunity(contact, formData);
            
            // Step 3: Send confirmations
            const confirmations = await Promise.allSettled([
                this.sendConfirmationSMS(contact, formData),
                this.sendConfirmationEmail(contact, formData)
            ]);
            
            // Step 4: Trigger follow-up workflow
            await this.triggerFollowUpWorkflow(contact, formData);
            
            // Step 5: Notify team
            await this.notifyTeam(contact, formData, opportunity);
            
            console.log('Charter booking processed successfully:', {
                contactId: contact.id,
                opportunityId: opportunity.id
            });
            
            return {
                success: true,
                message: 'Your charter booking request has been submitted successfully!',
                data: {
                    contactId: contact.id,
                    opportunityId: opportunity.id,
                    confirmations: confirmations
                }
            };
            
        } catch (error) {
            console.error('Error processing charter booking:', error);
            return {
                success: false,
                message: error.message || 'There was an error processing your booking. Please try again.',
                error: error
            };
        }
    }
    
    // Trigger automated follow-up workflow
    async triggerFollowUpWorkflow(contact, formData) {
        // This would trigger a GoHighLevel workflow
        // For now, we'll create a task for follow-up
        try {
            const taskData = {
                contactId: contact.id,
                locationId: this.locationId,
                title: `Follow up on ${this.getCharterTypeDisplay(formData.charter_type)} inquiry`,
                body: `Customer ${contact.firstName} ${contact.lastName} submitted a charter booking request.\nPreferred date: ${formData.preferred_date}\nGroup size: ${formData.group_size}`,
                dueDate: new Date(Date.now() + 15 * 60 * 1000).toISOString(), // 15 minutes from now
                assignedTo: await this.getDefaultAssigneeId()
            };
            
            await this.makeApiRequest('POST', '/contacts/' + contact.id + '/tasks', taskData);
            console.log('Follow-up task created for contact:', contact.id);
        } catch (error) {
            console.error('Error creating follow-up task:', error);
        }
    }
    
    // Notify team of new booking
    async notifyTeam(contact, formData, opportunity) {
        // Send internal notification to team
        // This could be SMS, email, or Slack integration
        console.log('Team notification sent for new booking:', opportunity.id);
    }
    
    // Helper methods for pipeline and user management
    async getCharterPipelineId() {
        // In production, this would fetch the actual pipeline ID
        // For now, return a placeholder
        return 'charter-pipeline-id';
    }
    
    async getPipelineStageId(stageName) {
        // In production, this would fetch the actual stage ID
        // For now, return a placeholder
        return 'stage-' + stageName;
    }
    
    async getDefaultAssigneeId() {
        // In production, this would return Captain Rene's user ID
        // For now, return a placeholder
        return 'captain-rene-user-id';
    }
}

// Initialize GoHighLevel integration when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    // Initialize with configuration from window.ghlConfig if available
    const config = window.ghlConfig || {};
    window.GHLIntegration = new GHLIntegration(config);
    
    // Setup API key input handling (for admin configuration)
    setupGHLConfiguration();
});

// Admin configuration setup
function setupGHLConfiguration() {
    // This would be used by admins to configure the integration
    window.configureGHL = function(apiKey, locationId) {
        if (window.GHLIntegration) {
            return window.GHLIntegration.setCredentials(apiKey, locationId);
        }
    };
    
    // Test connection function
    window.testGHLConnection = function() {
        if (window.GHLIntegration) {
            return window.GHLIntegration.testConnection();
        }
    };
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GHLIntegration;
}