/* VALUE MAP — Interactive 8-Question Wizard & Result Renderer
   CoachMichael Consult · Value Monetization
   All state stays in localStorage on the user's device. Zero network requests.
*/
(function () {
  'use strict';

  var STORAGE_KEY = 'coachmichael_valuemap_v1';
  var TOTAL_QUESTIONS = 8;

  var DEFAULT_ANSWERS = {
    q1_skill: '',
    q2_years: '',
    q2_setting: '',
    q3_result: '',
    q4_proof: [],
    q4_detail: '',
    q5_buyer: '',
    q6_packaged: [],
    q6_detail: '',
    q7_ai: '',
    q8_goal: ''
  };

  var QUESTIONS = [
    {
      index: 1,
      stage: 'Discover',
      title: 'What knowledge, skill, experience or idea do people already ask you for?',
      help: 'Write it in plain words — as if a colleague, neighbour, or client just asked for your help.',
      type: 'text_with_chips',
      field: 'q1_skill',
      placeholder: 'e.g. Excel reports, school discipline, bridal tailoring, grant writing',
      chipLabel: 'Or tap a starter to edit:',
      chips: [
        'Organising operations & staff',
        'Explaining data & numbers clearly',
        'Preparing students or exams',
        'Writing proposals & reports',
        'Practical repairs or craftwork',
        'Career & workplace mentoring'
      ],
      requiredMessage: 'Tell us one skill, experience, or idea people ask you for so your map stays specific to you.'
    },
    {
      index: 2,
      stage: 'Develop',
      title: 'How many years have you done it, and in what setting?',
      help: 'Pick your range, then name the real-world environment where you gained this experience.',
      type: 'years_and_setting',
      yearsOptions: ['Under 2 years', '2–5 years', '6–10 years', '11–20 years', '20+ years'],
      placeholder: 'e.g. Public schools, bank operations, freelance, workshop, NGO',
      requiredYearsMessage: 'Please select how many years you have done this.',
      requiredSettingMessage: 'Please write the setting or environment where you practised it.'
    },
    {
      index: 3,
      stage: 'Discover',
      title: 'What result, change or relief does it create for another person?',
      help: 'Focus on what improves, stops hurting, or becomes clear after they work with you.',
      type: 'text_with_chips',
      field: 'q3_result',
      placeholder: 'e.g. Faster decisions, fewer costly errors, better exam passes',
      chipLabel: 'Quick examples you can tap & adapt:',
      chips: [
        'Saves hours of wasted effort each week',
        'Prevents costly mistakes and rework',
        'Brings order, clarity and calm',
        'Improves income, sales or funding',
        'Resolves a stuck problem faster',
        'Builds confidence and capability'
      ],
      requiredMessage: 'Describe the result, change, or relief your work creates for another person.'
    },
    {
      index: 4,
      stage: 'Develop',
      title: 'What proof do you already have?',
      help: 'Choose every type you can genuinely show today. Pick “None yet” if you are starting fresh — honesty makes your map useful.',
      type: 'multi_select',
      field: 'q4_proof',
      exclusiveValue: 'none',
      detailField: 'q4_detail',
      detailLabel: 'Optional — name 1 specific example',
      detailPlaceholder: 'e.g. Led 38 teachers; 6 dashboards; 4 WhatsApp notes',
      options: [
        { value: 'work_samples', label: 'Work samples', sub: 'Reports, drafts, projects, portfolios' },
        { value: 'qualifications', label: 'Qualifications / certificates', sub: 'Training, licenses, formal credentials' },
        { value: 'photos', label: 'Photos / before-and-after', sub: 'Visible physical or visual outcomes' },
        { value: 'records', label: 'Records / numbers / reports', sub: 'Metrics, savings, pass rates, sales logs' },
        { value: 'testimonials', label: 'Testimonials you can verify', sub: 'Quotes, emails, WhatsApp praise from real people' },
        { value: 'none', label: 'None yet', sub: 'No documented proof gathered yet' }
      ],
      requiredMessage: 'Select at least one proof option (or choose “None yet”).'
    },
    {
      index: 5,
      stage: 'Market',
      title: 'Who has this problem most urgently and can pay, sponsor or open a door?',
      help: 'Be as specific as you can — a defined group is far easier to reach than “everyone”.',
      type: 'text_with_chips',
      field: 'q5_buyer',
      placeholder: 'e.g. Private school owners, SME finance leads, new parents',
      chipLabel: 'Or start from a buyer group:',
      chips: [
        'SME business owners',
        'Corporate teams & managers',
        'School proprietors & boards',
        'NGOs & institutional leaders',
        'Parents & families',
        'Professionals in transition',
        'Founders & creators'
      ],
      requiredMessage: 'Name who feels this problem most urgently so we can map your first buyer.'
    },
    {
      index: 6,
      stage: 'Package',
      title: 'What have you already packaged?',
      help: 'Select anything you already have in repeatable or sellable form — or “Nothing yet”.',
      type: 'multi_select',
      field: 'q6_packaged',
      exclusiveValue: 'nothing',
      detailField: 'q6_detail',
      detailLabel: 'Optional — what is it called or what does it cover?',
      detailPlaceholder: 'e.g. 2-hour audit, onboarding SOP checklist, weekend workshop',
      options: [
        { value: 'nothing', label: 'Nothing yet', sub: 'Still informal or word-of-mouth only' },
        { value: 'service', label: 'A service', sub: 'One-on-one help, consulting, or hands-on work' },
        { value: 'document', label: 'A document / template', sub: 'Guide, checklist, SOP, spreadsheet, kit' },
        { value: 'training', label: 'Training', sub: 'Workshop, class, coaching cohort, talk' },
        { value: 'book', label: 'A book', sub: 'Ebook, manual, or printed title' },
        { value: 'product', label: 'A product', sub: 'Physical or digital item sold repeatedly' }
      ],
      requiredMessage: 'Select what you have already packaged (or choose “Nothing yet”).'
    },
    {
      index: 7,
      stage: 'Multiply',
      title: 'How could AI copy the generic part of what you know?',
      help: 'Be realistic — naming the copyable part protects the human value you should charge for.',
      type: 'text_with_chips',
      field: 'q7_ai',
      placeholder: 'e.g. Drafting basic policy templates, writing SQL formulas, summarising standard advice',
      chipLabel: 'Common ways AI imitates routine work:',
      chips: [
        'Drafts generic templates & text',
        'Answers basic FAQs & theory',
        'Generates routine formulas or code',
        'Summarises standard checklists',
        'Creates starter outlines or visuals',
        'Not sure yet'
      ],
      requiredMessage: 'Tell us how AI could imitate the generic part — or tap “Not sure yet”.'
    },
    {
      index: 8,
      stage: 'Multiply',
      title: 'What do you want in the next 90 days?',
      help: 'Pick the single outcome that matters most right now. Your 5 next moves will aim directly at it.',
      type: 'single_select',
      field: 'q8_goal',
      options: [
        { value: 'first_buyer', label: 'First buyer', sub: 'Earn my first paid engagement from this' },
        { value: 'clearer_offer', label: 'Clearer offer', sub: 'Turn loose skill into one sharp promise' },
        { value: 'side_income', label: 'Side income', sub: 'Build steady extra revenue alongside my work' },
        { value: 'authority', label: 'Authority', sub: 'Be recognised and referred for this expertise' },
        { value: 'book_product', label: 'A book / product', sub: 'Package knowledge into an asset that sells repeatedly' },
        { value: 'new_role', label: 'A new role', sub: 'Use my proof to win a stronger seat or advisory role' }
      ],
      requiredMessage: 'Choose the main outcome you want over the next 90 days.'
    }
  ];

  var STAGES_ORDER = ['Discover', 'Develop', 'Package', 'Market', 'Multiply'];

  // App state
  var state = {
    view: 'landing', // 'landing' | 'quiz' | 'result'
    step: 1,
    answers: cloneAnswers(DEFAULT_ANSWERS),
    hasResult: false
  };

  var currentResult = null;
  var resetConfirmTimer = null;
  var resetArmed = false;

  // DOM references
  var els = {
    viewLanding: document.getElementById('view-landing'),
    viewQuiz: document.getElementById('view-quiz'),
    viewResult: document.getElementById('view-result'),
    btnBrandHome: document.getElementById('btn-brand-home'),
    btnStart: document.getElementById('btn-start'),
    btnResume: document.getElementById('btn-resume'),
    btnBack: document.getElementById('btn-back'),
    btnNext: document.getElementById('btn-next'),
    btnStartAgain: document.getElementById('btn-start-again'),
    btnEditAnswers: document.getElementById('btn-edit-answers'),
    progressLabel: document.getElementById('progress-label'),
    progressStage: document.getElementById('progress-stage'),
    progressFill: document.getElementById('progress-fill'),
    progressTrack: document.getElementById('progress-bar-track'),
    stageDots: document.getElementById('stage-dots'),
    questionKicker: document.getElementById('question-kicker'),
    questionTitle: document.getElementById('question-title'),
    questionHelp: document.getElementById('question-help'),
    questionBody: document.getElementById('question-body'),
    questionError: document.getElementById('question-error'),
    resValueStatement: document.getElementById('res-value-statement'),
    resOverallScore: document.getElementById('res-overall-score'),
    resGoalLabel: document.getElementById('res-goal-label'),
    resAiBadge: document.getElementById('res-ai-badge'),
    resScoresList: document.getElementById('res-scores-list'),
    resProofGapHeadline: document.getElementById('res-proof-gap-headline'),
    resProofGapDetail: document.getElementById('res-proof-gap-detail'),
    resBuyerHeadline: document.getElementById('res-buyer-headline'),
    resBuyerDetail: document.getElementById('res-buyer-detail'),
    resOfferTitle: document.getElementById('res-offer-title'),
    resOfferFormat: document.getElementById('res-offer-format'),
    resOfferIncludes: document.getElementById('res-offer-includes'),
    resOfferProof: document.getElementById('res-offer-proof'),
    resAiPill: document.getElementById('res-ai-pill'),
    resAiCopy: document.getElementById('res-ai-copy'),
    resAiMoat: document.getElementById('res-ai-moat'),
    resNextMoves: document.getElementById('res-next-moves'),
    btnWaShareTop: document.getElementById('btn-wa-share-top'),
    btnWaShareBottom: document.getElementById('btn-wa-share-bottom'),
    btnAuditWa: document.getElementById('btn-audit-wa'),
    copyFeedbackTop: document.getElementById('copy-feedback-top'),
    copyFeedbackBottom: document.getElementById('copy-feedback-bottom')
  };

  function cloneAnswers(src) {
    return {
      q1_skill: String(src.q1_skill || ''),
      q2_years: String(src.q2_years || ''),
      q2_setting: String(src.q2_setting || ''),
      q3_result: String(src.q3_result || ''),
      q4_proof: Array.isArray(src.q4_proof) ? src.q4_proof.slice() : [],
      q4_detail: String(src.q4_detail || ''),
      q5_buyer: String(src.q5_buyer || ''),
      q6_packaged: Array.isArray(src.q6_packaged) ? src.q6_packaged.slice() : [],
      q6_detail: String(src.q6_detail || ''),
      q7_ai: String(src.q7_ai || ''),
      q8_goal: String(src.q8_goal || '')
    };
  }

  function hasAnySavedProgress(ans) {
    return Boolean(
      (ans.q1_skill && ans.q1_skill.trim()) ||
      ans.q2_years ||
      (ans.q2_setting && ans.q2_setting.trim()) ||
      (ans.q3_result && ans.q3_result.trim()) ||
      ans.q4_proof.length > 0 ||
      (ans.q5_buyer && ans.q5_buyer.trim()) ||
      ans.q6_packaged.length > 0 ||
      (ans.q7_ai && ans.q7_ai.trim()) ||
      ans.q8_goal
    );
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        view: state.view,
        step: state.step,
        answers: state.answers,
        hasResult: state.hasResult
      }));
    } catch (e) {
      // Ignore storage quota or private browsing errors cleanly
    }
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return;
      state.answers = cloneAnswers(parsed.answers || DEFAULT_ANSWERS);
      state.step = Math.max(1, Math.min(TOTAL_QUESTIONS, parseInt(parsed.step, 10) || 1));
      state.hasResult = Boolean(parsed.hasResult);
      if (parsed.view === 'result' && state.hasResult) {
        state.view = 'result';
      } else if (parsed.view === 'quiz') {
        state.view = 'quiz';
      } else {
        state.view = 'landing';
      }
    } catch (e) {
      state.view = 'landing';
    }
  }

  function clearSavedState() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      // Ignore
    }
  }

  function scrollToTop() {
    var reset = function () {
      try {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      } catch (e) {
        window.scrollTo(0, 0);
      }
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };
    reset();
    if (window.requestAnimationFrame) {
      window.requestAnimationFrame(reset);
    }
  }

  function showView(viewName) {
    state.view = viewName;
    els.viewLanding.classList.toggle('hidden', viewName !== 'landing');
    els.viewQuiz.classList.toggle('hidden', viewName !== 'quiz');
    els.viewResult.classList.toggle('hidden', viewName !== 'result');

    if (viewName === 'landing') {
      var resumable = hasAnySavedProgress(state.answers);
      els.btnResume.classList.toggle('hidden', !resumable);
      els.btnResume.textContent = state.hasResult
        ? 'View my saved VALUE MAP'
        : 'Resume question ' + state.step + ' of ' + TOTAL_QUESTIONS;
    } else if (viewName === 'quiz') {
      renderQuestion();
    } else if (viewName === 'result') {
      renderResult();
    }
    saveState();
    scrollToTop();
  }

  function hideError() {
    els.questionError.classList.add('hidden');
    els.questionError.textContent = '';
  }

  function showError(msg) {
    els.questionError.textContent = msg;
    els.questionError.classList.remove('hidden');
  }

  function updateProgress(q) {
    var pct = (q.index / TOTAL_QUESTIONS) * 100;
    els.progressLabel.textContent = 'Question ' + q.index + ' of ' + TOTAL_QUESTIONS;
    els.progressStage.textContent = q.stage;
    els.progressFill.style.width = pct + '%';
    els.progressTrack.setAttribute('aria-valuenow', String(q.index));

    var activeStageIdx = STAGES_ORDER.indexOf(q.stage);
    var dotSpans = els.stageDots.querySelectorAll('span');
    for (var i = 0; i < dotSpans.length; i++) {
      dotSpans[i].classList.remove('is-active', 'is-done');
      if (i < activeStageIdx) dotSpans[i].classList.add('is-done');
      if (i === activeStageIdx) dotSpans[i].classList.add('is-active');
    }
  }

  function makeEl(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined && text !== null) el.textContent = text;
    return el;
  }

  function renderQuestion() {
    var q = QUESTIONS[state.step - 1];
    hideError();
    updateProgress(q);

    els.questionKicker.textContent = 'Question ' + q.index + ' · ' + q.stage;
    els.questionTitle.textContent = q.title;
    els.questionHelp.textContent = q.help;
    els.questionBody.innerHTML = '';

    els.btnNext.innerHTML = q.index === TOTAL_QUESTIONS
      ? 'See my VALUE MAP <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true"><path d="M4.5 10h11m0 0L11 5.5M15.5 10L11 14.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      : 'Next <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true"><path d="M7.5 5.5L12 10l-4.5 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    if (q.type === 'text_with_chips') {
      var label = makeEl('label', 'field-label', 'Your answer');
      label.setAttribute('for', 'input-' + q.field);

      var textarea = makeEl('textarea', 'text-area');
      textarea.id = 'input-' + q.field;
      textarea.rows = 3;
      textarea.maxLength = 260;
      textarea.placeholder = q.placeholder;
      textarea.value = state.answers[q.field] || '';
      textarea.addEventListener('input', function () {
        state.answers[q.field] = textarea.value;
        hideError();
        saveState();
        syncChipStates();
      });

      els.questionBody.appendChild(label);
      els.questionBody.appendChild(textarea);

      var chipLabel = makeEl('p', 'chip-group-label', q.chipLabel);
      var chipGrid = makeEl('div', 'chip-grid');
      var chipButtons = [];

      function syncChipStates() {
        var val = (state.answers[q.field] || '').trim().toLowerCase();
        chipButtons.forEach(function (btn) {
          btn.setAttribute('aria-pressed', btn.dataset.value.toLowerCase() === val ? 'true' : 'false');
        });
      }

      q.chips.forEach(function (chipText) {
        var btn = makeEl('button', 'chip', chipText);
        btn.type = 'button';
        btn.dataset.value = chipText;
        btn.setAttribute('aria-pressed', 'false');
        btn.addEventListener('click', function () {
          state.answers[q.field] = chipText;
          textarea.value = chipText;
          hideError();
          saveState();
          syncChipStates();
          textarea.focus();
        });
        chipButtons.push(btn);
        chipGrid.appendChild(btn);
      });

      syncChipStates();
      els.questionBody.appendChild(chipLabel);
      els.questionBody.appendChild(chipGrid);
    } else if (q.type === 'years_and_setting') {
      var yLabel = makeEl('p', 'field-label', 'Years of experience');
      els.questionBody.appendChild(yLabel);

      var yearsList = makeEl('div', 'options-list cols-2');
      var yearButtons = [];

      function syncYears() {
        yearButtons.forEach(function (b) {
          b.setAttribute('aria-pressed', state.answers.q2_years === b.dataset.value ? 'true' : 'false');
        });
      }

      q.yearsOptions.forEach(function (opt) {
        var btn = makeEl('button', 'option-card');
        btn.type = 'button';
        btn.dataset.value = opt;
        btn.setAttribute('aria-pressed', 'false');
        btn.appendChild(makeEl('span', 'option-indicator'));
        btn.appendChild(makeEl('span', 'option-text', opt));
        btn.addEventListener('click', function () {
          state.answers.q2_years = opt;
          hideError();
          saveState();
          syncYears();
        });
        yearButtons.push(btn);
        yearsList.appendChild(btn);
      });
      syncYears();
      els.questionBody.appendChild(yearsList);

      var sWrap = makeEl('div');
      var sLabel = makeEl('label', 'field-label', 'In what setting or industry?');
      sLabel.setAttribute('for', 'input-q2-setting');
      var sInput = makeEl('input', 'text-input');
      sInput.type = 'text';
      sInput.id = 'input-q2-setting';
      sInput.maxLength = 180;
      sInput.placeholder = q.placeholder;
      sInput.value = state.answers.q2_setting || '';
      sInput.addEventListener('input', function () {
        state.answers.q2_setting = sInput.value;
        hideError();
        saveState();
      });
      sInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleNext();
        }
      });
      sWrap.appendChild(sLabel);
      sWrap.appendChild(sInput);
      els.questionBody.appendChild(sWrap);
    } else if (q.type === 'multi_select') {
      var list = makeEl('div', 'options-list');
      var optBtns = [];

      function syncMulti() {
        var chosen = state.answers[q.field] || [];
        optBtns.forEach(function (b) {
          b.setAttribute('aria-pressed', chosen.indexOf(b.dataset.value) !== -1 ? 'true' : 'false');
        });
      }

      q.options.forEach(function (opt) {
        var btn = makeEl('button', 'option-card is-multi');
        btn.type = 'button';
        btn.dataset.value = opt.value;
        btn.setAttribute('aria-pressed', 'false');
        btn.appendChild(makeEl('span', 'option-indicator'));
        var txt = makeEl('span', 'option-text');
        txt.appendChild(makeEl('span', '', opt.label));
        if (opt.sub) txt.appendChild(makeEl('span', 'option-sub', opt.sub));
        btn.appendChild(txt);

        btn.addEventListener('click', function () {
          var arr = Array.isArray(state.answers[q.field]) ? state.answers[q.field].slice() : [];
          var val = opt.value;
          var idx = arr.indexOf(val);
          if (val === q.exclusiveValue) {
            arr = idx === -1 ? [val] : [];
          } else {
            arr = arr.filter(function (item) { return item !== q.exclusiveValue; });
            if (idx === -1) arr.push(val);
            else arr = arr.filter(function (item) { return item !== val; });
          }
          state.answers[q.field] = arr;
          hideError();
          saveState();
          syncMulti();
        });
        optBtns.push(btn);
        list.appendChild(btn);
      });
      syncMulti();
      els.questionBody.appendChild(list);

      if (q.detailField) {
        var dWrap = makeEl('div');
        var dLabel = makeEl('label', 'field-label');
        dLabel.setAttribute('for', 'input-' + q.detailField);
        dLabel.textContent = q.detailLabel + ' ';
        var optSpan = makeEl('span', 'field-optional', '(helps sharpen your map)');
        dLabel.appendChild(optSpan);

        var dInput = makeEl('input', 'text-input');
        dInput.type = 'text';
        dInput.id = 'input-' + q.detailField;
        dInput.maxLength = 180;
        dInput.placeholder = q.detailPlaceholder;
        dInput.value = state.answers[q.detailField] || '';
        dInput.addEventListener('input', function () {
          state.answers[q.detailField] = dInput.value;
          saveState();
        });
        dInput.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            handleNext();
          }
        });
        dWrap.appendChild(dLabel);
        dWrap.appendChild(dInput);
        els.questionBody.appendChild(dWrap);
      }
    } else if (q.type === 'single_select') {
      var sList = makeEl('div', 'options-list');
      var sButtons = [];

      function syncSingle() {
        sButtons.forEach(function (b) {
          b.setAttribute('aria-pressed', state.answers[q.field] === b.dataset.value ? 'true' : 'false');
        });
      }

      q.options.forEach(function (opt) {
        var btn = makeEl('button', 'option-card');
        btn.type = 'button';
        btn.dataset.value = opt.value;
        btn.setAttribute('aria-pressed', 'false');
        btn.appendChild(makeEl('span', 'option-indicator'));
        var txt = makeEl('span', 'option-text');
        txt.appendChild(makeEl('span', '', opt.label));
        if (opt.sub) txt.appendChild(makeEl('span', 'option-sub', opt.sub));
        btn.appendChild(txt);

        btn.addEventListener('click', function () {
          state.answers[q.field] = opt.value;
          hideError();
          saveState();
          syncSingle();
        });
        sButtons.push(btn);
        sList.appendChild(btn);
      });
      syncSingle();
      els.questionBody.appendChild(sList);
    }
  }

  function validateStep(stepNum) {
    var q = QUESTIONS[stepNum - 1];
    if (q.type === 'text_with_chips') {
      var val = (state.answers[q.field] || '').trim();
      if (val.length < 3) return q.requiredMessage;
      return '';
    }
    if (q.type === 'years_and_setting') {
      if (!state.answers.q2_years) return q.requiredYearsMessage;
      if ((state.answers.q2_setting || '').trim().length < 2) return q.requiredSettingMessage;
      return '';
    }
    if (q.type === 'multi_select') {
      if (!Array.isArray(state.answers[q.field]) || state.answers[q.field].length === 0) {
        return q.requiredMessage;
      }
      return '';
    }
    if (q.type === 'single_select') {
      if (!state.answers[q.field]) return q.requiredMessage;
      return '';
    }
    return '';
  }

  function handleNext() {
    var err = validateStep(state.step);
    if (err) {
      showError(err);
      return;
    }
    if (state.step < TOTAL_QUESTIONS) {
      state.step += 1;
      saveState();
      renderQuestion();
      scrollToTop();
    } else {
      state.hasResult = true;
      showView('result');
    }
  }

  function handleBack() {
    hideError();
    if (state.step > 1) {
      state.step -= 1;
      saveState();
      renderQuestion();
      scrollToTop();
    } else {
      showView('landing');
    }
  }

  function renderResult() {
    currentResult = window.ValueMapEngine.generateResult(state.answers);

    els.resValueStatement.textContent = currentResult.valueStatement;
    els.resOverallScore.textContent = currentResult.totalScore + ' / 50';
    els.resGoalLabel.textContent = currentResult.meta.goalLabel;
    els.resAiBadge.textContent = currentResult.aiHalfLife.riskLevel;

    // Scores
    els.resScoresList.innerHTML = '';
    currentResult.scores.forEach(function (item) {
      var row = makeEl('div', 'score-row');
      var top = makeEl('div', 'score-row-top');
      top.appendChild(makeEl('span', 'score-label', item.label));
      top.appendChild(makeEl('span', 'score-num', item.score + ' / 10'));
      row.appendChild(top);

      var track = makeEl('div', 'score-bar-track');
      var fill = makeEl('div', 'score-bar-fill');
      fill.style.width = (item.score * 10) + '%';
      track.appendChild(fill);
      row.appendChild(track);

      row.appendChild(makeEl('p', 'score-reason', item.reason));
      els.resScoresList.appendChild(row);
    });

    // Proof gap & First buyer
    els.resProofGapHeadline.textContent = currentResult.proofGap.headline;
    els.resProofGapDetail.textContent = currentResult.proofGap.detail;
    els.resBuyerHeadline.textContent = currentResult.firstBuyer.headline;
    els.resBuyerDetail.textContent = currentResult.firstBuyer.detail;

    // First offer
    els.resOfferTitle.textContent = currentResult.firstOffer.title;
    els.resOfferFormat.textContent = currentResult.firstOffer.format;
    els.resOfferIncludes.innerHTML = '';
    currentResult.firstOffer.includes.forEach(function (inc) {
      els.resOfferIncludes.appendChild(makeEl('li', '', inc));
    });
    els.resOfferProof.textContent = currentResult.firstOffer.proofToAttach;

    // AI Half-Life
    els.resAiPill.textContent = 'Risk: ' + currentResult.aiHalfLife.riskLevel;
    els.resAiCopy.textContent = currentResult.aiHalfLife.canCopy;
    els.resAiMoat.textContent = currentResult.aiHalfLife.cannotCopy;

    // 5 Next moves
    els.resNextMoves.innerHTML = '';
    currentResult.nextMoves.forEach(function (move) {
      var li = makeEl('li', 'move-item');
      var body = makeEl('div');
      body.appendChild(makeEl('p', 'move-title', move.title));
      body.appendChild(makeEl('p', 'move-detail', move.detail));
      li.appendChild(body);
      els.resNextMoves.appendChild(li);
    });

    // Dynamic WhatsApp links
    els.btnWaShareTop.setAttribute('href', currentResult.shareWhatsappUrl);
    els.btnWaShareBottom.setAttribute('href', currentResult.shareWhatsappUrl);
    els.btnAuditWa.setAttribute('href', currentResult.auditWhatsappUrl);

    hideCopyFeedback();
    resetStartAgainButton();
  }

  function hideCopyFeedback() {
    els.copyFeedbackTop.classList.add('hidden');
    els.copyFeedbackBottom.classList.add('hidden');
    els.copyFeedbackTop.textContent = '';
    els.copyFeedbackBottom.textContent = '';
  }

  function showCopyFeedback(msg) {
    els.copyFeedbackTop.textContent = msg;
    els.copyFeedbackBottom.textContent = msg;
    els.copyFeedbackTop.classList.remove('hidden');
    els.copyFeedbackBottom.classList.remove('hidden');
    setTimeout(hideCopyFeedback, 4000);
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function handleCopy() {
    if (!currentResult) return;
    var text = currentResult.plainText;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(function () {
        showCopyFeedback('Copied! Paste your VALUE MAP into WhatsApp, Notes, or LinkedIn.');
      }).catch(function () {
        if (fallbackCopy(text)) {
          showCopyFeedback('Copied! Paste your VALUE MAP into WhatsApp, Notes, or LinkedIn.');
        } else {
          showCopyFeedback('Could not copy automatically — please use Share on WhatsApp.');
        }
      });
    } else if (fallbackCopy(text)) {
      showCopyFeedback('Copied! Paste your VALUE MAP into WhatsApp, Notes, or LinkedIn.');
    } else {
      showCopyFeedback('Could not copy automatically — please use Share on WhatsApp.');
    }
  }

  function resetStartAgainButton() {
    resetArmed = false;
    if (resetConfirmTimer) {
      clearTimeout(resetConfirmTimer);
      resetConfirmTimer = null;
    }
    els.btnStartAgain.textContent = 'Start again';
  }

  function handleStartAgain() {
    if (!resetArmed) {
      resetArmed = true;
      els.btnStartAgain.textContent = 'Tap again to clear & start fresh';
      resetConfirmTimer = setTimeout(resetStartAgainButton, 4500);
      return;
    }
    resetStartAgainButton();
    state.answers = cloneAnswers(DEFAULT_ANSWERS);
    state.step = 1;
    state.hasResult = false;
    currentResult = null;
    clearSavedState();
    showView('landing');
  }

  function initEvents() {
    els.btnBrandHome.addEventListener('click', function () {
      showView('landing');
    });

    els.btnStart.addEventListener('click', function () {
      if (state.hasResult) {
        state.answers = cloneAnswers(DEFAULT_ANSWERS);
        state.hasResult = false;
        state.step = 1;
      }
      showView('quiz');
    });

    els.btnResume.addEventListener('click', function () {
      if (state.hasResult) {
        showView('result');
      } else {
        showView('quiz');
      }
    });

    els.btnBack.addEventListener('click', handleBack);
    els.btnNext.addEventListener('click', handleNext);
    els.btnStartAgain.addEventListener('click', handleStartAgain);
    els.btnEditAnswers.addEventListener('click', function () {
      state.step = 1;
      showView('quiz');
    });

    var copyBtns = document.querySelectorAll('[data-action="copy"]');
    for (var i = 0; i < copyBtns.length; i++) {
      copyBtns[i].addEventListener('click', handleCopy);
    }
  }

  function boot() {
    loadState();
    initEvents();
    showView(state.view);
  }

  boot();
})();
