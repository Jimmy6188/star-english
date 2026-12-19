/* ============================================================
 * 星际求知号 - 英语每日小短文（拔高加餐，全英文问答）
 * 一天推荐一篇：2 道判断（T/F）+ 2 道选词填空
 * 短文可 TTS 朗读；答完题在结算页给"全文中文翻译 + 重点词汇词组解析"，
 * 先考理解、再讲明白；每题 +4 🪙 全对再 +4；首刷全额、重刷递减
 * ============================================================ */

const EnRead = {
  passage: null, idx: 0, correct: 0, lastId: '',

  /* 顺序推进：优先没读过的；全读完后随机重温。
   * 2026-12-19 修：原来"读完后按 reads.length 取下标"——已读 id 不重复记录，读完全部后
   * 下标恒为 0，每天推荐的都是第 1 篇；改成随机抽一篇（不连着重复上一次那篇） */
  nextPassage() {
    const reads = (Store.state.enRead && Store.state.enRead.reads) || [];
    const fresh = ENGLISH_READINGS.find(r => !reads.includes(r.id));
    if (fresh) return fresh;
    const pool = ENGLISH_READINGS.filter(r => r.id !== this.lastId);
    return pool[Math.floor(Math.random() * pool.length)] || ENGLISH_READINGS[0];
  },
  isReplay() {
    const reads = (Store.state.enRead && Store.state.enRead.reads) || [];
    return reads.length >= ENGLISH_READINGS.length;
  },

  start() {
    Sound.stopSpeak();
    this.passage = this.nextPassage();
    this.lastId = this.passage.id;
    this.idx = 0;
    this.correct = 0;
setQuestSub('var(--accent)');
    showScreen('quest');
    this.renderPassage();
  },

  exitBtn() {
    return h('div', { class: 'quest-top' },
      h('button', { class: 'quest-exit', onclick: () => { Sound.stopSpeak(); showScreen('home'); renderHome(); } }, icon('x')),
      h('div', { class: 'quest-prog' }, `📚 英语小短文 ${(Store.state.enRead.reads || []).length}/${ENGLISH_READINGS.length}${this.isReplay() ? ' · 🔁 重温模式' : ''}`)
    );
  },

  renderPassage() {
    const p = this.passage;
    const root = $('#quest-root');
    root.innerHTML = '';
    root.appendChild(this.exitBtn());
    /* 朗读按钮：播放中再点一次就停（自动朗读也同步成"停止"态）。
     * 注意用普通 btn 而不是圆形 speak-btn——那是给单个图标用的，放文字会溢出错位 */
    const hearBtn = h('button', { class: 'btn big', style: 'margin:10px 0 2px', onclick: () => {
      Sound.tap();
      if (hearBtn.dataset.speaking === '1') {
        clearTimeout(this.autoTimer); /* 停止时连还没响的自动朗读一并取消 */
        Sound.stopSpeak();
        hearBtn.dataset.speaking = '0';
        hearBtn.textContent = '🔊 听一遍';
        return;
      }
      hearBtn.dataset.speaking = '1';
      hearBtn.textContent = '⏹️ 停止';
      Sound.speakSentence(p.text, 0.78, () => {
        hearBtn.dataset.speaking = '0';
        hearBtn.textContent = '🔊 听一遍';
      });
    } }, '🔊 听一遍');
    root.appendChild(h('div', { class: 'card drill-card' },
      h('div', { class: 'drill-tag' }, `${p.emoji} ${p.title}`, h('span', { class: 'level-badge' }, p.level)),
      h('div', { class: 'en-pass' }, p.text),
      h('div', { class: 'tiny en-gloss', style: 'text-align:left' }, `📖 生词卡：${p.gloss}`),
      hearBtn,
      h('div', { class: 'tiny' }, '2 道判断 + 2 道选词填空 · 全英文作答'),
      h('button', { class: 'btn btn-main big', style: 'margin-top:10px', onclick: () => { Sound.tap(); this.next(); } }, '开始答题 →')
    ));
    hearBtn.dataset.speaking = '1';
    hearBtn.textContent = '⏹️ 停止';
    clearTimeout(this.autoTimer);
    this.autoTimer = setTimeout(() => Sound.speakSentence(p.text, 0.78, () => {
      hearBtn.dataset.speaking = '0';
      hearBtn.textContent = '🔊 听一遍';
    }), 400);
  },

  next() {
    clearTimeout(this.autoTimer); /* 进答题页先掐掉还没响的自动朗读 */
    Sound.stopSpeak(); /* 别让短文朗读延续到答题页 */
    if (this.idx >= this.passage.qs.length) { this.finish(); return; }
    const q = this.passage.qs[this.idx];
    const root = $('#quest-root');
    root.innerHTML = '';
    root.appendChild(h('div', { class: 'quest-top' },
      h('button', { class: 'quest-exit', onclick: () => { Sound.stopSpeak(); showScreen('home'); renderHome(); } }, icon('x')),
      h('div', { class: 'quest-prog' }, `Q${this.idx + 1} / ${this.passage.qs.length}`)
    ));
    const card = h('div', { class: 'card drill-card' },
      h('div', { class: 'drill-tag' }, q.kind === 'judge' ? '⚖️ True or False? 判断对错' : '✏️ Fill in the blank 选词填空')
    );
    let wasOk = null;
    const tipEl = h('div', { class: 'tiny cn-tip', style: 'margin-top:10px;min-height:20px' });
    const nextBtn = h('button', {
      class: 'btn btn-main big cn-next', style: 'display:none',
      onclick: () => { Sound.tap(); this.idx++; this.next(); }
    }, this.idx + 1 >= this.passage.qs.length ? '完成 →' : 'Next →');

    if (q.kind === 'judge') {
      card.appendChild(h('div', { class: 'drill-text en-pass' }, q.q));
      const btns = h('div', { class: 'judge-btns' });
      [['✅ True', true], ['❌ False', false]].forEach(([label, val]) => {
        btns.appendChild(h('button', {
          class: 'judge-btn', 'data-ok': val === q.ans ? '1' : '0',
          onclick: e => {
            if (wasOk !== null) return;
            wasOk = val === q.ans;
            if (wasOk) {
              this.correct++;
              Sound.correct();
              e.currentTarget.classList.add('right');
              const c = centerOf(e.currentTarget);
              burst(c.x, c.y, { count: 8, colors: ['#58e08a'], power: 45 });
            } else {
              Sound.wrong();
              e.currentTarget.classList.add('wrong');
              const right = Array.from(btns.children).find(x => x.dataset.ok === '1');
              if (right) right.classList.add('right');
            }
            Array.from(btns.children).forEach(b => { b.disabled = true; });
            tipEl.innerHTML = wasOk ? '✅ Right! 回答正确！' : `❌ The answer is "${q.ans ? 'True' : 'False'}".`;
            nextBtn.style.display = '';
          }
        }, label));
      });
      card.appendChild(btns);
    } else {
      const parts = q.q.split('____');
      const span = h('span', { class: 'cloze-sentence' });
      span.appendChild(document.createTextNode(parts[0] || ''));
      span.appendChild(h('span', { class: 'cloze-hole', 'data-hole': '1' }, '＿＿'));
      (parts[1] || '').split('\n').forEach((seg, i) => {
        if (i > 0) span.appendChild(h('br'));
        span.appendChild(document.createTextNode(seg));
      });
      card.appendChild(span);
      const optsEl = h('div', { class: 'cn-opts' });
      shuffle(q.opts.map((t, i) => ({ t, ok: i === q.ans }))).forEach(m => {
        optsEl.appendChild(h('button', {
          class: 'cn-opt en-opt', 'data-ok': m.ok ? '1' : '0',
          onclick: e => {
            if (wasOk !== null) return;
            wasOk = m.ok;
            const hole = card.querySelector('[data-hole]');
            if (hole) { hole.textContent = m.t; hole.classList.add(m.ok ? 'filled' : 'wrong'); }
            if (m.ok) {
              this.correct++;
              Sound.correct();
              e.currentTarget.classList.add('right');
              const c = centerOf(e.currentTarget);
              burst(c.x, c.y, { count: 8, colors: ['#58e08a'], power: 45 });
              setTimeout(() => Sound.speakSentence(q.q.replace('____', m.t), 0.82), 250);
            } else {
              Sound.wrong();
              e.currentTarget.classList.add('wrong');
              const right = Array.from(optsEl.children).find(x => x.dataset.ok === '1');
              if (right) right.classList.add('right');
            }
            Array.from(optsEl.children).forEach(b => { b.disabled = true; });
            tipEl.innerHTML = m.ok ? '✅ Right! 回答正确！' : `❌ The answer is "${q.opts[q.ans]}".`;
            nextBtn.style.display = '';
          }
        }, m.t));
      });
      card.appendChild(optsEl);
    }
    card.appendChild(tipEl);
    card.appendChild(nextBtn);
    root.appendChild(card);
  },

  finish() {
    updateTop(); // 结算页立刻同步顶栏金币
    const p = this.passage;
    const total = p.qs.length;
    const allOk = this.correct === total;
    const gain = Store.earnScaled('enread', this.correct * 4 + (allOk ? 4 : 0));
    Store.markEnRead(p.id);
    Sound.gold();
    /* 解析区：全文中文翻译 + 重点词汇词组（点了读发音） */
    const analysis = h('div', { class: 'read-analysis' },
      h('div', { class: 'analysis-tag' }, '📖 全文中文翻译'),
      h('div', { class: 'analysis-zh' }, p.zh || '（这篇还没有翻译）'),
      h('div', { class: 'analysis-tag', style: 'margin-top:12px' }, '🔑 重点词汇与词组'),
      (p.notes || []).map(n => h('div', { class: 'note-row' },
        h('button', { class: 'speak-btn', onclick: () => Sound.speakWord(n.w) }, '🔊'),
        h('span', { class: 'note-w' }, n.w),
        h('span', { class: 'note-zh' }, n.zh)
      ))
    );
    const wrap = h('div', { class: 'analysis-wrap', style: 'display:none' }, analysis);
    const toggle = h('button', {
      class: 'btn big', style: 'margin-top:2px',
      onclick: () => {
        Sound.tap();
        const show = wrap.style.display === 'none';
        wrap.style.display = show ? '' : 'none';
        toggle.textContent = show ? '🔼 收起翻译与解析' : '🔽 查看全文翻译与解析';
        if (show) Sound.speakSentence(p.text, 0.78);
      }
    }, '🔽 查看全文翻译与解析');
    const root = $('#quest-root');
    root.innerHTML = '';
    root.appendChild(h('div', { class: 'card finish-card' },
      h('div', { class: 'finish-stamp' }, allOk ? '💯' : '📚'),
      h('div', { class: 'finish-title' }, `Reading ${this.correct} / ${total}`),
      h('div', { class: 'finish-sub' }, `获得 +${gain} 🪙${(Store.state.today.mint.enread || 0) > 1 ? ' · 今日重刷，奖励递减' : ''} · 已读完 ${(Store.state.enRead.reads || []).length}/${ENGLISH_READINGS.length} 篇${this.isReplay() ? ' · 已全部读完，随机重温' : ''}`),
      h('div', { class: 'finish-pet' }, `“${rnd(PET_LINES.praise)}” —— ${Store.state.pet.name}`),
      h('div', { class: 'row-gap' },
        h('button', { class: 'btn', style: 'flex:1', onclick: () => { Sound.tap(); this.start(); } }, '📖 再读一篇'),
        h('button', { class: 'btn btn-main', style: 'flex:1', onclick: () => { showScreen('home'); renderHome(); } }, '返回空间站')
      ),
      toggle,
      wrap
    ));
    const c = centerOf($('.finish-stamp'));
    burst(c.x, c.y, { count: 22, emojis: ['📚', '⭐', '✨'], power: 120 });
  }
};
