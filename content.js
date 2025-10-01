// Translation dictionary
const translations = {
  'en': {
    year: 'year',
    years: 'years',
    month: 'month',
    months: 'months',
    week: 'week',
    weeks: 'weeks',
    day: 'day',
    days: 'days',
    hour: 'hour',
    hours: 'hours',
    minute: 'minute',
    minutes: 'minutes',
    ago: 'ago',
    justNow: 'just now'
  },
  'pt-BR': {
    year: 'ano',
    years: 'anos',
    month: 'mês',
    months: 'meses',
    week: 'semana',
    weeks: 'semanas',
    day: 'dia',
    days: 'dias',
    hour: 'hora',
    hours: 'horas',
    minute: 'minuto',
    minutes: 'minutos',
    ago: 'atrás',
    justNow: 'agora mesmo'
  }
};

// Get user's language preference
let currentLang = 'en';

function detectLanguage() {
  const htmlLang = document.documentElement.lang;
  if (htmlLang && htmlLang.startsWith('pt')) {
    currentLang = 'pt-BR';
  } else {
    currentLang = 'en';
  }
}

// Convert Instagram time format to human readable
function convertTimeFormat(timeStr) {
  const match = timeStr.trim().match(/^(\d+)([smhdwy])$/);
  
  if (!match) return null;
  
  const value = parseInt(match[1]);
  const unit = match[2];
  const t = translations[currentLang];
  
  // Calculate approximate date
  const now = new Date();
  let past = new Date(now);
  
  switch(unit) {
    case 's': // seconds
      past.setSeconds(past.getSeconds() - value);
      if (value < 60) return t.justNow;
      break;
    case 'm': // minutes
      past.setMinutes(past.getMinutes() - value);
      if (value === 1) return `1 ${t.minute} ${t.ago}`;
      return `${value} ${t.minutes} ${t.ago}`;
    case 'h': // hours
      past.setHours(past.getHours() - value);
      if (value === 1) return `1 ${t.hour} ${t.ago}`;
      return `${value} ${t.hours} ${t.ago}`;
    case 'd': // days
      past.setDate(past.getDate() - value);
      if (value === 1) return `1 ${t.day} ${t.ago}`;
      return `${value} ${t.days} ${t.ago}`;
    case 'w': // weeks
      const weeks = value;
      past.setDate(past.getDate() - (value * 7));
      
      // Convert weeks to years/months if large
      if (weeks >= 52) {
        const years = Math.floor(weeks / 52);
        if (years === 1) return `1 ${t.year} ${t.ago}`;
        return `${years} ${t.years} ${t.ago}`;
      } else if (weeks >= 4) {
        const months = Math.floor(weeks / 4);
        if (months === 1) return `1 ${t.month} ${t.ago}`;
        return `${months} ${t.months} ${t.ago}`;
      } else {
        if (weeks === 1) return `1 ${t.week} ${t.ago}`;
        return `${weeks} ${t.weeks} ${t.ago}`;
      }
    case 'y': // years
      past.setFullYear(past.getFullYear() - value);
      if (value === 1) return `1 ${t.year} ${t.ago}`;
      return `${value} ${t.years} ${t.ago}`;
  }
  
  return null;
}

// Find and convert time elements
function convertTimestamps() {
  // Instagram uses  elements and also spans/divs with specific classes
  const selectors = [
    'time',
    'span._aacl._aaco._aacu._aacx._aada',
    'span.x1lliihq.x1plvlek.xryxfnj.x1n2onr6.x193iq5w.xeuugli.x1fj9vlw.x13faqbe.x1vvkbs.x1s928wv.xhkezso.x1gmr53x.x1cpjm7i.x1fgarty.x1943h6x.x1i0vuye.xvs91rp.xo1l8bm.x5n08af.x10wh9bi.x1wdrske.x8viiok.x18hxmgj',
    'span[class*="x1lliihq"]',
    'a time',
    'div time'
  ];
  
  const elements = document.querySelectorAll(selectors.join(','));
  
  elements.forEach(el => {
    // Skip if already processed
    if (el.dataset.converted === 'true') return;
    
    const text = el.textContent.trim();
    const converted = convertTimeFormat(text);
    
    if (converted) {
      el.textContent = converted;
      el.dataset.converted = 'true';
      el.title = text; // Keep original as tooltip
    }
  });
}

// Initialize
detectLanguage();

// Run conversion on page load
convertTimestamps();

// Set up observer for dynamic content
const observer = new MutationObserver((mutations) => {
  convertTimestamps();
});

observer.observe(document.body, {
  childList: true,
  subtree: true
});

// Also check periodically in case observer misses something
setInterval(convertTimestamps, 20000);
