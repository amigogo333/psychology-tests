// Keeps unfinished answers in this browser tab only (sessionStorage). Nothing is sent.
(function (root) {
  function read(key) {
    try { return JSON.parse(sessionStorage.getItem(key) || 'null'); } catch { return null; }
  }
  function clear(key) {
    try { sessionStorage.removeItem(key); } catch { /* Storage may be blocked. */ }
  }
  function write(key, value) {
    try { sessionStorage.setItem(key, JSON.stringify(value)); } catch { /* The test still works without saving. */ }
  }
  const answered = answers => answers.filter(v => v !== null).length;
  // values: allowed answers; pages: number of positions the test can be on.
  function load(key, length, values, pages) {
    const saved = read(key);
    if (!saved || !Array.isArray(saved.answers) || saved.answers.length !== length ||
        !saved.answers.every(v => v === null || values.includes(v)) || !answered(saved.answers) ||
        !Number.isInteger(saved.position) || saved.position < 0 || saved.position >= pages) return null;
    return saved;
  }
  function save(key, answers, position) {
    if (answered(answers)) write(key, {answers, position});
    else clear(key);
  }
  // Replaces the start button with "continue / start over" when there is saved progress.
  function offer(start, answers, onContinue, onRestart) {
    const done = answered(answers), complete = done === answers.length;
    const box = document.createElement('div');
    box.className = 'panel';
    box.id = 'resume-box';
    box.innerHTML = '<h2>接著上次的進度</h2><p></p><div class="actions">' +
      '<button type="button" class="primary" id="resume"></button>' +
      '<button type="button" id="start-over">清除並重新開始</button></div>';
    box.querySelector('p').textContent = complete ? '你已完成全部題目，可以再次查看結果。' : `已完成 ${done} / ${answers.length} 題。`;
    const resume = box.querySelector('#resume');
    resume.textContent = complete ? '查看我的結果 →' : '繼續作答 →';
    resume.onclick = () => onContinue(complete);
    box.querySelector('#start-over').onclick = () => {
      if (confirm('清除這次的作答，重新開始？')) onRestart();
    };
    const anchor = start.closest('.actions') || start;
    anchor.hidden = true;
    anchor.before(box);
  }
  root.TestSession = {read, write, clear, load, save, offer};
})(window);
