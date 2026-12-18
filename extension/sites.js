// ═══════════════════════════════════════════════════════════════════
//  MDN Level Indicator — Configuration par site
// ═══════════════════════════════════════════════════════════════════

const SITE_CONFIG = (() => {

  const hostname = window.location.hostname;

  const configs = {
    'developer.mozilla.org': {
      name:            'MDN',
      articleSelector: 'main article, main',
      headingSelector: 'h2, h3',
      getLang:         () => document.documentElement.lang || 'en',
      showNextReading: true,

    },
    'javascript.info': {
      name:            'javascript.info',
      articleSelector: '.article__body, article, main',
      headingSelector: 'h2, h3',
      getLang: () => {
        // Extraire la langue depuis le sous-domaine (fr.javascript.info → 'fr')
        const sub = hostname.split('.')[0];
        return (sub && sub.length === 2 && sub !== 'ww') ? sub : 'en';
      },
      showNextReading: true,
      // fr.javascript.info charge son contenu plus tardivement que la version EN
      waitForContent: hostname.startsWith('fr.'),
    },
    'react.dev': {
      name:            'React',
      articleSelector: 'article, main',
      headingSelector: 'h2, h3',
      getLang:         () => 'en',
      showNextReading: false,
      waitForContent:  true,
    },
    'devdocs.io': {
      name:            'DevDocs',
      articleSelector: '._page',
      headingSelector: 'h2, h3',
      getLang:         () => 'en',
      waitForContent:  true,
      showNextReading: false,
    },
  };

  const config = Object.entries(configs).find(([domain]) => hostname.includes(domain));
  return config ? config[1] : configs['developer.mozilla.org'];
})();
