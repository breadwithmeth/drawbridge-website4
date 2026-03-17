// ===== PROJECT COST CALCULATOR =====
const calculator = {
    PRICE_REDUCTION_FACTOR: 3,
    basePrice: 0,
    additionalPrice: 0,
    complexityPrice: 0,
    supportPrice: 0,
    urgencyFee: 0,
    urgencyMultiplier: 1,
    total: 0,
    
    init() {
        const form = document.getElementById('projectCalculator');
        if (!form) return;
        
        this.setupEventListeners();
        this.updateCalculation();
    },
    
    setupEventListeners() {
        // Project type radio buttons
        const projectTypeInputs = document.querySelectorAll('input[name="projectType"]');
        projectTypeInputs.forEach(input => {
            input.addEventListener('change', () => this.updateCalculation());
        });
        
        // Platform checkboxes
        const platformInputs = document.querySelectorAll('input[name="platform"]');
        platformInputs.forEach(input => {
            input.addEventListener('change', () => this.updateCalculation());
        });
        
        // Features checkboxes
        const featureInputs = document.querySelectorAll('input[name="features"]');
        featureInputs.forEach(input => {
            input.addEventListener('change', () => this.updateCalculation());
        });

        const complexityInputs = document.querySelectorAll('input[name="complexity"]');
        complexityInputs.forEach(input => {
            input.addEventListener('change', () => this.updateCalculation());
        });

        const designQaInputs = document.querySelectorAll('input[name="designQa"]');
        designQaInputs.forEach(input => {
            input.addEventListener('change', () => this.updateCalculation());
        });

        const supportInputs = document.querySelectorAll('input[name="support"]');
        supportInputs.forEach(input => {
            input.addEventListener('change', () => this.updateCalculation());
        });
        
        // Timeline range
        const timelineRange = document.getElementById('timelineRange');
        if (timelineRange) {
            timelineRange.addEventListener('input', (e) => {
                this.updateTimelineDisplay(e.target.value);
                this.updateCalculation();
            });
        }
        
        // Quote request button
        const quoteBtn = document.getElementById('requestQuote');
        if (quoteBtn) {
            quoteBtn.addEventListener('click', () => this.requestQuote());
        }
    },
    
    updateTimelineDisplay(months) {
        const valueDisplay = document.getElementById('timelineValue');
        if (valueDisplay) {
            const monthWord = this.getMonthWord(parseInt(months));
            valueDisplay.textContent = `${months} ${monthWord}`;
        }
        
        // Update range background
        const range = document.getElementById('timelineRange');
        if (range) {
            const percentage = ((months - 2) / 10) * 100;
            range.style.background = `linear-gradient(to right, var(--te-orange) 0%, var(--te-orange) ${percentage}%, var(--primary-color-77) ${percentage}%, var(--primary-color-77) 100%)`;
        }
    },
    
    getMonthWord(num) {
        const cases = [2, 0, 1, 1, 1, 2];
        const words = ['месяц', 'месяца', 'месяцев'];
        return words[(num % 100 > 4 && num % 100 < 20) ? 2 : cases[Math.min(num % 10, 5)]];
    },

    parseScaledPrice(value) {
        const rawPrice = parseInt(value || '0', 10);
        return Math.round(rawPrice / this.PRICE_REDUCTION_FACTOR);
    },
    
    updateCalculation() {
        const selectedType = document.querySelector('input[name="projectType"]:checked');
        const selectedComplexity = document.querySelector('input[name="complexity"]:checked');
        const selectedDesignQa = document.querySelector('input[name="designQa"]:checked');
        const selectedSupport = document.querySelector('input[name="support"]:checked');
        const timeline = document.getElementById('timelineRange');

        this.basePrice = selectedType ? this.parseScaledPrice(selectedType.dataset.price) : 0;

        const platformPrice = Array.from(document.querySelectorAll('input[name="platform"]:checked'))
            .reduce((sum, input) => sum + this.parseScaledPrice(input.dataset.price), 0);

        const featurePrice = Array.from(document.querySelectorAll('input[name="features"]:checked'))
            .reduce((sum, input) => sum + this.parseScaledPrice(input.dataset.price), 0);

        const designQaPrice = selectedDesignQa ? this.parseScaledPrice(selectedDesignQa.dataset.price) : 0;
        this.supportPrice = selectedSupport ? this.parseScaledPrice(selectedSupport.dataset.price) : 0;

        this.additionalPrice = platformPrice + featurePrice + designQaPrice;

        const complexityMultiplier = selectedComplexity
            ? parseFloat(selectedComplexity.dataset.multiplier || '1')
            : 1;

        const subtotal = this.basePrice + this.additionalPrice;
        const withComplexity = subtotal * complexityMultiplier;
        this.complexityPrice = withComplexity - subtotal;

        const months = timeline ? parseInt(timeline.value, 10) : 6;
        if (months <= 3) {
            this.urgencyMultiplier = 1.3;
        } else if (months <= 4) {
            this.urgencyMultiplier = 1.18;
        } else if (months <= 5) {
            this.urgencyMultiplier = 1.1;
        } else {
            this.urgencyMultiplier = 1;
        }

        this.urgencyFee = withComplexity * (this.urgencyMultiplier - 1);
        this.total = withComplexity * this.urgencyMultiplier + this.supportPrice;

        this.displayResults();
        this.trackCalculatorEvent();
    },
    
    displayResults() {
        const basePriceEl = document.getElementById('basePrice');
        const additionalPriceEl = document.getElementById('additionalPrice');
        const urgencyPriceEl = document.getElementById('urgencyPrice');
        const urgencyModifier = document.getElementById('urgencyModifier');
        const totalPriceEl = document.getElementById('totalPrice');
        
        if (basePriceEl) {
            basePriceEl.textContent = this.formatPrice(this.basePrice);
        }
        
        if (additionalPriceEl) {
            additionalPriceEl.textContent = this.formatPrice(this.additionalPrice);
        }
        
        const complexityPriceEl = document.getElementById('complexityPrice');
        const supportPriceEl = document.getElementById('supportPrice');
        const summaryEl = document.getElementById('calcSummary');
        
        if (complexityPriceEl) {
            complexityPriceEl.textContent = '+' + this.formatPrice(this.complexityPrice);
        }

        if (supportPriceEl) {
            supportPriceEl.textContent = this.supportPrice > 0
                ? '+' + this.formatPrice(this.supportPrice)
                : this.formatPrice(0);
        }

        if (this.urgencyMultiplier > 1) {
            if (urgencyModifier) urgencyModifier.style.display = 'flex';
            if (urgencyPriceEl) urgencyPriceEl.textContent = '+' + this.formatPrice(this.urgencyFee);
        } else {
            if (urgencyModifier) urgencyModifier.style.display = 'none';
        }
        
        if (totalPriceEl) {
            totalPriceEl.textContent = this.formatPrice(this.total);
            
            // Add animation
            totalPriceEl.style.transform = 'scale(1.1)';
            setTimeout(() => {
                totalPriceEl.style.transform = 'scale(1)';
            }, 200);
        }

        if (summaryEl) {
            const timeline = document.getElementById('timelineRange');
            const months = timeline ? parseInt(timeline.value, 10) : 6;
            summaryEl.textContent = `Оценка: ${this.formatPrice(this.total)}. Рекомендуемый срок запуска: ${months} ${this.getMonthWord(months)}.`;
        }
    },
    
    formatPrice(price) {
        return new Intl.NumberFormat('ru-KZ', {
            style: 'currency',
            currency: 'KZT',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(price);
    },
    
    requestQuote() {
        const selectedType = document.querySelector('input[name="projectType"]:checked');
        if (!selectedType) {
            alert('Пожалуйста, выберите тип проекта');
            return;
        }
        
        const platforms = Array.from(document.querySelectorAll('input[name="platform"]:checked'))
            .map(input => input.value);
        
        if (platforms.length === 0) {
            alert('Пожалуйста, выберите хотя бы одну платформу');
            return;
        }
        
        const features = Array.from(document.querySelectorAll('input[name="features"]:checked'))
            .map(input => input.value);
        const complexity = document.querySelector('input[name="complexity"]:checked')?.value || 'low';
        const designQa = document.querySelector('input[name="designQa"]:checked')?.value || 'template';
        const support = document.querySelector('input[name="support"]:checked')?.value || 'none';
        const timeline = document.getElementById('timelineRange').value;
        
        const quoteData = {
            projectType: selectedType.value,
            platforms: platforms,
            features: features,
            complexity,
            designQa,
            support,
            timeline: timeline,
            estimatedCost: this.total
        };
        
        // Track event in Analytics
        if (typeof gtag !== 'undefined') {
            gtag('event', 'request_quote', {
                'event_category': 'Calculator',
                'event_label': selectedType.value,
                'value': this.total
            });
        }

        console.log('Quote Request:', quoteData);

        const message = `Здравствуйте! Я рассчитал стоимость проекта через калькулятор:%0A%0A` +
            `Тип: ${this.getProjectTypeName(selectedType.value)}%0A` +
            `Платформы: ${platforms.join(', ') || 'не выбраны'}%0A` +
            `Модули: ${features.join(', ') || 'базовый набор'}%0A` +
            `Сложность: ${complexity}%0A` +
            `Дизайн/QA: ${designQa}%0A` +
            `Поддержка: ${support}%0A` +
            `Срок: ${timeline} месяцев%0A` +
            `Примерная стоимость: ${this.formatPrice(this.total)}%0A%0A` +
            `Хотел бы обсудить детали проекта.`;
        
        window.open(`https://api.whatsapp.com/send/?phone=77054810862&text=${message}`, '_blank');
    },
    
    getProjectTypeName(value) {
        const names = {
            landing: 'Landing / Корпоративный сайт',
            crm: 'CRM / Внутренняя система',
            marketplace: 'Платформа / Marketplace'
        };
        return names[value] || value;
    },
    
    trackCalculatorEvent() {
        // Debounced tracking to avoid too many events
        clearTimeout(this.trackTimeout);
        this.trackTimeout = setTimeout(() => {
            if (typeof gtag !== 'undefined') {
                gtag('event', 'calculator_calculation', {
                    'event_category': 'Calculator',
                    'event_label': 'Price Updated',
                    'value': this.total
                });
            }
        }, 1000);
    }
};

// Initialize calculator when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => calculator.init());
} else {
    calculator.init();
}

// ===== ANALYTICS TRACKING =====
const analytics = {
    init() {
        this.trackPageView();
        this.trackScrollDepth();
        this.trackButtonClicks();
        this.trackServiceInteractions();
    },
    
    trackPageView() {
        if (typeof gtag !== 'undefined') {
            gtag('event', 'page_view', {
                'page_title': document.title,
                'page_location': window.location.href,
                'page_path': window.location.pathname
            });
        }
    },
    
    trackScrollDepth() {
        let maxScroll = 0;
        const milestones = [25, 50, 75, 100];
        let trackedMilestones = [];
        
        window.addEventListener('scroll', () => {
            const scrollPercent = Math.round(
                (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100
            );
            
            if (scrollPercent > maxScroll) {
                maxScroll = scrollPercent;
                
                milestones.forEach(milestone => {
                    if (scrollPercent >= milestone && !trackedMilestones.includes(milestone)) {
                        trackedMilestones.push(milestone);
                        
                        if (typeof gtag !== 'undefined') {
                            gtag('event', 'scroll_depth', {
                                'event_category': 'Engagement',
                                'event_label': `${milestone}%`,
                                'value': milestone
                            });
                        }
                    }
                });
            }
        });
    },
    
    trackButtonClicks() {
        const buttons = document.querySelectorAll('.button');
        buttons.forEach(button => {
            button.addEventListener('click', (e) => {
                const buttonText = e.target.textContent.trim();
                
                if (typeof gtag !== 'undefined') {
                    gtag('event', 'button_click', {
                        'event_category': 'CTA',
                        'event_label': buttonText
                    });
                }
            });
        });
    },
    
    trackServiceInteractions() {
        const serviceButtons = document.querySelectorAll('.div-block-9[type="button"]');
        serviceButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const serviceTitle = button.querySelector('.text-block-10')?.textContent || 'Unknown';
                
                if (typeof gtag !== 'undefined') {
                    gtag('event', 'service_expand', {
                        'event_category': 'Services',
                        'event_label': serviceTitle
                    });
                }
            });
        });
    }
};

// Initialize analytics
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => analytics.init());
} else {
    analytics.init();
}

console.log('📊 Calculator and Analytics loaded successfully!');
