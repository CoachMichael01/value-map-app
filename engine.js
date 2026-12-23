/* VALUE MAP — Personalized Scoring & Result Engine
   CoachMichael Consult · Value Monetization
   Runs 100% client-side with zero external calls or server storage.
   Designed so every sentence incorporates the user's actual answers.
*/
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ValueMapEngine = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  var YEARS_META = {
    'Under 2 years': { weight: 1, short: 'under 2 years', phrase: 'under 2 years' },
    '2–5 years': { weight: 2, short: '2–5 years', phrase: '2–5 years' },
    '6–10 years': { weight: 3, short: '6–10 years', phrase: '6–10 years' },
    '11–20 years': { weight: 4, short: '11–20 years', phrase: '11–20 years' },
    '20+ years': { weight: 5, short: '20+ years', phrase: 'over 20 years' }
  };

  var PROOF_LABELS = {
    work_samples: 'work samples',
    qualifications: 'qualifications',
    photos: 'before-and-after photos',
    records: 'records and numbers',
    testimonials: 'verifiable testimonials',
    none: 'none yet'
  };

  var PACKAGED_LABELS = {
    nothing: 'nothing yet',
    service: 'a service',
    document: 'a document/template',
    training: 'training',
    book: 'a book',
    product: 'a product'
  };

  var GOAL_LABELS = {
    first_buyer: 'First buyer',
    clearer_offer: 'Clearer offer',
    side_income: 'Side income',
    authority: 'Authority',
    book_product: 'A book or product',
    new_role: 'A new role'
  };

  function cleanText(raw) {
    if (!raw) return '';
    return String(raw)
      .replace(/\s+/g, ' ')
      .replace(/^[“"'`]+|[”"'`]+$/g, '')
      .replace(/[.!?]+$/g, '')
      .trim();
  }

  function stripLead(text, regex) {
    return cleanText(text).replace(regex, '').trim();
  }

  function lowerFirstSmart(text) {
    var s = cleanText(text);
    if (!s) return '';
    if (/^[A-Z]{2,}\b/.test(s) || /^I\b/.test(s) || /^[A-Z][a-z]*[A-Z]/.test(s.split(' ')[0])) {
      return s;
    }
    return s.charAt(0).toLowerCase() + s.slice(1);
  }

  function capFirst(text) {
    var s = cleanText(text);
    if (!s) return '';
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function joinNatural(items) {
    var list = items.filter(Boolean);
    if (list.length === 0) return '';
    if (list.length === 1) return list[0];
    if (list.length === 2) return list[0] + ' and ' + list[1];
    return list.slice(0, -1).join(', ') + ', and ' + list[list.length - 1];
  }

  function clamp(num, min, max) {
    return Math.max(min, Math.min(max, Math.round(num)));
  }

  var DANGLING_WORDS = {
    a: 1, an: 1, and: 1, as: 1, at: 1, basic: 1, by: 1, for: 1, from: 1, in: 1,
    into: 1, of: 1, on: 1, or: 1, the: 1, to: 1, with: 1, without: 1, your: 1,
    their: 1, our: 1, my: 1, that: 1, who: 1, which: 1, building: 1, facing: 1,
    tired: 1, very: 1, more: 1, less: 1
  };

  function smartTrimClause(text, maxWords) {
    var cleaned = cleanText(text);
    // Prefer splitting cleanly at natural punctuation if long
    var words = cleaned.split(/\s+/).filter(Boolean);
    if (words.length <= maxWords) return cleaned;

    var parts = cleaned.split(/\s*[;,—]\s*|\s+and\s+|\s+or\s+/i).filter(Boolean);
    if (parts.length > 1 && wordCount(parts[0]) >= 2 && wordCount(parts[0]) <= maxWords) {
      return parts[0].trim();
    }
    var sliced = words.slice(0, maxWords);
    while (sliced.length > 2 && DANGLING_WORDS[sliced[sliced.length - 1].toLowerCase().replace(/[^a-z]/g, '')]) {
      sliced.pop();
    }
    return sliced.join(' ').replace(/[,;:\-]+$/, '');
  }

  function wordCount(text) {
    return cleanText(text).split(/\s+/).filter(Boolean).length;
  }

  function titleCasePhrase(text) {
    var minor = { a: 1, an: 1, and: 1, as: 1, at: 1, by: 1, for: 1, in: 1, of: 1, on: 1, or: 1, the: 1, to: 1, with: 1 };
    return cleanText(text)
      .split(' ')
      .map(function (w, idx) {
        if (!w) return '';
        if (/^[A-Z0-9&+\-/]{2,}$/.test(w)) return w;
        var lw = w.toLowerCase();
        if (idx > 0 && minor[lw]) return lw;
        return w.charAt(0).toUpperCase() + w.slice(1);
      })
      .join(' ');
  }

  function isBroadBuyer(buyerText) {
    var b = cleanText(buyerText).toLowerCase();
    if (!b) return true;
    return /^(everyone|everybody|anyone|anybody|people|all people|the public|everyone who needs it|general public|humans|every business|anyone online)$/.test(b) ||
      (wordCount(b) <= 2 && /\b(everyone|everybody|anyone|anybody|people)\b/.test(b));
  }

  function isUncertainAI(text) {
    var t = cleanText(text).toLowerCase();
    return !t || /^(not sure|no idea|don't know|dont know|unsure|i don't know|none|nothing|ai can't|ai cannot|idk)\b/.test(t);
  }

  function normalizeSkill(raw) {
    var s = stripLead(raw, /^(people (usually |always |often )?ask me (for|about|to|how to)|they ask me (for|about|to|how to)|i (am good at|know how to|help with|do|handle|specialize in|specialise in)|my skill is|advice on|help with)\s+/i);
    return s || cleanText(raw);
  }

  function normalizeResult(raw) {
    var s = stripLead(raw, /^(it |this |that )?(helps them |creates |gives them |brings them |results in |so they can )/i);
    return s || cleanText(raw);
  }

  function normalizeSetting(raw) {
    var s = stripLead(raw, /^(in |at |within |working in |from |across )\s*/i);
    return s || cleanText(raw);
  }

  function formatSettingIn(setting) {
    var s = lowerFirstSmart(setting);
    if (!s) return 'your field';
    if (/^(a|an|the|my|our|their|public|private|local|small|large|corporate|nonprofit|ngo|fmcg|remote|freelance|online|hospital|school|church|community|government|federal|state|global|international)\b/i.test(s) || /s\b/.test(s.split(' ')[0])) {
      return s;
    }
    return s;
  }

  function normalizeBuyer(raw) {
    var s = stripLead(raw, /^(mostly |mainly |usually |probably |specifically )/i);
    return s || cleanText(raw);
  }

  function normalizeAIRisk(raw) {
    var s = stripLead(raw, /^(ai can |ai could |it can |it could |by |maybe ai could )/i);
    return s || cleanText(raw);
  }

  // Domain nuance detector — strictly shapes framing & human moat language while keeping user's words central.
  function detectDomain(combined) {
    var text = combined.toLowerCase();
    if (/\b(school|principal|teacher|education|curriculum|student|pupil|waec|headteacher|lecturer|university|academic|boarding|parent|pta|retir)\b/.test(text)) {
      return {
        id: 'education',
        offerKind: 'Institutional Advisory & Readiness Clinic',
        channelHint: 'school proprietor associations, alumni/retiree networks, and direct messages to 10 principals or board chairs',
        humanMoatAngle: 'reading a real staff room, handling difficult parents without escalation, managing exam-term discipline, and earning institutional trust when policies meet human behaviour',
        aiGenericFallback: 'generic lesson plans, policy templates, assembly speeches, or checklist drafts'
      };
    }
    if (/\b(data|analyst|analytics|sql|excel|power ?bi|tableau|dashboard|python|statistics|reporting|forecast|kpi|spreadsheet|research|survey|bi)\b/.test(text)) {
      return {
        id: 'data',
        offerKind: 'Decision Diagnostic & Dashboard Audit',
        channelHint: 'operations managers, finance leads, and SME founders on LinkedIn or WhatsApp groups who complain about messy monthly reports',
        humanMoatAngle: 'spotting which numbers are missing or politically skewed, asking the uncomfortable question behind a KPI drop, and translating messy records into a decision a non-technical boss actually acts on',
        aiGenericFallback: 'formula syntax, basic SQL queries, chart suggestions, or generic KPI summary write-ups'
      };
    }
    if (/\b(tailor|sew|fashion|carpenter|plumb|electric|mechanic|bake|chef|cater|hair|makeup|artisan|craft|weld|furniture|shoe|fabric|paint|repair|mason|tiling|wardrobe|cabinet)\b/.test(text)) {
      return {
        id: 'artisan',
        offerKind: 'Hands-On Assessment & Custom Starter Job',
        channelHint: 'neighbourhood WhatsApp groups, previous satisfied customers, event planners, and estate/property managers who need reliable workmanship',
        humanMoatAngle: 'inspecting physical materials with trained eyes, adjusting on the spot when measurements or weather misbehave, finishing cleanly under deadline, and standing physically behind the work',
        aiGenericFallback: 'mood-board inspiration images, rough cost-estimate lists, or generic how-to tutorials'
      };
    }
    if (/\b(hr|human resource|recruit|hiring|payroll|staff|onboarding|performance|compliance|policy|admin|operations|procurement|office manager|project manage)\b/.test(text)) {
      return {
        id: 'operations',
        offerKind: 'Workflow & Risk Audit Sprint',
        channelHint: 'SME owners outgrowing informal hiring, HR peers on LinkedIn, and founders adding their 5th to 30th employee',
        humanMoatAngle: 'navigating workplace tension discreetly, judging character beyond a polished CV, balancing legal exposure with team morale, and enforcing standards without killing loyalty',
        aiGenericFallback: 'standard job descriptions, generic policy handbooks, interview question lists, and routine memo drafts'
      };
    }
    if (/\b(account|tax|audit|finance|bookkeep|budget|cashflow|invoice|bank|credit|loan|compliance|cfo|treasury)\b/.test(text)) {
      return {
        id: 'finance',
        offerKind: 'Financial Clarity & Leak-Check Review',
        channelHint: 'business owners preparing for tax/audit cycles, cooperative societies, and finance-strapped founders via direct referrals',
        humanMoatAngle: 'catching silent cash leaks across informal records, understanding local regulatory quirks, advising a stressed owner calmly, and carrying fiduciary accountability',
        aiGenericFallback: 'bookkeeping definitions, generic budget templates, or surface-level ratio explanations'
      };
    }
    if (/\b(nurse|doctor|clinic|health|care|nutrition|wellness|therap|safety|hse|engineer|plant|maintenance|farm|agri|solar)\b/.test(text)) {
      return {
        id: 'technical_care',
        offerKind: 'Safety & Practical Review Session',
        channelHint: 'facility managers, family caregivers, community associations, or industry supervisors who carry day-to-day risk',
        humanMoatAngle: 'reading live site or patient signals before a failure compounds, making safe judgment calls under real-world constraints, and taking personal responsibility for outcomes',
        aiGenericFallback: 'standard reference summaries, generic checklists, or textbook troubleshooting guides'
      };
    }
    if (/\b(write|writer|copy|content|brand|design|video|photo|market|sales|social media|speak|coach|podcast|creator|edit|story)\b/.test(text)) {
      return {
        id: 'creator',
        offerKind: 'Focused Strategy Teardown & Starter Asset',
        channelHint: 'founders, consultants, and service firms whose current content or pitch feels flat and who already spend money trying to grow',
        humanMoatAngle: 'taste, sharp positioning, interviewing people to uncover what they actually mean, and knowing what resonates with a specific audience rather than sounding like recycled internet copy',
        aiGenericFallback: 'first-draft captions, generic blog outlines, standard sales scripts, or formulaic design variations'
      };
    }
    return {
      id: 'general',
      offerKind: 'Focused Diagnostic & Practical Action Session',
      channelHint: 'former colleagues, referral contacts, and niche WhatsApp/LinkedIn communities where your target buyer already asks for help',
      humanMoatAngle: 'real-world pattern recognition, honest judgment when trade-offs are unclear, direct accountability, and earning trust in the messy details that never show up in a prompt',
      aiGenericFallback: 'surface-level summaries, starter checklists, and generic step-by-step explanations'
    };
  }

  function buildProofProfile(proofList, proofDetailRaw) {
    var selected = Array.isArray(proofList) ? proofList.slice() : [];
    var hasNone = selected.length === 0 || (selected.length === 1 && selected[0] === 'none');
    var realProofs = hasNone ? [] : selected.filter(function (p) { return p !== 'none'; });
    var labels = realProofs.map(function (p) { return PROOF_LABELS[p] || p; });
    var detail = cleanText(proofDetailRaw);

    var score = 0;
    if (!hasNone) {
      if (realProofs.indexOf('work_samples') !== -1) score += 1.2;
      if (realProofs.indexOf('records') !== -1) score += 1.2;
      if (realProofs.indexOf('testimonials') !== -1) score += 1.3;
      if (realProofs.indexOf('photos') !== -1) score += 0.9;
      if (realProofs.indexOf('qualifications') !== -1) score += 0.8;
      if (detail.length >= 12) score += 0.6;
    }

    var summaryText = hasNone
      ? 'no documented proof yet'
      : joinNatural(labels) + (detail ? ' — e.g. ' + detail : '');

    return {
      hasNone: hasNone,
      keys: realProofs,
      labels: labels,
      detail: detail,
      summaryText: summaryText,
      strength: score
    };
  }

  function buildPackagedProfile(packagedList, packagedDetailRaw) {
    var selected = Array.isArray(packagedList) ? packagedList.slice() : [];
    var hasNothing = selected.length === 0 || (selected.length === 1 && selected[0] === 'nothing');
    var real = hasNothing ? [] : selected.filter(function (p) { return p !== 'nothing'; });
    var labels = real.map(function (p) { return PACKAGED_LABELS[p] || p; });
    var detail = cleanText(packagedDetailRaw);

    var leverage = 0;
    if (real.indexOf('service') !== -1) leverage = Math.max(leverage, 1);
    if (real.indexOf('document') !== -1 || real.indexOf('training') !== -1) leverage = Math.max(leverage, 2);
    if (real.indexOf('book') !== -1 || real.indexOf('product') !== -1) leverage = Math.max(leverage, 3);

    return {
      hasNothing: hasNothing,
      keys: real,
      labels: labels,
      detail: detail,
      leverage: leverage,
      summaryText: hasNothing
        ? 'nothing packaged yet'
        : joinNatural(labels) + (detail ? ' (' + detail + ')' : '')
    };
  }

  function chooseOfferFormat(packaged, goalKey, domain) {
    if (goalKey === 'new_role') {
      return {
        label: 'Value-Proof Case Brief + 45-Minute Advisory Call',
        duration: '45-minute paid briefing + 1-page summary memo'
      };
    }
    if (goalKey === 'book_product' || (packaged.keys.indexOf('service') !== -1 && packaged.keys.indexOf('document') === -1 && goalKey === 'side_income')) {
      return {
        label: 'Mini Practical Playbook + 30-Minute Setup Walkthrough',
        duration: '12–20 page PDF guide + 30-minute implementation call'
      };
    }
    if (goalKey === 'authority') {
      return {
        label: 'Live Diagnostic Clinic (' + domain.offerKind + ')',
        duration: '60-minute live review + written priority scorecard'
      };
    }
    if (packaged.keys.indexOf('document') !== -1 && packaged.keys.indexOf('service') === -1) {
      return {
        label: 'Done-With-You Implementation Call + Your Existing Template',
        duration: '60-minute live session + customised checklist'
      };
    }
    return {
      label: domain.offerKind,
      duration: '60-minute focused session + 1-page written action map'
    };
  }

  function generateResult(answers) {
    var rawSkill = cleanText(answers.q1_skill);
    var skill = normalizeSkill(rawSkill);
    var skillLower = lowerFirstSmart(skill);
    var skillShort = smartTrimClause(skill, 6);
    var skillTitle = titleCasePhrase(skillShort);

    var yearsKey = YEARS_META[answers.q2_years] ? answers.q2_years : '2–5 years';
    var yearsMeta = YEARS_META[yearsKey];
    var setting = normalizeSetting(answers.q2_setting);
    var settingIn = formatSettingIn(setting);

    var resultText = normalizeResult(answers.q3_result);
    var resultLower = lowerFirstSmart(resultText);

    var proof = buildProofProfile(answers.q4_proof, answers.q4_detail);
    var buyerRaw = normalizeBuyer(answers.q5_buyer);
    var buyerBroad = isBroadBuyer(buyerRaw);
    var buyerPhrase = buyerBroad ? ('your most urgent paying buyer') : lowerFirstSmart(buyerRaw);
    var buyerTitleShort = buyerBroad ? 'Your First Paying Buyer' : titleCasePhrase(smartTrimClause(buyerRaw, 5));

    var packaged = buildPackagedProfile(answers.q6_packaged, answers.q6_detail);

    var aiUncertain = isUncertainAI(answers.q7_ai);
    var aiRawClean = normalizeAIRisk(answers.q7_ai);
    var aiRiskLower = lowerFirstSmart(aiRawClean);

    var goalKey = GOAL_LABELS[answers.q8_goal] ? answers.q8_goal : 'first_buyer';
    var goalLabel = GOAL_LABELS[goalKey];

    var domain = detectDomain([skill, setting, resultText, buyerRaw, aiRawClean].join(' '));
    var offerFormat = chooseOfferFormat(packaged, goalKey, domain);

    // ==================== 1. SCORING (Honest, deterministic, 1–10) ====================
    var discoverScore = 3.5;
    if (wordCount(skill) >= 3) discoverScore += 1.5;
    if (wordCount(skill) >= 6) discoverScore += 0.7;
    if (wordCount(resultText) >= 3) discoverScore += 1.5;
    if (wordCount(resultText) >= 6) discoverScore += 0.8;
    if (/\d+|hour|day|week|month|money|cost|revenue|exam|pass|error|stress|time|loss|profit|staff|risk|leak|mistake|clarity|calm|trust|grade|delay|save|reduce|grow|avoid|prevent|faster|clearer|better/i.test(resultText)) {
      discoverScore += 0.9;
    }
    if (wordCount(skill) < 2) discoverScore -= 1;
    if (wordCount(resultText) < 2) discoverScore -= 1;
    discoverScore = clamp(discoverScore, 2, 9);

    var discoverReason = '';
    if (discoverScore >= 8) {
      discoverReason = 'You named a concrete demand (“' + skill + '”) and tied it to a real change (“' + resultLower + '”), so a stranger can grasp what you do fast — adding one crisp number will take it from clear to unmistakable.';
    } else if (discoverScore >= 6) {
      discoverReason = 'Your core skill (“' + skill + '”) is clear and linked to “' + resultLower + '”, though tightening the exact pain point or measurable consequence (time, money, risk, or calm) will make buyers pay attention faster.';
    } else {
      discoverReason = '“' + skill + '” and “' + resultLower + '” are still stated broadly; a buyer cannot tell whether you solve a mild inconvenience or an urgent problem until you name the exact stuck moment.';
    }

    var developScore = 1.5 + yearsMeta.weight * 0.85 + (wordCount(setting) >= 2 ? 0.9 : 0.3) + (proof.strength * 0.65);
    if (proof.hasNone) developScore -= 1.3;
    developScore = clamp(developScore, 2, 9);

    var developReason = '';
    if (proof.hasNone) {
      developReason = 'Your ' + yearsMeta.phrase + ' in ' + settingIn + ' gives you genuine grounding in ' + skillLower + ', but with no documented proof yet, buyers must take your word on faith — keeping this score low until you show evidence.';
    } else if (developScore >= 8) {
      developReason = capFirst(yearsMeta.short) + ' in ' + settingIn + ' backed by ' + proof.summaryText + ' shows durable depth in ' + skillLower + ' that newcomers cannot copy overnight.';
    } else {
      developReason = 'You bring ' + yearsMeta.short + ' in ' + settingIn + ' plus ' + proof.summaryText + ', which is a credible base — adding one outcome-focused record or verifiable quote tied to “' + resultLower + '” will raise trust fast.';
    }

    var packageScore = 2;
    if (!packaged.hasNothing) {
      if (packaged.keys.indexOf('service') !== -1) packageScore = 4.6;
      if (packaged.keys.indexOf('document') !== -1) packageScore = Math.max(packageScore, 5.8);
      if (packaged.keys.indexOf('training') !== -1) packageScore = Math.max(packageScore, 6.4);
      if (packaged.keys.indexOf('book') !== -1) packageScore = Math.max(packageScore, 7.4);
      if (packaged.keys.indexOf('product') !== -1) packageScore = Math.max(packageScore, 7.8);
      if (packaged.keys.length >= 2) packageScore += 0.9;
      if (packaged.keys.length >= 3) packageScore += 0.6;
      if (packaged.detail.length >= 8) packageScore += 0.5;
      if (!proof.hasNone) packageScore += 0.4;
    }
    packageScore = clamp(packageScore, 2, 9);

    var packageReason = '';
    if (packaged.hasNothing) {
      packageReason = 'Nothing around ' + skillLower + ' is packaged yet, so anyone interested has to guess what they get, how long it takes, and how to pay you.';
    } else if (packaged.keys.length === 1 && packaged.keys[0] === 'service') {
      packageReason = 'You already offer ' + packaged.summaryText + ', which proves people want ' + skillLower + ' — but without a fixed-scope starter offer or reusable sheet, every sale restarts from a custom chat.';
    } else {
      packageReason = 'Already having ' + packaged.summaryText + ' puts you ahead of most peers in ' + settingIn + '; the next win is turning that into one clean front-door offer aimed directly at ' + buyerPhrase + '.';
    }

    var marketScore = buyerBroad ? 3 : 5.8;
    if (!buyerBroad && wordCount(buyerRaw) >= 3) marketScore += 0.9;
    if (!buyerBroad && wordCount(buyerRaw) >= 5) marketScore += 0.5;
    if (!proof.hasNone) marketScore += 1.0;
    if (proof.keys.indexOf('testimonials') !== -1 || proof.keys.indexOf('records') !== -1) marketScore += 0.7;
    if (packaged.hasNothing) marketScore -= 0.7;
    marketScore = clamp(marketScore, 2, 9);

    var marketReason = '';
    if (buyerBroad) {
      marketReason = 'Naming “' + buyerRaw + '” leaves your market too wide to contact directly — you cannot message “everyone” about ' + skillLower + ' this week and expect paid replies.';
    } else if (proof.hasNone) {
      marketReason = 'Targeting ' + buyerPhrase + ' is specific enough to act on, but without proof showing “' + resultLower + '”, winning the first paid yes takes much more persuasion.';
    } else if (marketScore >= 8) {
      marketReason = capFirst(buyerRaw) + ' is a reachable, urgent audience for ' + skillLower + ', and having ' + joinNatural(proof.labels) + ' gives you real credibility when opening conversations.';
    } else {
      marketReason = capFirst(buyerRaw) + ' is a sensible first target for ' + skillLower + '; pinpointing the exact trigger moment that makes them act now will sharpen your outreach.';
    }

    var multiplyScore = 2.0;
    if (packaged.leverage === 1) multiplyScore = 4.0;
    if (packaged.leverage === 2) multiplyScore = 5.8;
    if (packaged.leverage === 3) multiplyScore = 7.4;
    if (packaged.keys.length >= 2) multiplyScore += 0.7;
    if (!aiUncertain && wordCount(aiRawClean) >= 3) multiplyScore += 1.0;
    if (yearsMeta.weight >= 4 && wordCount(setting) >= 2) multiplyScore += 0.7;
    if (aiUncertain) multiplyScore -= 0.6;
    multiplyScore = clamp(multiplyScore, 2, 9);

    var multiplyReason = '';
    if (packaged.hasNothing) {
      multiplyReason = 'With nothing packaged around ' + skillLower + ' yet, your value cannot multiply without your live time — and ' + (aiUncertain ? 'not yet naming AI’s generic layer' : 'AI covering “' + aiRiskLower + '”') + ' makes delaying a reusable asset riskier.';
    } else if (packaged.leverage === 1) {
      multiplyReason = 'With only ' + packaged.summaryText + ', every payment still depends on your live hours; adding one repeatable tool moves you above AI’s reach on ' + (aiUncertain ? domain.aiGenericFallback : '“' + aiRiskLower + '”') + '.';
    } else {
      multiplyReason = 'What you have packaged (' + packaged.summaryText + ') creates leverage beyond pure time-for-money, and ' + (aiUncertain ? 'spotting the generic parts AI can copy' : 'recognising that AI can handle “' + aiRiskLower + '”') + ' lets you charge for judgment instead of templates.';
    }

    var scores = [
      { key: 'discover', label: 'Discover', score: discoverScore, reason: discoverReason },
      { key: 'develop', label: 'Develop', score: developScore, reason: developReason },
      { key: 'package', label: 'Package', score: packageScore, reason: packageReason },
      { key: 'market', label: 'Market', score: marketScore, reason: marketReason },
      { key: 'multiply', label: 'Multiply', score: multiplyScore, reason: multiplyReason }
    ];
    var totalScore = scores.reduce(function (acc, item) { return acc + item.score; }, 0);

    // ==================== 2. VALUE STATEMENT (1 sentence) ====================
    var proofClause = proof.hasNone
      ? 'with no documented proof assembled yet'
      : 'backed by ' + joinNatural(proof.labels);

    var valueStatement = buyerBroad
      ? 'I help people who urgently need ' + skillLower + ' achieve a clear result — ' + resultLower + ' — using ' + yearsMeta.phrase + ' in ' + settingIn + ' (' + proofClause + ').'
      : 'I help ' + buyerPhrase + ' achieve a clear result — ' + resultLower + ' — using ' + yearsMeta.phrase + ' in ' + settingIn + ' focused on ' + skillLower + ' (' + proofClause + ').';

    // ==================== 3. BIGGEST PROOF GAP ====================
    var proofGapHeadline = '';
    var proofGapDetail = '';

    if (proof.hasNone) {
      proofGapHeadline = 'No visible evidence yet linking your ' + skillLower + ' to “' + resultLower + '”.';
      proofGapDetail = 'Your ' + yearsMeta.phrase + ' in ' + settingIn + ' proves the experience is real, but ' + buyerPhrase + ' cannot see it yet. The gap is not skill — it is having even 1 anonymised before-and-after breakdown or 2 verifiable words from someone helped by your ' + skillLower + '.';
    } else if (proof.keys.indexOf('testimonials') === -1) {
      proofGapHeadline = 'You hold ' + joinNatural(proof.labels) + ', but no verifiable third-party testimonial yet.';
      proofGapDetail = capFirst(buyerPhrase) + ' will trust a peer’s outcome faster than your own claim about ' + skillLower + '. Even one short, role-verified quote confirming how your work achieved “' + resultLower + '” turns your existing ' + joinNatural(proof.labels) + ' into buyer-ready proof.';
    } else if (proof.keys.indexOf('records') === -1 && proof.keys.indexOf('work_samples') === -1) {
      proofGapHeadline = 'You have ' + joinNatural(proof.labels) + ', but no concrete work sample or metric showing “' + resultLower + '”.';
      proofGapDetail = 'When ' + buyerPhrase + ' compares options for ' + skillLower + ', certificates and praise alone feel abstract. One redacted 1-page sample or measured result from ' + settingIn + ' showing before vs after will close that gap immediately.';
    } else if (proof.keys.indexOf('records') === -1) {
      proofGapHeadline = 'You have ' + joinNatural(proof.labels) + ', but no measured records or numbers attached.';
      proofGapDetail = 'To move ' + buyerPhrase + ' from “sounds good” to paying for ' + skillLower + ', add 1–3 honest metrics from ' + settingIn + ' (time saved, issues resolved, people trained, errors caught, or cost avoided) right beside your ' + joinNatural(proof.labels) + '.';
    } else if (proof.keys.indexOf('work_samples') === -1) {
      proofGapHeadline = 'Strong ' + joinNatural(proof.labels) + ', but no clean 1-page work sample a buyer can inspect.';
      proofGapDetail = capFirst(buyerPhrase) + ' wants to see how you think before paying for ' + skillLower + '. Turning one real case from ' + settingIn + ' into a crisp, anonymised 1-page walkthrough bridges that last step.';
    } else {
      proofGapHeadline = 'Your proof (' + joinNatural(proof.labels) + ') is solid — the gap is packaging it into one buyer-facing sheet.';
      proofGapDetail = 'Right now ' + (proof.detail ? 'evidence like “' + proof.detail + '”' : 'your evidence from ' + settingIn) + ' sits scattered instead of speaking directly to ' + buyerPhrase + '. Putting one concise “Problem → What I Did → Result” snapshot beside your ' + skillLower + ' offer stops you from underselling.';
    }

    // ==================== 4. MOST LIKELY FIRST BUYER ====================
    var buyerHeadline = buyerBroad
      ? 'Narrow “' + buyerRaw + '” down to one urgent decision-maker in ' + settingIn + '.'
      : capFirst(buyerRaw) + ' — specifically those actively needing help with ' + skillLower + '.';

    var buyerDetail = buyerBroad
      ? 'Nobody buys a general expert — they pay to get a concrete outcome: ' + resultLower + '. Start with the single group around ' + settingIn + ' that loses the most time, money, or trust when they lack help with ' + skillLower + ', then reach them via ' + domain.channelHint + '.'
      : 'They are your likeliest first buyer because they urgently want “' + resultLower + '” and can pay, sponsor, or open a door. Reach the first 10 directly through ' + domain.channelHint + ', opening with a short, plain note about your ' + yearsMeta.phrase + ' in ' + settingIn + '.';

    // ==================== 5. ONE FIRST OFFER (7-Day Package) ====================
    var offerTitle = skillTitle + ' — ' + (goalKey === 'new_role'
      ? 'Proof Brief & Advisory Call'
      : goalKey === 'book_product'
        ? 'Starter Field Guide + Setup Call'
        : goalKey === 'authority'
          ? 'Focused Diagnostic Clinic'
          : '7-Day Starter Audit & Fix Session');

    var offerIncludes = [
      'A short pre-session intake capturing their exact bottleneck with ' + skillLower + ' (shaped by patterns you saw across ' + yearsMeta.phrase + ' in ' + settingIn + ').',
      'A ' + offerFormat.duration + ' uncovering what gets in the way of “' + resultLower + '” and mapping 3 immediate corrections.',
      'A practical 1-page checklist or action summary tailored to ' + buyerPhrase + ' so they walk away with something usable the same week.'
    ];

    var offerProofAttach = proof.hasNone
      ? 'Since you have no proof gathered yet, spend 2 hours writing ONE anonymised 1-page “What Usually Goes Wrong With ' + skillTitle + '” example from your work in ' + settingIn + '. Attach it directly to your outreach message.'
      : 'Attach your strongest item from ' + proof.summaryText + ', framed as a crisp 3-line “Situation → What I Changed → ' + capFirst(resultLower) + '” note tailored for ' + buyerPhrase + '.';

    // ==================== 6. AI HALF-LIFE RISK ====================
    var aiCopyText = aiUncertain
      ? 'AI tools can already imitate the surface layer of ' + skillLower + ' — specifically ' + domain.aiGenericFallback + ' — whenever the task is routine and low-stakes.'
      : 'As you noted, AI can copy the generic layer of ' + skillLower + ' by “' + aiRiskLower + '” quickly and cheaply whenever a buyer only needs a starting draft.';

    var aiMoatText = 'AI cannot easily replace your ' + yearsMeta.phrase + ' inside ' + settingIn + ': ' + domain.humanMoatAngle + '. When there are real consequences tied to “' + resultLower + '”, ' + buyerPhrase + ' pays for trusted human judgment and accountability.';

    var aiRiskLevel = 'Moderate';
    if (aiUncertain || packaged.hasNothing) {
      aiRiskLevel = 'Moderate–High';
    } else if (packaged.leverage >= 2 && yearsMeta.weight >= 4) {
      aiRiskLevel = 'Low–Moderate';
    } else if (/code|formula|draft|template|faq|summar|copy|write|generic|outline|caption|basic/.test(aiRiskLower) && yearsMeta.weight <= 2) {
      aiRiskLevel = 'High';
    }

    // ==================== 7. EXACTLY 5 NEXT MOVES (This Week, Ordered) ====================
    var move1 = {
      title: 'Day 1: Lock your 1-sentence Value Statement',
      detail: 'Place this line in your WhatsApp bio or LinkedIn headline: “' + valueStatement + '” Read it aloud to one trusted peer who knows your work in ' + settingIn + ' and remove any word that feels stiff.'
    };

    var move2 = proof.hasNone
      ? {
          title: 'Day 2: Build your first proof piece from scratch',
          detail: 'Write a 1-page anonymised breakdown of one real ' + skillLower + ' issue you handled in ' + settingIn + ' — what was broken, what you changed, and how it delivered “' + resultLower + '”.'
        }
      : {
          title: 'Day 2: Close your Proof Gap for ' + buyerTitleShort,
          detail: proof.keys.indexOf('testimonials') === -1
            ? 'Message 2 people who experienced your ' + skillLower + ' in ' + settingIn + ' and ask for 2 honest sentences confirming “' + resultLower + '” — plus permission to cite their role.'
            : 'Assemble your ' + joinNatural(proof.labels) + (proof.detail ? ' (' + proof.detail + ')' : '') + ' onto one clean shareable PDF page anchored on “' + resultLower + '”.'
        };

    var move3 = {
      title: 'Day 3–4: Draft your 7-day offer sheet',
      detail: 'Write a simple 1-page outline for “' + offerTitle + '” listing the 3 inclusions above, the turnaround, your chosen fee, and your attached proof. A clean PDF or WhatsApp note beats building a website first.'
    };

    var move4 = {
      title: 'Day 5: Reposition away from AI’s generic layer',
      detail: 'Add one bold line contrasting what ' + (aiUncertain ? 'AI already hands out (' + domain.aiGenericFallback + ')' : 'AI can imitate (“' + aiRiskLower + '”)') + ' with the human judgment you earned across ' + yearsMeta.phrase + ' in ' + settingIn + '. That sentence protects your fee.'
    };

    var move5DetailGoal = {
      first_buyer: 'Ask 3 of them for a 15-minute diagnostic chat to check whether “' + offerTitle + '” solves an urgent headache for them this month.',
      clearer_offer: 'Ask one question: “Which part of ' + skillLower + ' frustrates you most right now?” — use their exact wording to sharpen your offer headline.',
      side_income: 'Invite 2 of them to pilot “' + offerTitle + '” at an honest founding fee in exchange for a verifiable quote once finished.',
      authority: 'Share your 1-page insight note on ' + skillLower + ' with them, then publish one concise lesson from ' + settingIn + ' publicly.',
      book_product: 'Send your outline for a short practical guide on ' + skillLower + ' and ask which single chapter they would pay for first.',
      new_role: 'Send your 1-page proof brief highlighting “' + resultLower + '” and ask for one warm introduction to a decision-maker or board contact.'
    };

    var move5 = {
      title: 'Day 6–7: Contact 10 real people directly',
      detail: 'List 10 specific people matching ' + buyerPhrase + ' via ' + domain.channelHint + '. Send short, personal notes referencing ' + skillLower + ' — no mass broadcasts. ' + move5DetailGoal[goalKey]
    };

    var nextMoves = [move1, move2, move3, move4, move5];

    var resultObj = {
      meta: {
        skill: skill,
        years: yearsKey,
        setting: setting,
        result: resultText,
        buyer: buyerRaw,
        buyerBroad: buyerBroad,
        goalKey: goalKey,
        goalLabel: goalLabel,
        proofSummary: proof.summaryText,
        packagedSummary: packaged.summaryText
      },
      valueStatement: valueStatement,
      scores: scores,
      totalScore: totalScore,
      proofGap: {
        headline: proofGapHeadline,
        detail: proofGapDetail
      },
      firstBuyer: {
        headline: buyerHeadline,
        detail: buyerDetail
      },
      firstOffer: {
        title: offerTitle,
        format: offerFormat.label + ' · ' + offerFormat.duration,
        includes: offerIncludes,
        proofToAttach: offerProofAttach
      },
      aiHalfLife: {
        riskLevel: aiRiskLevel,
        canCopy: aiCopyText,
        cannotCopy: aiMoatText
      },
      nextMoves: nextMoves
    };

    resultObj.plainText = formatPlainText(resultObj);
    resultObj.whatsappShareText = formatWhatsAppShare(resultObj);
    resultObj.auditWhatsappUrl = buildAuditWhatsAppUrl(resultObj);
    resultObj.shareWhatsappUrl = 'https://wa.me/?text=' + encodeURIComponent(resultObj.whatsappShareText);

    return resultObj;
  }

  function formatPlainText(res) {
    var lines = [];
    lines.push('VALUE MAP — CoachMichael Consult');
    lines.push('Discover what you know. See what it could become.');
    lines.push('');
    lines.push('VALUE STATEMENT');
    lines.push(res.valueStatement);
    lines.push('');
    lines.push('SCORES (' + res.totalScore + '/50)');
    res.scores.forEach(function (s) {
      lines.push('- ' + s.label + ': ' + s.score + '/10 — ' + s.reason);
    });
    lines.push('');
    lines.push('BIGGEST PROOF GAP');
    lines.push(res.proofGap.headline);
    lines.push(res.proofGap.detail);
    lines.push('');
    lines.push('MOST LIKELY FIRST BUYER');
    lines.push(res.firstBuyer.headline);
    lines.push(res.firstBuyer.detail);
    lines.push('');
    lines.push('7-DAY FIRST OFFER');
    lines.push(res.firstOffer.title + ' (' + res.firstOffer.format + ')');
    res.firstOffer.includes.forEach(function (inc) {
      lines.push('* ' + inc);
    });
    lines.push('Proof to attach: ' + res.firstOffer.proofToAttach);
    lines.push('');
    lines.push('AI HALF-LIFE RISK: ' + res.aiHalfLife.riskLevel);
    lines.push('What AI can copy: ' + res.aiHalfLife.canCopy);
    lines.push('What AI cannot easily copy: ' + res.aiHalfLife.cannotCopy);
    lines.push('');
    lines.push('NEXT 5 MOVES (THIS WEEK)');
    res.nextMoves.forEach(function (m, idx) {
      lines.push((idx + 1) + '. ' + m.title + ' — ' + m.detail);
    });
    lines.push('');
    lines.push('90-Day Goal: ' + res.meta.goalLabel);
    lines.push('Mapped with VALUE MAP · CoachMichael Consult');
    lines.push('Ogunyemi Olamiposi Michael — Value Monetization Strategist');
    return lines.join('\n');
  }

  function formatWhatsAppShare(res) {
    var lines = [
      '*My VALUE MAP (CoachMichael Consult)*',
      '',
      '*Value Statement:* ' + res.valueStatement,
      '',
      '*Scores (' + res.totalScore + '/50):*',
      res.scores.map(function (s) { return s.label + ' ' + s.score + '/10'; }).join(' · '),
      '',
      '*Biggest Proof Gap:* ' + res.proofGap.headline,
      '*First Buyer:* ' + res.firstBuyer.headline,
      '*7-Day Offer:* ' + res.firstOffer.title,
      '*AI Half-Life Risk:* ' + res.aiHalfLife.riskLevel,
      '',
      '*Move #1 This Week:* ' + res.nextMoves[0].title,
      '',
      'CoachMichael Consult · Value Monetization'
    ];
    return lines.join('\n');
  }

  function buildAuditWhatsAppUrl(res) {
    var msg = [
      'Hello Coach Michael, I just completed my VALUE MAP and I am interested in the 1:1 Value Audit (₦25,000).',
      '',
      'Value Statement: ' + res.valueStatement,
      '',
      'Biggest Proof Gap: ' + res.proofGap.headline,
      '',
      '90-Day Goal: ' + res.meta.goalLabel
    ].join('\n');
    return 'https://wa.me/2347032918904?text=' + encodeURIComponent(msg);
  }

  return {
    generateResult: generateResult,
    formatPlainText: formatPlainText,
    formatWhatsAppShare: formatWhatsAppShare,
    buildAuditWhatsAppUrl: buildAuditWhatsAppUrl
  };
});
