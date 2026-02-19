import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const widgetScript = `
(function() {
  'use strict';
  
  const TRANSLATIONS = {
    en: {
      title: 'Gold Calculator',
      perGram: 'per gram',
      grams: 'Grams',
      total: 'Total',
      reset: 'Reset',
      contact: 'Contact Us',
      poweredBy: 'Powered by GoldCalc',
      importantNotice: 'The price shown is the minimum we would pay based on the current spot price. Final payouts are determined at the time of sale.',
      disclaimer: 'Estimate only. Final offer determined after in person testing.',
      unavailable: 'This calculator is currently unavailable.',
      unauthorized: 'This widget is not authorized for this domain.',
      loading: 'Loading calculator...',
      totalGrams: 'Total Grams',
    },
    fr: {
      title: 'Calculateur d\\'Or',
      perGram: 'par gramme',
      grams: 'Grammes',
      total: 'Total',
      reset: 'Réinitialiser',
      contact: 'Contactez-nous',
      poweredBy: 'Propulsé par GoldCalc',
      importantNotice: 'Le prix affiché est le minimum que nous paierions en fonction du prix au comptant actuel. Les paiements finaux sont déterminés au moment de la vente.',
      disclaimer: 'Estimation seulement. Offre finale déterminée après test en personne.',
      unavailable: 'Ce calculateur est actuellement indisponible.',
      unauthorized: 'Ce widget n\\'est pas autorisé pour ce domaine.',
      loading: 'Chargement du calculateur...',
      totalGrams: 'Grammes Totaux',
    },
  };
  
  const KARATS = ['9k', '10k', '14k', '18k', '21k', '22k', '24k'];
  const PURITIES = {
    '9k': 0.375,
    '10k': 0.4167,
    '14k': 0.585,
    '18k': 0.75,
    '21k': 0.875,
    '22k': 0.9167,
    '24k': 1.0,
  };
  
  class GoldCalcWidget {
    constructor(container, clientId) {
      this.container = container;
      this.clientId = clientId;
      this.config = null;
      this.spotData = null;
      this.currency = 'USD';
      this.language = 'en';
      this.karatInputs = {};
      this.baseUrl = this.determineBaseUrl();
      this.init();
    }
    
    determineBaseUrl() {
      const script = document.currentScript || document.querySelector('script[data-client]');
      if (script && script.src) {
        try {
          return new URL(script.src).origin;
        } catch (e) {
          console.error('Failed to parse script URL:', e);
        }
      }
      return window.location.origin;
    }
    
    async init() {
      this.showLoading();
      
      try {
        await this.fetchConfig();
        
        if (!this.config.subscriptionActive) {
          this.showError(this.t('unavailable'));
          return;
        }
        
        if (!this.config.domainAuthorized) {
          this.showError(this.t('unauthorized'));
          return;
        }
        
        this.currency = this.config.defaultCurrency || 'USD';
        this.language = this.config.defaultLanguage || 'en';
        
        await this.fetchSpotPrice();
        this.render();
      } catch (error) {
        console.error('GoldCalc initialization error:', error);
        this.showError(this.t('unavailable'));
      }
    }
    
    async fetchConfig() {
      const response = await fetch(\`\${this.baseUrl}/api/client?clientId=\${this.clientId}\`);
      if (!response.ok) throw new Error('Failed to fetch config');
      this.config = await response.json();
    }
    
    async fetchSpotPrice() {
      const response = await fetch(\`\${this.baseUrl}/api/spot?currency=\${this.currency}\`);
      if (!response.ok) throw new Error('Failed to fetch spot price');
      this.spotData = await response.json();
    }
    
    t(key) {
      return TRANSLATIONS[this.language][key] || key;
    }
    
    showLoading() {
      this.container.innerHTML = \`
        <div style="padding: 2rem; text-align: center; color: #666;">
          \${this.t('loading')}
        </div>
      \`;
    }
    
    showError(message) {
      this.container.innerHTML = \`
        <div style="padding: 2rem; text-align: center; color: #ff4444; background: #1a1a1a; border-radius: 8px;">
          \${message}
        </div>
      \`;
    }
    
    calculatePayout(karat) {
      const purity = PURITIES[karat];
      const override = this.config.karatOverrides[karat];
      const discount = override !== undefined ? override : this.config.defaultDiscountPercent;
      const payoutPercent = (100 - discount) / 100;
      return this.spotData.spotPerGram24k * purity * payoutPercent;
    }
    
    formatCurrency(amount) {
      return new Intl.NumberFormat(this.language === 'fr' ? 'fr-CA' : 'en-US', {
        style: 'currency',
        currency: this.currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(amount);
    }
    
    render() {
      const theme = this.config.theme;
      
      this.container.innerHTML = \`
        <div id="goldcalc-app" style="
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          background: \${theme.bgColor};
          color: \${theme.textPrimaryColor};
          padding: 1.5rem;
          border-radius: 12px;
          max-width: 600px;
        ">
          \${this.config.logoUrl ? \`
            <div style="text-align: center; margin-bottom: 1.5rem;">
              <img src="\${this.config.logoUrl}" alt="\${this.config.businessName}" style="max-height: 60px; max-width: 200px;">
            </div>
          \` : ''}
          
          <h2 style="margin: 0 0 0.5rem 0; font-size: 1.5rem; font-weight: 700;">\${this.config.businessName}</h2>
          
          <div style="display: flex; gap: 0.5rem; margin-bottom: 1rem; flex-wrap: wrap;">
            <select id="gc-currency" style="
              padding: 0.5rem;
              background: \${theme.cardBgColor};
              color: \${theme.textPrimaryColor};
              border: 1px solid \${theme.accentColor}40;
              border-radius: 6px;
              font-size: 0.875rem;
            ">
              <option value="USD">USD</option>
              <option value="CAD">CAD</option>
            </select>
            
            <select id="gc-language" style="
              padding: 0.5rem;
              background: \${theme.cardBgColor};
              color: \${theme.textPrimaryColor};
              border: 1px solid \${theme.accentColor}40;
              border-radius: 6px;
              font-size: 0.875rem;
            ">
              <option value="en">EN</option>
              <option value="fr">FR</option>
            </select>
          </div>
          
          <div style="
            background: \${theme.accentColor}15;
            border-left: 3px solid \${theme.accentColor};
            padding: 0.75rem;
            margin-bottom: 1rem;
            border-radius: 4px;
            font-size: 0.875rem;
            color: \${theme.textSecondaryColor};
          ">
            \${this.t('importantNotice')}
          </div>
          
          <div id="gc-karats" style="display: grid; gap: 0.75rem; margin-bottom: 1rem;"></div>
          
          <div style="
            background: \${theme.accentColor};
            color: \${theme.bgColor};
            padding: 1rem;
            border-radius: 8px;
            margin-bottom: 1rem;
          ">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
              <div>
                <div style="font-size: 0.875rem; opacity: 0.9;">\${this.t('total')}</div>
                <div id="gc-total-amount" style="font-size: 1.75rem; font-weight: 700;">$0.00</div>
              </div>
              <div style="text-align: right;">
                <div style="font-size: 0.875rem; opacity: 0.9;">\${this.t('totalGrams')}</div>
                <div id="gc-total-grams" style="font-size: 1.25rem; font-weight: 600;">0.00g</div>
              </div>
            </div>
            
            <div style="display: flex; gap: 0.5rem;">
              <button id="gc-reset" style="
                flex: 1;
                padding: 0.625rem;
                background: \${theme.bgColor};
                color: \${theme.textPrimaryColor};
                border: none;
                border-radius: 6px;
                font-weight: 600;
                cursor: pointer;
                font-size: 0.875rem;
              ">\${this.t('reset')}</button>
              
              <a href="\${this.config.contactUrl}" target="_blank" style="
                flex: 1;
                padding: 0.625rem;
                background: \${theme.bgColor};
                color: \${theme.textPrimaryColor};
                border: none;
                border-radius: 6px;
                font-weight: 600;
                text-decoration: none;
                text-align: center;
                font-size: 0.875rem;
                display: block;
              ">\${this.t('contact')}</a>
            </div>
          </div>
          
          <div style="
            font-size: 0.75rem;
            color: \${theme.textSecondaryColor};
            text-align: center;
            margin-bottom: \${this.config.showPoweredBy ? '0.5rem' : '0'};
          ">
            \${this.t('disclaimer')}
          </div>
          
          \${this.config.showPoweredBy ? \`
            <div style="
              font-size: 0.7rem;
              color: \${theme.textSecondaryColor};
              text-align: center;
              opacity: 0.6;
            ">
              \${this.t('poweredBy')}
            </div>
          \` : ''}
        </div>
      \`;
      
      document.getElementById('gc-currency').value = this.currency;
      document.getElementById('gc-language').value = this.language;
      
      this.renderKarats();
      this.attachListeners();
    }
    
    renderKarats() {
      const container = document.getElementById('gc-karats');
      const theme = this.config.theme;
      
      container.innerHTML = KARATS.map(karat => {
        const payout = this.calculatePayout(karat);
        
        return \`
          <div style="
            background: \${theme.cardBgColor};
            border: 1px solid \${theme.accentColor}20;
            border-radius: 8px;
            padding: 0.875rem;
          ">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
              <div>
                <div style="font-weight: 700; font-size: 1.125rem; color: \${theme.accentColor};">\${karat}</div>
                <div style="font-size: 0.75rem; color: \${theme.textSecondaryColor};">
                  \${this.formatCurrency(payout)} \${this.t('perGram')}
                </div>
              </div>
              <div style="text-align: right;">
                <input
                  type="number"
                  id="gc-input-\${karat}"
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  style="
                    width: 100px;
                    padding: 0.5rem;
                    background: \${theme.bgColor};
                    color: \${theme.textPrimaryColor};
                    border: 1px solid \${theme.accentColor}40;
                    border-radius: 6px;
                    text-align: right;
                    font-size: 0.875rem;
                  "
                />
                <div style="font-size: 0.75rem; color: \${theme.textSecondaryColor}; margin-top: 0.25rem;">
                  \${this.t('grams')}
                </div>
              </div>
            </div>
            <div style="
              text-align: right;
              font-weight: 600;
              color: \${theme.accentColor};
              font-size: 1rem;
            " id="gc-line-\${karat}">
              \${this.formatCurrency(0)}
            </div>
          </div>
        \`;
      }).join('');
    }
    
    attachListeners() {
      document.getElementById('gc-currency').addEventListener('change', async (e) => {
        this.currency = e.target.value;
        await this.fetchSpotPrice();
        this.renderKarats();
        this.updateTotals();
      });
      
      document.getElementById('gc-language').addEventListener('change', (e) => {
        this.language = e.target.value;
        this.render();
      });
      
      document.getElementById('gc-reset').addEventListener('click', () => {
        KARATS.forEach(karat => {
          const input = document.getElementById(\`gc-input-\${karat}\`);
          if (input) input.value = '';
        });
        this.updateTotals();
      });
      
      KARATS.forEach(karat => {
        const input = document.getElementById(\`gc-input-\${karat}\`);
        if (input) {
          input.addEventListener('input', () => this.updateTotals());
        }
      });
    }
    
    updateTotals() {
      let totalAmount = 0;
      let totalGrams = 0;
      
      KARATS.forEach(karat => {
        const input = document.getElementById(\`gc-input-\${karat}\`);
        const lineTotal = document.getElementById(\`gc-line-\${karat}\`);
        
        if (input && lineTotal) {
          const grams = parseFloat(input.value) || 0;
          const payout = this.calculatePayout(karat);
          const lineAmount = grams * payout;
          
          lineTotal.textContent = this.formatCurrency(lineAmount);
          totalAmount += lineAmount;
          totalGrams += grams;
        }
      });
      
      document.getElementById('gc-total-amount').textContent = this.formatCurrency(totalAmount);
      document.getElementById('gc-total-grams').textContent = totalGrams.toFixed(2) + 'g';
    }
  }
  
  const containers = document.querySelectorAll('[id^="goldcalc-widget"]');
  containers.forEach(container => {
    const script = document.currentScript || document.querySelector('script[data-client]');
    const clientId = script ? script.getAttribute('data-client') : null;
    
    if (clientId) {
      new GoldCalcWidget(container, clientId);
    } else {
      container.innerHTML = '<div style="color: red; padding: 1rem;">Error: No client ID provided</div>';
    }
  });
})();
  `.trim();
  
  return new NextResponse(widgetScript, {
    headers: {
      'Content-Type': 'application/javascript',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
