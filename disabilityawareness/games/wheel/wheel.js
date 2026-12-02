// ============================================================
//  ableWheel.js
//  Able Art Alliance — Able City
//
//  Self-contained Wheel of Awareness game. NO iframe. NO CSP issues.
//  Works in VIVERSE published builds and on phones.
//
//  SETUP (1 step per kiosk):
//  1. Drop this script on any entity in your scene
//  Done! Player walks close → hint appears → click E / tap to play
// ============================================================

var AbleWheel = pc.createScript('ableWheel');

// ── ATTRIBUTES ───────────────────────────────────────────────

AbleWheel.attributes.add('triggerDistance', {
    type: 'number',
    default: 5,
    title: 'Trigger Distance (m)'
});

AbleWheel.attributes.add('hintText', {
    type: 'string',
    default: 'Play the Wheel of Awareness',
    title: 'Hint Text'
});

AbleWheel.attributes.add('playerName', {
    type: 'string',
    default: '',
    title: 'Player Entity Name (optional)'
});

AbleWheel.attributes.add('autoLoad', {
    type: 'boolean',
    default: false,
    title: 'DEBUG — Auto Load on Start'
});

AbleWheel.attributes.add('debugLog', {
    type: 'boolean',
    default: false,
    title: 'DEBUG — Log Distance'
});

// ── GAME DATA ────────────────────────────────────────────────

var WH_SEGMENTS = [
    { key:'blindness',  label:'BLINDNESS',    pts:300, color:'#1a3a8a', tip:'Only 10% of legally blind people see complete darkness.' },
    { key:'autism',     label:'AUTISM',        pts:400, color:'#0d6e6e', tip:'Autism is a spectrum — no two experiences are alike.' },
    { key:'deafness',   label:'DEAFNESS',      pts:500, color:'#1a6b3a', tip:'Over 72 million people worldwide use sign language.' },
    { key:'downs',      label:'DOWN SYNDROME', pts:200, color:'#6b1a6b', tip:'People with Down syndrome live full, meaningful lives.' },
    { key:'dwarfism',   label:'DWARFISM',      pts:600, color:'#6b3a1a', tip:'Over 200 conditions cause dwarfism worldwide.' },
    { key:'mobility',   label:'MOBILITY',      pts:350, color:'#1a4a6b', tip:'Accessible design benefits everyone in our communities.' },
    { key:'tourettes',  label:"TOURETTE'S",    pts:450, color:'#4a1a6b', tip:'Less than 15% of people with TS have coprolalia.' },
    { key:'bonus',      label:'BONUS \u00d72', pts:0,   color:'#8a6a00', tip:'Double your points this round!' }
];

var WH_PHRASES = [
    { phrase:'ABLE BODY AWARE NOW',     category:'Awareness',      gallery:'bonus'     },
    { phrase:'EVERY MIND IS A GIFT',    category:'Autism',         gallery:'autism'    },
    { phrase:'THE WHITE CANE IS COURAGE',category:'Blindness',     gallery:'blindness' },
    { phrase:'DEAF CULTURE IS VIBRANT', category:'Deafness',       gallery:'deafness'  },
    { phrase:'ONE MORE IS MORE',        category:'Down Syndrome',  gallery:'downs'     },
    { phrase:'LITTLE AND POWERFUL',     category:'Dwarfism',       gallery:'dwarfism'  },
    { phrase:'YOU CAN AND YOU WILL',    category:"Tourette's",     gallery:'tourettes' },
    { phrase:'WALKING THROUGH FEAR',    category:'Blindness',      gallery:'blindness' },
    { phrase:'ART BUILDS BRIDGES',      category:'Our Mission',    gallery:'bonus'     },
    { phrase:'INCLUDE ALL OF US',       category:'Awareness',      gallery:'mobility'  },
    { phrase:'SEE THE PERSON FIRST',    category:'Awareness',      gallery:'mobility'  },
    { phrase:'ABLE CITY AWAITS',        category:'Able Art Alliance',gallery:'bonus'   },
    { phrase:'CURATING HOPE TOGETHER',  category:'Our Mission',    gallery:'bonus'     },
    { phrase:'BIRD SONG NEVER STOPS',   category:'Deafness',       gallery:'deafness'  },
    { phrase:'DNA PLUS MEANS MORE',     category:'Down Syndrome',  gallery:'downs'     },
    { phrase:'FEELING FREE IS A GIFT',  category:"Tourette's",     gallery:'tourettes' },
    { phrase:'UNIQUE YOU UNIQUE WORLD', category:'Dwarfism',       gallery:'dwarfism'  },
    { phrase:'OWN YOUR LIGHT',          category:'Autism',         gallery:'autism'    },
    { phrase:'SKY IS THE LIMIT',        category:'Down Syndrome',  gallery:'downs'     },
    { phrase:'EVEN IF IT IS HARD',      category:"Tourette's",     gallery:'tourettes' }
];

var WH_TIPS = [
    'Use <strong>person-first language</strong>: say <em>person with a disability</em> rather than disabled person, unless the individual prefers otherwise.',
    'Always <strong>ask before helping</strong>. Many people with disabilities do not need assistance — offering without asking can feel patronizing.',
    'Speak <strong>directly</strong> to the person with a disability, not to their companion, interpreter, or caregiver.',
    'Accessible design <strong>benefits everyone</strong>. Curb cuts help parents with strollers. Captions help people in noisy environments.',
    '<strong>1 in 4 adults</strong> in the United States lives with some form of disability — the world\'s largest minority group.',
    'Not all disabilities are <strong>visible</strong>. Chronic pain, anxiety, autism, and many other conditions may not be obvious to others.',
    'Never park in accessible spaces — even briefly. <strong>Someone may desperately need it</strong> and have no other option.',
    'Disability is part of <strong>human diversity</strong> — not something to be fixed, pitied, or overcome. It is a natural part of life.',
    'Over <strong>1 billion people</strong> worldwide — 15% of the global population — experience some form of disability.',
    '<strong>Nothing about us without us.</strong> Include people with disabilities in conversations and decisions that affect them.'
];

var WH_IMG_BASE  = '../../assets/img/wheel/';
var WH_THUMB_MAP = {
    blindness: WH_IMG_BASE + 'blindness-thumb.jpg',
    autism:    WH_IMG_BASE + 'autism-thumb.jpg',
    deafness:  WH_IMG_BASE + 'deafness-thumb.jpg',
    downs:     WH_IMG_BASE + 'downs-thumb.jpg',
    dwarfism:  WH_IMG_BASE + 'dwarfism-thumb.jpg',
    mobility:  WH_IMG_BASE + 'mobility-thumb.jpg',
    tourettes: WH_IMG_BASE + 'tourettes-thumb.jpg',
    bonus:     WH_IMG_BASE + 'bonus-full.jpg'
};
var WH_FULL_MAP = {
    blindness: WH_IMG_BASE + 'blindness-full.jpg',
    autism:    WH_IMG_BASE + 'autism-full.jpg',
    deafness:  WH_IMG_BASE + 'deafness-full.jpg',
    downs:     WH_IMG_BASE + 'downs-full.jpg',
    dwarfism:  WH_IMG_BASE + 'dwarfism-full.jpg',
    mobility:  WH_IMG_BASE + 'mobility-full.jpg',
    tourettes: WH_IMG_BASE + 'tourettes-full.jpg',
    bonus:     WH_IMG_BASE + 'bonus-full.jpg'
};

var WH_MOVE_KEYS = ['w','a','s','d','W','A','S','D',
    'ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];

// ── INITIALIZE ───────────────────────────────────────────────

AbleWheel.prototype.initialize = function () {
    this.isOpen        = false;
    this.hintVisible   = false;
    this._logThrottle  = 0;
    this._uid          = 'aw_' + Math.random().toString(36).slice(2, 8);

    // Game state
    this._totalScore    = 0;
    this._roundScore    = 0;
    this._currentSeg    = null;
    this._currentPhrase = null;
    this._guessed       = {};
    this._isSpinning    = false;
    this._wheelAngle    = 0;
    this._tipIdx        = 0;
    this._tipTimer      = 0;
    this._wheelImgs     = {};

    // Preload wheel thumbnail images
    var self = this;
    Object.keys(WH_THUMB_MAP).forEach(function (k) {
        var img = new Image();
        img.src = WH_THUMB_MAP[k];
        self._wheelImgs[k] = img;
    });

    this._injectStyles();
    this._buildHint();
    this._buildOverlay();

    this._onKeyDown = function (e) {
        if (e.key === 'Escape' && self.isOpen) self._close();
        if ((e.key === 'e' || e.key === 'E') && self.hintVisible && !self.isOpen) self._open();
    };
    window.addEventListener('keydown', this._onKeyDown);

    if (this.autoLoad) setTimeout(function () { self._open(); }, 1000);
    console.log('[AbleWheel] initialized —', this._uid);
};

// ── CSS ──────────────────────────────────────────────────────

AbleWheel.prototype._injectStyles = function () {
    if (document.getElementById('able-wheel-styles')) return;
    var s = document.createElement('style');
    s.id = 'able-wheel-styles';
    s.textContent = [
        // The website serves these fonts itself (games-fonts.css); other hosts still get them from Google Fonts.
        (document.querySelector('link[href*="games-fonts.css"]') ? '' : "@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@400;500;600;700&display=swap');"),
        '.aw-overlay{position:fixed;inset:0;z-index:2147483647;display:none;',
        '  align-items:center;justify-content:center;',
        '  background:rgba(0,0,0,0.93);backdrop-filter:blur(10px);}',
        '.aw-overlay.open{display:flex;}',

        // Shared container
        '.aw-box{width:min(820px,96vw);max-height:95vh;display:flex;flex-direction:column;',
        '  background:linear-gradient(135deg,#0d1f5c,#050a1a);',
        '  border-radius:18px;border:1px solid rgba(234,179,8,0.3);overflow:hidden;position:relative;}',

        // Close button
        '.aw-close{position:absolute;top:10px;right:14px;background:none;border:none;',
        '  color:rgba(245,245,245,0.4);font-size:20px;cursor:pointer;z-index:10;line-height:1;padding:4px 8px;}',
        '.aw-close:hover{color:#f5f5f5;}',

        // Panel visibility
        '.aw-panel{display:none;flex-direction:column;flex:1;min-height:0;}',
        '.aw-panel.aw-show{display:flex;}',

        // INTRO panel
        '.aw-intro{align-items:center;justify-content:center;gap:16px;padding:36px 28px;text-align:center;}',
        '.aw-badge{font-family:"DM Sans",sans-serif;font-size:10px;letter-spacing:0.2em;text-transform:uppercase;',
        '  border:1px solid rgba(234,179,8,0.4);border-radius:20px;padding:4px 18px;color:#eab308;}',
        '.aw-intro-title{font-family:"Playfair Display",serif;font-size:clamp(26px,5vw,44px);',
        '  font-weight:900;color:#f5f5f5;line-height:1.05;}',
        '.aw-intro-title span{color:#eab308;}',
        '.aw-intro-sub{font-family:"DM Sans",sans-serif;font-size:14px;color:rgba(245,245,245,0.5);max-width:440px;}',
        '.aw-tipbox{max-width:480px;background:rgba(234,179,8,0.07);border:1px solid rgba(234,179,8,0.22);',
        '  border-radius:12px;padding:14px 18px;font-size:13px;color:#f5f5f5;line-height:1.65;}',
        '.aw-tipbox strong{color:#eab308;} .aw-tipbox em{color:rgba(245,245,245,0.75);font-style:normal;}',
        '.aw-tip-lbl{display:block;font-size:10px;letter-spacing:0.18em;text-transform:uppercase;',
        '  color:#eab308;font-weight:700;margin-bottom:6px;}',
        '.aw-play-btn{font-family:"DM Sans",sans-serif;font-size:16px;font-weight:700;',
        '  background:#eab308;color:#0a0800;border:none;border-radius:50px;',
        '  padding:14px 56px;cursor:pointer;transition:transform 0.15s;',
        '  box-shadow:0 0 28px rgba(234,179,8,0.35);}',
        '.aw-play-btn:hover{transform:translateY(-2px);}',

        // SPIN panel
        '.aw-spin{flex-direction:row;gap:0;overflow:hidden;}',
        '.aw-spin-left{display:flex;flex-direction:column;align-items:center;justify-content:center;',
        '  gap:14px;padding:20px;flex:1;min-width:0;}',
        '.aw-spin-right{width:220px;display:flex;flex-direction:column;gap:10px;',
        '  padding:20px 16px;border-left:1px solid rgba(255,255,255,0.07);overflow-y:auto;flex-shrink:0;}',
        '.aw-wheel-wrap{position:relative;display:flex;align-items:center;justify-content:center;}',
        '.aw-pointer{position:absolute;right:-6px;top:50%;transform:translateY(-50%);',
        '  width:0;height:0;border-top:14px solid transparent;border-bottom:14px solid transparent;',
        '  border-right:26px solid #eab308;filter:drop-shadow(0 0 6px rgba(234,179,8,0.7));z-index:2;}',
        '.aw-spin-btn{font-family:"DM Sans",sans-serif;font-size:16px;font-weight:700;',
        '  background:#eab308;color:#0a0800;border:none;border-radius:50px;',
        '  padding:12px 48px;cursor:pointer;transition:transform 0.15s;',
        '  box-shadow:0 0 22px rgba(234,179,8,0.3);}',
        '.aw-spin-btn:hover:not(:disabled){transform:translateY(-2px);}',
        '.aw-spin-btn:disabled{opacity:0.4;cursor:default;}',
        '.aw-spin-result{font-family:"DM Sans",sans-serif;font-size:13px;font-weight:600;',
        '  color:#eab308;min-height:20px;text-align:center;}',
        '.aw-total-score{font-size:11px;color:rgba(245,245,245,0.4);text-align:center;}',
        '.aw-total-score strong{color:#f5f5f5;font-size:16px;}',
        '.aw-tip-side-lbl{font-size:9px;letter-spacing:0.16em;text-transform:uppercase;',
        '  color:rgba(234,179,8,0.6);font-weight:700;}',
        '.aw-tip-side{font-size:12px;color:#f5f5f5;line-height:1.6;flex:1;}',
        '.aw-tip-side strong{color:#eab308;} .aw-tip-side em{color:rgba(245,245,245,0.75);font-style:normal;}',
        '.aw-tip-nav{display:flex;gap:8px;}',
        '.aw-tip-nav button{font-family:"DM Sans",sans-serif;font-size:11px;background:rgba(255,255,255,0.05);',
        '  color:rgba(245,245,245,0.5);border:1px solid rgba(255,255,255,0.1);border-radius:20px;',
        '  padding:4px 12px;cursor:pointer;}',
        '.aw-tip-nav button:hover{background:rgba(255,255,255,0.1);}',
        '.aw-tip-num{font-size:9px;color:rgba(245,245,245,0.3);margin-top:2px;}',

        // REVEAL panel
        '.aw-reveal{align-items:center;justify-content:center;gap:14px;padding:32px 24px;',
        '  text-align:center;position:relative;overflow:hidden;}',
        '.aw-reveal-bg{position:absolute;inset:0;background-size:cover;background-position:center;',
        '  filter:blur(14px) brightness(0.3);transform:scale(1.1);z-index:0;}',
        '.aw-reveal-content{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:14px;}',
        '.aw-reveal-gallery{font-family:"DM Sans",sans-serif;font-size:11px;letter-spacing:0.22em;',
        '  text-transform:uppercase;color:#eab308;border:1px solid rgba(234,179,8,0.4);',
        '  border-radius:20px;padding:4px 18px;}',
        '.aw-reveal-pts{font-family:"Playfair Display",serif;font-size:48px;font-weight:900;color:#eab308;}',
        '.aw-reveal-tip{max-width:420px;font-size:14px;color:#f5f5f5;line-height:1.7;}',
        '.aw-reveal-img{width:min(200px,45vw);height:min(200px,45vw);border-radius:50%;',
        '  object-fit:cover;border:3px solid rgba(234,179,8,0.5);',
        '  box-shadow:0 0 32px rgba(234,179,8,0.25);}',
        '.aw-reveal-next{font-size:12px;color:rgba(245,245,245,0.4);}',

        // BOARD panel
        '.aw-board{position:relative;overflow:hidden;}',
        '.aw-board-bg{position:absolute;inset:0;background-size:cover;background-position:center;',
        '  filter:blur(12px) brightness(0.2);transform:scale(1.1);z-index:0;}',
        '.aw-board-content{position:relative;z-index:1;display:flex;flex-direction:column;',
        '  gap:8px;padding:16px 18px;flex:1;min-height:0;}',
        '.aw-board-top{display:flex;justify-content:space-between;align-items:center;flex-shrink:0;}',
        '.aw-board-cat{font-family:"DM Sans",sans-serif;font-size:10px;letter-spacing:0.2em;',
        '  text-transform:uppercase;color:#eab308;border:1px solid rgba(234,179,8,0.35);',
        '  border-radius:20px;padding:3px 14px;}',
        '.aw-board-scores{display:flex;gap:10px;align-items:center;}',
        '.aw-score-pill{font-family:"DM Sans",sans-serif;font-size:11px;',
        '  background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);',
        '  border-radius:20px;padding:3px 12px;color:rgba(245,245,245,0.6);}',
        '.aw-score-pill strong{color:#eab308;}',
        '.aw-big-board{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;',
        '  gap:5px 8px;flex-shrink:0;padding:8px 0;}',
        '.aw-word{display:flex;gap:5px;}',
        '.aw-tile{width:clamp(22px,5vw,36px);height:clamp(30px,6vw,44px);',
        '  background:rgba(255,255,255,0.07);border:1px solid rgba(255,255,255,0.2);',
        '  border-radius:5px;display:flex;align-items:center;justify-content:center;',
        '  font-family:"DM Sans",sans-serif;font-size:clamp(12px,2.5vw,20px);',
        '  font-weight:700;color:#f5f5f5;transition:all 0.2s;}',
        '.aw-tile.revealed{background:rgba(234,179,8,0.15);border-color:rgba(234,179,8,0.5);color:#eab308;}',
        '.aw-tile.solved{background:rgba(52,211,153,0.18);border-color:rgba(52,211,153,0.6);color:#34d399;}',
        '.aw-board-msg{font-family:"DM Sans",sans-serif;font-size:13px;font-weight:600;',
        '  color:#f5f5f5;text-align:center;min-height:20px;flex-shrink:0;}',
        '.aw-keyboard{display:flex;flex-wrap:wrap;justify-content:center;gap:5px;flex-shrink:0;padding:4px 0;}',
        '.aw-key{font-family:"DM Sans",sans-serif;font-size:clamp(11px,2vw,14px);font-weight:600;',
        '  width:clamp(24px,4vw,38px);height:clamp(26px,4.5vw,38px);',
        '  background:rgba(255,255,255,0.08);color:#f5f5f5;border:1px solid rgba(255,255,255,0.15);',
        '  border-radius:6px;cursor:pointer;transition:all 0.12s;}',
        '.aw-key:hover:not(:disabled){background:rgba(234,179,8,0.2);border-color:rgba(234,179,8,0.4);}',
        '.aw-key.hit{background:rgba(52,211,153,0.2);border-color:rgba(52,211,153,0.5);color:#34d399;}',
        '.aw-key.miss{background:rgba(255,80,80,0.12);border-color:rgba(255,80,80,0.3);color:rgba(245,245,245,0.25);}',
        '.aw-key:disabled{cursor:default;}',
        '.aw-board-actions{display:flex;gap:10px;justify-content:center;align-items:center;flex-shrink:0;margin-top:2px;}',
        '.aw-reveal-ans-btn{font-family:"DM Sans",sans-serif;font-size:12px;font-weight:500;',
        '  background:rgba(255,255,255,0.08);color:rgba(245,245,245,0.55);',
        '  border:1px solid rgba(255,255,255,0.15);border-radius:50px;padding:7px 20px;cursor:pointer;}',
        '.aw-spin-again-btn{font-family:"DM Sans",sans-serif;font-size:13px;font-weight:700;',
        '  background:#eab308;color:#0a0800;border:none;border-radius:50px;',
        '  padding:9px 28px;cursor:pointer;}',
        '.aw-board-tip{font-size:11px;color:rgba(245,245,245,0.35);text-align:center;',
        '  line-height:1.5;flex-shrink:0;max-width:480px;align-self:center;}',
        '.aw-board-tip strong{color:rgba(234,179,8,0.6);} .aw-board-tip em{color:rgba(245,245,245,0.4);font-style:normal;}',

        // SOLVED panel
        '.aw-solved{align-items:center;justify-content:center;gap:18px;padding:36px 28px;',
        '  text-align:center;position:relative;overflow:hidden;}',
        '.aw-solved-bg{position:absolute;inset:0;background-size:cover;background-position:center;',
        '  filter:blur(16px) brightness(0.25);transform:scale(1.1);z-index:0;}',
        '.aw-solved-content{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:16px;}',
        '.aw-solved-badge{font-size:48px;}',
        '.aw-solved-title{font-family:"Playfair Display",serif;font-size:32px;font-weight:900;color:#f5f5f5;}',
        '.aw-solved-phrase{font-family:"DM Sans",sans-serif;font-size:clamp(15px,3vw,22px);',
        '  font-weight:700;color:#eab308;letter-spacing:0.05em;}',
        '.aw-solved-scores{display:flex;gap:20px;align-items:center;}',
        '.aw-solved-score-block{display:flex;flex-direction:column;align-items:center;gap:4px;}',
        '.aw-solved-score-lbl{font-size:10px;letter-spacing:0.18em;text-transform:uppercase;color:rgba(245,245,245,0.4);}',
        '.aw-solved-score-val{font-family:"Playfair Display",serif;font-size:36px;font-weight:900;color:#eab308;}',
        '.aw-solved-score-val.total{color:#34d399;}',
        '.aw-solved-actions{display:flex;gap:12px;align-items:center;}',
        '.aw-again-btn{font-family:"DM Sans",sans-serif;font-size:14px;font-weight:700;',
        '  background:#eab308;color:#0a0800;border:none;border-radius:50px;',
        '  padding:12px 38px;cursor:pointer;transition:transform 0.15s;',
        '  box-shadow:0 0 22px rgba(234,179,8,0.3);}',
        '.aw-again-btn:hover{transform:translateY(-2px);}',
        '.aw-close-btn{font-family:"DM Sans",sans-serif;font-size:13px;font-weight:500;',
        '  background:rgba(255,255,255,0.08);color:rgba(245,245,245,0.55);',
        '  border:1px solid rgba(255,255,255,0.15);border-radius:50px;padding:10px 28px;cursor:pointer;}'
    ].join('');
    document.head.appendChild(s);
};

// ── HINT ─────────────────────────────────────────────────────

AbleWheel.prototype._buildHint = function () {
    var self = this;
    var h = document.createElement('div');
    h.style.cssText = [
        'position:fixed',
        'bottom:180px',
        'left:50%',
        'transform:translateX(-50%)',
        'background:rgba(10,8,0,0.82)',
        'border:1px solid rgba(234,179,8,0.5)',
        'border-radius:50px',
        'padding:10px 26px',
        "font-family:'DM Sans',sans-serif",
        'font-size:14px',
        'font-weight:600',
        'color:#eab308',
        'pointer-events:auto',
        'cursor:pointer',
        'z-index:2147483640',
        'opacity:0',
        'transition:opacity 0.3s',
        'white-space:nowrap',
        'user-select:none'
    ].join(';');
    h.innerHTML = '\uD83C\uDFB6 ' + this.hintText + ' <span style="opacity:0.5;font-weight:400;margin-left:6px;">[E]</span>';
    h.addEventListener('click', function () { self._open(); });
    document.body.appendChild(h);
    this._hint = h;
};

AbleWheel.prototype._showHint = function () {
    if (this.hintVisible || this.isOpen) return;
    this.hintVisible = true;
    this._hint.style.opacity = '1';
};
AbleWheel.prototype._hideHint = function () {
    if (!this.hintVisible) return;
    this.hintVisible = false;
    this._hint.style.opacity = '0';
};

// ── OVERLAY ──────────────────────────────────────────────────

AbleWheel.prototype._buildOverlay = function () {
    var self = this;

    var ov = document.createElement('div');
    ov.className = 'aw-overlay';

    var box = document.createElement('div');
    box.className = 'aw-box';

    // Close button
    var closeBtn = document.createElement('button');
    closeBtn.className = 'aw-close';
    closeBtn.innerHTML = '&#x2715;';
    closeBtn.addEventListener('click', function () { self._close(); });
    box.appendChild(closeBtn);

    // Build all panels
    box.appendChild(this._buildIntroPanel());
    box.appendChild(this._buildSpinPanel());
    box.appendChild(this._buildRevealPanel());
    box.appendChild(this._buildBoardPanel());
    box.appendChild(this._buildSolvedPanel());

    ov.appendChild(box);
    document.body.appendChild(ov);
    this._overlay = ov;

    this._setPanel('intro');
};

// ── INTRO PANEL ──────────────────────────────────────────────

AbleWheel.prototype._buildIntroPanel = function () {
    var self = this;
    var el = document.createElement('div');
    el.className = 'aw-panel aw-intro';
    el.id = this._uid + '-intro';

    var badge = document.createElement('div');
    badge.className = 'aw-badge';
    badge.textContent = 'Able Art Alliance';

    var title = document.createElement('div');
    title.className = 'aw-intro-title';
    title.innerHTML = 'Wheel of <span>Awareness</span>';

    var sub = document.createElement('div');
    sub.className = 'aw-intro-sub';
    sub.textContent = 'Spin the wheel, guess the phrase, and discover what makes every disability community unique.';

    var tipBox = document.createElement('div');
    tipBox.className = 'aw-tipbox';
    var tipLbl = document.createElement('span');
    tipLbl.className = 'aw-tip-lbl';
    tipLbl.textContent = '\uD83D\uDCA1 Did You Know?';
    var tipText = document.createElement('span');
    tipText.id = this._uid + '-intro-tip';
    tipText.innerHTML = WH_TIPS[0];
    tipBox.appendChild(tipLbl);
    tipBox.appendChild(tipText);

    var btn = document.createElement('button');
    btn.className = 'aw-play-btn';
    btn.textContent = '\uD83C\uDFB0 Spin the Wheel!';
    btn.addEventListener('click', function () { self._setPanel('spin'); });

    el.appendChild(badge);
    el.appendChild(title);
    el.appendChild(sub);
    el.appendChild(tipBox);
    el.appendChild(btn);

    this._introTipEl = tipText;
    return el;
};

// ── SPIN PANEL ───────────────────────────────────────────────

AbleWheel.prototype._buildSpinPanel = function () {
    var self = this;
    var el = document.createElement('div');
    el.className = 'aw-panel aw-spin';
    el.id = this._uid + '-spin';

    // ── LEFT: wheel + button
    var left = document.createElement('div');
    left.className = 'aw-spin-left';

    var wheelWrap = document.createElement('div');
    wheelWrap.className = 'aw-wheel-wrap';

    var canvas = document.createElement('canvas');
    var wSize = Math.floor(Math.min(window.innerWidth < 700 ? window.innerWidth * 0.78 : window.innerWidth * 0.4, window.innerHeight * 0.5, 320));
    canvas.width = wSize;
    canvas.height = wSize;
    canvas.style.cssText = 'border-radius:50%;border:3px solid rgba(234,179,8,0.4);display:block;';
    this._canvas = canvas;
    this._ctx    = canvas.getContext('2d');

    var pointer = document.createElement('div');
    pointer.className = 'aw-pointer';

    wheelWrap.appendChild(canvas);
    wheelWrap.appendChild(pointer);

    var spinBtn = document.createElement('button');
    spinBtn.className = 'aw-spin-btn';
    spinBtn.id = this._uid + '-spinbtn';
    spinBtn.textContent = '\uD83C\uDFB0 SPIN!';
    spinBtn.addEventListener('click', function () { self._spinWheel(); });
    this._spinBtn = spinBtn;

    var spinResult = document.createElement('div');
    spinResult.className = 'aw-spin-result';
    spinResult.id = this._uid + '-spinresult';
    this._spinResult = spinResult;

    var totalScoreEl = document.createElement('div');
    totalScoreEl.className = 'aw-total-score';
    totalScoreEl.innerHTML = 'Total Score: <strong id="' + this._uid + '-totalscore">0</strong>';
    this._totalScoreEl = totalScoreEl;

    left.appendChild(wheelWrap);
    left.appendChild(spinBtn);
    left.appendChild(spinResult);
    left.appendChild(totalScoreEl);

    // ── RIGHT: tips
    var right = document.createElement('div');
    right.className = 'aw-spin-right';

    var tipLbl = document.createElement('div');
    tipLbl.className = 'aw-tip-side-lbl';
    tipLbl.textContent = '\uD83D\uDCA1 Awareness Tip';

    var tipText = document.createElement('div');
    tipText.className = 'aw-tip-side';
    tipText.innerHTML = WH_TIPS[0];
    this._spinTipEl = tipText;

    var tipNum = document.createElement('div');
    tipNum.className = 'aw-tip-num';
    tipNum.id = this._uid + '-tipnum';
    tipNum.textContent = 'TIP 1 OF ' + WH_TIPS.length;
    this._tipNumEl = tipNum;

    var tipNav = document.createElement('div');
    tipNav.className = 'aw-tip-nav';
    var prevTip = document.createElement('button');
    prevTip.textContent = '\u2190 Prev';
    prevTip.addEventListener('click', function () { self._prevTip(); });
    var nextTip = document.createElement('button');
    nextTip.textContent = 'Next \u2192';
    nextTip.addEventListener('click', function () { self._nextTip(); });
    tipNav.appendChild(prevTip);
    tipNav.appendChild(nextTip);

    right.appendChild(tipLbl);
    right.appendChild(tipText);
    right.appendChild(tipNum);
    right.appendChild(tipNav);

    el.appendChild(left);
    el.appendChild(right);
    return el;
};

// ── REVEAL PANEL ─────────────────────────────────────────────

AbleWheel.prototype._buildRevealPanel = function () {
    var el = document.createElement('div');
    el.className = 'aw-panel aw-reveal';
    el.id = this._uid + '-reveal';

    var bg = document.createElement('div');
    bg.className = 'aw-reveal-bg';
    this._revealBg = bg;

    var content = document.createElement('div');
    content.className = 'aw-reveal-content';

    var galleryEl = document.createElement('div');
    galleryEl.className = 'aw-reveal-gallery';
    this._revealGallery = galleryEl;

    var img = document.createElement('img');
    img.className = 'aw-reveal-img';
    img.alt = '';
    this._revealImg = img;

    var ptsEl = document.createElement('div');
    ptsEl.className = 'aw-reveal-pts';
    this._revealPts = ptsEl;

    var tipEl = document.createElement('div');
    tipEl.className = 'aw-reveal-tip';
    this._revealTip = tipEl;

    var nextEl = document.createElement('div');
    nextEl.className = 'aw-reveal-next';
    nextEl.textContent = 'Going to the board…';

    content.appendChild(galleryEl);
    content.appendChild(img);
    content.appendChild(ptsEl);
    content.appendChild(tipEl);
    content.appendChild(nextEl);

    el.appendChild(bg);
    el.appendChild(content);
    return el;
};

// ── BOARD PANEL ──────────────────────────────────────────────

AbleWheel.prototype._buildBoardPanel = function () {
    var self = this;
    var el = document.createElement('div');
    el.className = 'aw-panel aw-board';
    el.id = this._uid + '-board';

    var bg = document.createElement('div');
    bg.className = 'aw-board-bg';
    this._boardBg = bg;

    var content = document.createElement('div');
    content.className = 'aw-board-content';

    // Top bar
    var top = document.createElement('div');
    top.className = 'aw-board-top';

    var catEl = document.createElement('div');
    catEl.className = 'aw-board-cat';
    this._boardCat = catEl;

    var scoresEl = document.createElement('div');
    scoresEl.className = 'aw-board-scores';
    scoresEl.innerHTML =
        '<div class="aw-score-pill">Round: <strong id="' + this._uid + '-roundscore">0</strong></div>' +
        '<div class="aw-score-pill">Total: <strong id="' + this._uid + '-boardtotal">0</strong></div>';
    this._roundScoreEl = null; // set via id
    this._boardTotalEl = null;

    top.appendChild(catEl);
    top.appendChild(scoresEl);
    content.appendChild(top);

    // Big board tiles
    var bigBoard = document.createElement('div');
    bigBoard.className = 'aw-big-board';
    bigBoard.id = this._uid + '-bigboard';
    this._bigBoard = bigBoard;
    content.appendChild(bigBoard);

    // Message
    var msgEl = document.createElement('div');
    msgEl.className = 'aw-board-msg';
    msgEl.id = this._uid + '-boardmsg';
    this._boardMsg = msgEl;
    content.appendChild(msgEl);

    // Keyboard
    var kb = document.createElement('div');
    kb.className = 'aw-keyboard';
    kb.id = this._uid + '-keyboard';
    this._keyboard = kb;
    content.appendChild(kb);

    // Actions row
    var actions = document.createElement('div');
    actions.className = 'aw-board-actions';

    var revealAnsBtn = document.createElement('button');
    revealAnsBtn.className = 'aw-reveal-ans-btn';
    revealAnsBtn.textContent = '\uD83D\uDCA1 Show Answer';
    revealAnsBtn.addEventListener('click', function () { self._revealAnswer(); });
    this._revealAnsBtn = revealAnsBtn;

    var spinAgainBtn = document.createElement('button');
    spinAgainBtn.className = 'aw-spin-again-btn';
    spinAgainBtn.textContent = '\uD83C\uDFB0 Spin Again';
    spinAgainBtn.style.display = 'none';
    spinAgainBtn.addEventListener('click', function () { self._goSpin(); });
    this._spinAgainBtn = spinAgainBtn;

    actions.appendChild(revealAnsBtn);
    actions.appendChild(spinAgainBtn);
    content.appendChild(actions);

    // Mini tip
    var boardTip = document.createElement('div');
    boardTip.className = 'aw-board-tip';
    boardTip.id = this._uid + '-boardtip';
    this._boardTip = boardTip;
    content.appendChild(boardTip);

    el.appendChild(bg);
    el.appendChild(content);
    return el;
};

// ── SOLVED PANEL ─────────────────────────────────────────────

AbleWheel.prototype._buildSolvedPanel = function () {
    var self = this;
    var el = document.createElement('div');
    el.className = 'aw-panel aw-solved';
    el.id = this._uid + '-solved';

    var bg = document.createElement('div');
    bg.className = 'aw-solved-bg';
    this._solvedBg = bg;

    var content = document.createElement('div');
    content.className = 'aw-solved-content';

    var badge = document.createElement('div');
    badge.className = 'aw-solved-badge';
    badge.textContent = '\uD83C\uDF89';

    var title = document.createElement('div');
    title.className = 'aw-solved-title';
    title.textContent = 'Awareness Achieved!';

    var phraseEl = document.createElement('div');
    phraseEl.className = 'aw-solved-phrase';
    this._solvedPhrase = phraseEl;

    var scores = document.createElement('div');
    scores.className = 'aw-solved-scores';

    var roundBlock = document.createElement('div');
    roundBlock.className = 'aw-solved-score-block';
    var roundLbl = document.createElement('div');
    roundLbl.className = 'aw-solved-score-lbl';
    roundLbl.textContent = 'Round';
    var roundVal = document.createElement('div');
    roundVal.className = 'aw-solved-score-val';
    this._solvedRound = roundVal;
    roundBlock.appendChild(roundLbl);
    roundBlock.appendChild(roundVal);

    var div = document.createElement('div');
    div.style.cssText = 'width:1px;height:40px;background:rgba(255,255,255,0.15);';

    var totalBlock = document.createElement('div');
    totalBlock.className = 'aw-solved-score-block';
    var totalLbl = document.createElement('div');
    totalLbl.className = 'aw-solved-score-lbl';
    totalLbl.textContent = 'Total';
    var totalVal = document.createElement('div');
    totalVal.className = 'aw-solved-score-val total';
    this._solvedTotal = totalVal;
    totalBlock.appendChild(totalLbl);
    totalBlock.appendChild(totalVal);

    scores.appendChild(roundBlock);
    scores.appendChild(div);
    scores.appendChild(totalBlock);

    var actions = document.createElement('div');
    actions.className = 'aw-solved-actions';

    var againBtn = document.createElement('button');
    againBtn.className = 'aw-again-btn';
    againBtn.textContent = '\uD83C\uDFB0 Spin Again!';
    againBtn.addEventListener('click', function () { self._goSpin(); });

    var closeBtn2 = document.createElement('button');
    closeBtn2.className = 'aw-close-btn';
    closeBtn2.textContent = 'Close';
    closeBtn2.addEventListener('click', function () { self._close(); });

    actions.appendChild(againBtn);
    actions.appendChild(closeBtn2);

    content.appendChild(badge);
    content.appendChild(title);
    content.appendChild(phraseEl);
    content.appendChild(scores);
    content.appendChild(actions);

    el.appendChild(bg);
    el.appendChild(content);
    return el;
};

// ── PANEL SWITCHER ───────────────────────────────────────────

AbleWheel.prototype._setPanel = function (name) {
    var panels = ['intro','spin','reveal','board','solved'];
    var self = this;
    panels.forEach(function (p) {
        var el = document.getElementById(self._uid + '-' + p);
        if (el) el.classList.toggle('aw-show', p === name);
    });
    if (name === 'spin') {
        var self = this;
        setTimeout(function () { self._drawWheel(self._wheelAngle); }, 80);
    }
};

// ── WHEEL DRAWING ────────────────────────────────────────────

AbleWheel.prototype._drawWheel = function (angle) {
    var canvas = this._canvas;
    var ctx    = this._ctx;
    if (!canvas || !ctx) return;
    var n     = WH_SEGMENTS.length;
    var slice = (2 * Math.PI) / n;
    var cx    = canvas.width / 2;
    var cy    = canvas.height / 2;
    var r     = cx - 2;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    WH_SEGMENTS.forEach(function (seg, i) {
        var startA = angle + i * slice - Math.PI / 2;
        var endA   = startA + slice;
        var midA   = startA + slice / 2;

        // Slice fill + optional thumb image
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, r, startA, endA);
        ctx.closePath();
        ctx.clip();
        ctx.fillStyle = seg.color;
        ctx.fill();
        // thumbnail overlay
        // (images preloaded in initialize)
        ctx.restore();

        // Stroke
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, r, startA, endA);
        ctx.closePath();
        ctx.strokeStyle = '#eab308';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Label
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(midA);
        ctx.shadowColor = 'rgba(0,0,0,0.85)';
        ctx.shadowBlur = 4;
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 18px DM Sans,sans-serif';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        var lines = seg.label.split(' ');
        if (lines.length > 1) {
            lines.forEach(function (l, li) {
                ctx.fillText(l, r - 8, (li - (lines.length - 1) / 2) * 16);
            });
        } else {
            ctx.fillText(seg.label, r - 8, 0);
        }
        // Points badge
        ctx.shadowBlur = 0;
        ctx.font = 'bold 13px DM Sans,sans-serif';
        ctx.fillStyle = '#eab308';
        ctx.fillText(seg.pts > 0 ? seg.pts : '\u00d72', r - 8, lines.length > 1 ? 32 : 26);
        ctx.restore();
    });

    // Hub
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.fillStyle = '#050a1a';
    ctx.fill();
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#eab308';
    ctx.font = 'bold 7px DM Sans,sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ABLE', cx, cy - 3);
    ctx.fillText('ART', cx, cy + 5);
};

// ── SPIN LOGIC ───────────────────────────────────────────────

AbleWheel.prototype._spinWheel = function () {
    if (this._isSpinning) return;
    this._isSpinning = true;
    this._spinBtn.disabled = true;
    this._spinResult.textContent = '';

    var self       = this;
    var targetIdx  = Math.floor(Math.random() * WH_SEGMENTS.length);
    var n          = WH_SEGMENTS.length;
    var sliceAngle = (2 * Math.PI) / n;
    var extraSpins = Math.PI * 2 * (5 + Math.floor(Math.random() * 3));
    var targetAngle = extraSpins + (Math.PI * 2 - targetIdx * sliceAngle);
    var startAngle  = this._wheelAngle;
    var duration    = 3500 + Math.random() * 1000;
    var startTime   = null;
    var tickCount   = 0;

    function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

    function animate(ts) {
        if (!startTime) startTime = ts;
        var elapsed  = ts - startTime;
        var progress = Math.min(elapsed / duration, 1);
        var eased    = easeOut(progress);
        var curAngle = startAngle + targetAngle * eased;
        self._wheelAngle = curAngle;
        self._drawWheel(curAngle);
        var ticks = Math.floor(curAngle / (Math.PI / 4));
        if (ticks > tickCount) { tickCount = ticks; self._sndSpin(); }
        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            self._wheelAngle = curAngle % (Math.PI * 2);
            self._isSpinning = false;
            var seg = WH_SEGMENTS[targetIdx];
            self._currentSeg = seg;
            self._sndLand();
            self._spinResult.textContent = '\u25b6 ' + seg.label +
                (seg.pts > 0 ? ' \u2014 ' + seg.pts + ' pts' : ' \u2014 BONUS \u00d72!');
            self._onLanded(seg);
        }
    }
    requestAnimationFrame(animate);
};

AbleWheel.prototype._onLanded = function (seg) {
    var matches = WH_PHRASES.filter(function (p) { return p.gallery === seg.key; });
    if (!matches.length) matches = WH_PHRASES.filter(function (p) { return p.gallery === 'bonus'; });
    this._currentPhrase = matches[Math.floor(Math.random() * matches.length)];
    this._showReveal(seg, this._currentPhrase);
};

// ── REVEAL FLOW ──────────────────────────────────────────────

AbleWheel.prototype._showReveal = function (seg, phrase) {
    var self = this;
    var url  = WH_FULL_MAP[seg.key] || '';
    this._revealBg.style.backgroundImage = 'url(' + url + ')';
    this._revealImg.src = WH_FULL_MAP[seg.key] || '';
    this._revealGallery.textContent = seg.label.toUpperCase() + ' GALLERY';
    this._revealPts.textContent = seg.pts > 0 ? seg.pts + ' PTS' : 'BONUS \u00d72!';
    this._revealTip.textContent = seg.tip;
    this._setPanel('reveal');
    setTimeout(function () { self._showBoard(seg, phrase); }, 3000);
};

// ── BOARD FLOW ───────────────────────────────────────────────

AbleWheel.prototype._showBoard = function (seg, phrase) {
    this._guessed    = {};
    this._roundScore = 0;

    var url = WH_FULL_MAP[seg.key] || '';
    this._boardBg.style.backgroundImage = 'url(' + url + ')';
    this._boardCat.textContent = phrase.category;

    var rsEl = document.getElementById(this._uid + '-roundscore');
    var btEl = document.getElementById(this._uid + '-boardtotal');
    if (rsEl) rsEl.textContent = '0';
    if (btEl) btEl.textContent = this._totalScore;

    this._buildBigBoard(phrase.phrase);
    this._buildKeyboard();

    this._boardMsg.textContent = 'Guess a letter!';
    this._revealAnsBtn.style.display = '';
    this._spinAgainBtn.style.display = 'none';
    this._boardTip.innerHTML = WH_TIPS[this._tipIdx];

    this._setPanel('board');
};

AbleWheel.prototype._buildBigBoard = function (phrase) {
    var board = this._bigBoard;
    board.innerHTML = '';
    var words = phrase.split(' ');
    words.forEach(function (word, wi) {
        var wrap = document.createElement('div');
        wrap.className = 'aw-word';
        word.split('').forEach(function (ch) {
            var tile = document.createElement('div');
            tile.className = 'aw-tile';
            tile.dataset.letter = ch;
            wrap.appendChild(tile);
        });
        board.appendChild(wrap);
        if (wi < words.length - 1) {
            var sp = document.createElement('div');
            sp.style.cssText = 'width:16px;';
            board.appendChild(sp);
        }
    });
};

AbleWheel.prototype._buildKeyboard = function () {
    var self = this;
    var kb = this._keyboard;
    kb.innerHTML = '';
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(function (ch) {
        var btn = document.createElement('button');
        btn.className = 'aw-key';
        btn.textContent = ch;
        btn.dataset.letter = ch;
        btn.addEventListener('click', function () { self._guessLetter(ch, btn); });
        kb.appendChild(btn);
    });
};

AbleWheel.prototype._guessLetter = function (letter, btn) {
    if (this._guessed[letter]) return;
    this._guessed[letter] = true;
    btn.disabled = true;

    var phrase = this._currentPhrase.phrase;
    var count  = 0;
    phrase.split('').forEach(function (ch) { if (ch === letter) count++; });

    if (count > 0) {
        var pts = this._currentSeg.pts > 0 ? this._currentSeg.pts : 350;
        // Double for bonus
        if (this._currentSeg.key === 'bonus') pts = pts * 2;
        this._roundScore += pts * count;
        btn.classList.add('hit');
        this._boardMsg.textContent = '\u2713 ' + count + ' letter' + (count > 1 ? 's' : '') +
            '! +' + (pts * count) + ' pts';
        this._sndCorrect();

        var uid = this._uid;
        var rsEl = document.getElementById(uid + '-roundscore');
        if (rsEl) rsEl.textContent = this._roundScore;

        // Reveal tiles
        var board = this._bigBoard;
        board.querySelectorAll('.aw-tile[data-letter="' + letter + '"]').forEach(function (t) {
            t.textContent = letter;
            t.classList.add('revealed');
        });
        var self = this;
        setTimeout(function () { self._checkSolved(); }, 400);
    } else {
        btn.classList.add('miss');
        this._boardMsg.textContent = '\u2717 No ' + letter + ' \u2014 try another letter!';
        this._sndWrong();
    }
};

AbleWheel.prototype._checkSolved = function () {
    var tiles = this._bigBoard.querySelectorAll('.aw-tile[data-letter]');
    var allRevealed = true;
    tiles.forEach(function (t) { if (!t.classList.contains('revealed')) allRevealed = false; });
    if (allRevealed) this._onSolved();
};

AbleWheel.prototype._onSolved = function () {
    this._sndSolve();
    this._totalScore += this._roundScore;
    var btEl = document.getElementById(this._uid + '-boardtotal');
    if (btEl) btEl.textContent = this._totalScore;
    var tsEl = document.getElementById(this._uid + '-totalscore');
    if (tsEl) tsEl.textContent = this._totalScore;
    this._boardMsg.textContent = '\uD83C\uDF89 Solved! Amazing!';

    // Flash tiles green
    this._bigBoard.querySelectorAll('.aw-tile.revealed').forEach(function (t) {
        t.classList.add('solved');
    });

    var self = this;
    setTimeout(function () {
        self._solvedPhrase.textContent = self._currentPhrase.phrase;
        self._solvedRound.textContent  = self._roundScore;
        self._solvedTotal.textContent  = self._totalScore;
        self._solvedBg.style.backgroundImage = 'url(' + (WH_FULL_MAP[self._currentSeg.key] || '') + ')';
        self._setPanel('solved');
    }, 1200);
};

AbleWheel.prototype._revealAnswer = function () {
    var self = this;
    this._currentPhrase.phrase.split('').forEach(function (ch) {
        if (ch !== ' ') {
            self._bigBoard.querySelectorAll('.aw-tile[data-letter="' + ch + '"]').forEach(function (t) {
                t.textContent = ch;
                t.classList.add('revealed');
            });
        }
    });
    this._keyboard.querySelectorAll('.aw-key').forEach(function (b) { b.disabled = true; });
    this._boardMsg.textContent = "Here's the answer! Ready for the next round?";
    this._revealAnsBtn.style.display = 'none';
    this._spinAgainBtn.style.display = '';
};

AbleWheel.prototype._goSpin = function () {
    this._spinBtn.disabled = false;
    this._spinResult.textContent = '';
    this._setPanel('spin');
    var self = this;
    setTimeout(function () { self._drawWheel(self._wheelAngle); }, 80);
};

// ── TIPS ─────────────────────────────────────────────────────

AbleWheel.prototype._showTip = function () {
    var t = WH_TIPS[this._tipIdx];
    if (this._spinTipEl)  this._spinTipEl.innerHTML  = t;
    if (this._introTipEl) this._introTipEl.innerHTML  = t;
    if (this._boardTip)   this._boardTip.innerHTML    = t;
    if (this._tipNumEl)   this._tipNumEl.textContent =
        'TIP ' + (this._tipIdx + 1) + ' OF ' + WH_TIPS.length;
};
AbleWheel.prototype._nextTip = function () {
    this._tipIdx = (this._tipIdx + 1) % WH_TIPS.length;
    this._showTip();
};
AbleWheel.prototype._prevTip = function () {
    this._tipIdx = (this._tipIdx - 1 + WH_TIPS.length) % WH_TIPS.length;
    this._showTip();
};

// ── AUDIO ────────────────────────────────────────────────────

AbleWheel.prototype._tone = function (f, d, t, v) {
    try {
        var ac = new (window.AudioContext || window.webkitAudioContext)();
        var o  = ac.createOscillator();
        var g  = ac.createGain();
        o.connect(g); g.connect(ac.destination);
        o.type = t || 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(v || 0.08, ac.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + d);
        o.start(); o.stop(ac.currentTime + d);
    } catch (e) {}
};
AbleWheel.prototype._sndSpin    = function () {
    for (var i = 0; i < 3; i++) {
        (function (ii) {
            setTimeout(function () {
                var f = 200 + Math.random() * 400;
                this._tone(f, 0.05, 'triangle', 0.04);
            }.bind(this), ii * 60);
        }.bind(this))(i);
    }
};
AbleWheel.prototype._sndLand    = function () {
    var self = this;
    [440, 550, 660].forEach(function (f, i) {
        setTimeout(function () { self._tone(f, 0.15, 'sine', 0.1); }, i * 80);
    });
};
AbleWheel.prototype._sndCorrect = function () {
    var self = this;
    [523, 659, 784].forEach(function (f, i) {
        setTimeout(function () { self._tone(f, 0.12, 'sine', 0.09); }, i * 70);
    });
};
AbleWheel.prototype._sndWrong   = function () { this._tone(220, 0.2, 'sawtooth', 0.06); };
AbleWheel.prototype._sndSolve   = function () {
    var self = this;
    [523, 659, 784, 1047, 1319].forEach(function (f, i) {
        setTimeout(function () { self._tone(f, 0.22, 'sine', 0.1); }, i * 90);
    });
};

// ── OPEN / CLOSE ─────────────────────────────────────────────

AbleWheel.prototype._open = function () {
    if (this.isOpen) return;
    this.isOpen = true;
    this._hideHint();
    this._releaseKeys();
    var self = this;
    setTimeout(function () { if (self.app.keyboard) self.app.keyboard.detach(); }, 80);
    if (document.pointerLockElement) document.exitPointerLock();
    this._overlay.classList.add('open');
    this._setPanel('intro');
    this._showTip();
    window.ableCityUIOpen = true;
    this.app.fire('wheel:opened');
};

AbleWheel.prototype._close = function () {
    if (!this.isOpen) return;
    this.isOpen = false;
    this._overlay.classList.remove('open');
    this._releaseKeys();
    var self = this;
    setTimeout(function () { if (self.app.keyboard) self.app.keyboard.attach(window); }, 80);
    window.ableCityUIOpen = false;
    this.app.fire('wheel:closed');
};

// ── KEYS ─────────────────────────────────────────────────────

AbleWheel.prototype._releaseKeys = function () {
    WH_MOVE_KEYS.forEach(function (key) {
        var evt = new KeyboardEvent('keyup', {
            key: key, code: key.length === 1 ? 'Key' + key.toUpperCase() : key,
            bubbles: true, cancelable: true
        });
        window.dispatchEvent(evt);
        document.dispatchEvent(evt);
    });
};

// ── PLAYER POSITION ──────────────────────────────────────────

AbleWheel.prototype._getPlayerPos = function () {
    var byName = this.app.root.findByName('PLAYER');
    if (byName) return byName.getPosition();
    if (window.VIVERSE && VIVERSE.world && VIVERSE.world.localPlayer) {
        var lp = VIVERSE.world.localPlayer;
        if (lp.getPosition) return lp.getPosition();
        if (lp.entity && lp.entity.getPosition) return lp.entity.getPosition();
    }
    var tagged = this.app.root.findByTag('PLAYER');
    if (tagged && tagged.length > 0) return tagged[0].getPosition();
    if (this.playerName) {
        var named = this.app.root.findByName(this.playerName);
        if (named) return named.getPosition();
    }
    return null;
};

// ── UPDATE ───────────────────────────────────────────────────

AbleWheel.prototype.update = function (dt) {
    // Auto-cycle tips on spin screen every 8s
    if (this.isOpen) {
        this._tipTimer += dt;
        if (this._tipTimer >= 8) {
            this._tipTimer = 0;
            var spinPanel = document.getElementById(this._uid + '-spin');
            if (spinPanel && spinPanel.classList.contains('aw-show')) {
                this._nextTip();
            }
        }
        return;
    }

    var pos = this._getPlayerPos();
    if (this.debugLog) {
        this._logThrottle += dt;
        if (this._logThrottle >= 1.0) {
            this._logThrottle = 0;
            console.log('[AbleWheel] pos:', pos ? 'found' : 'null');
        }
    }
    if (!pos) return;

    var ep   = this.entity.getPosition();
    var dx   = ep.x - pos.x;
    var dz   = ep.z - pos.z;
    var dist = Math.sqrt(dx * dx + dz * dz);

    if (dist < this.triggerDistance) {
        this._showHint();
    } else if (dist > this.triggerDistance + 0.5) {
        this._hideHint();
    }
};

// ── DESTROY ──────────────────────────────────────────────────

AbleWheel.prototype.destroy = function () {
    window.removeEventListener('keydown', this._onKeyDown);
    if (this._overlay && this._overlay.parentNode)
        this._overlay.parentNode.removeChild(this._overlay);
    if (this._hint && this._hint.parentNode)
        this._hint.parentNode.removeChild(this._hint);
};
