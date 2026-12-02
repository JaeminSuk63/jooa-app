// 타일을 누르면 data-speak 문구를 읽고, data-href가 있으면 다 읽은 뒤 이동한다.
let current = null; // 재생 중인 발화. 참조를 유지해야 일부 브라우저에서 onend가 정상 호출된다.

function speak(text, onDone) {
  if (!('speechSynthesis' in window)) {
    onDone();
    return;
  }
  speechSynthesis.cancel();

  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ko-KR';
  u.rate = 0.9;
  current = u;

  let done = false;
  const finish = () => {
    // 다른 타일을 눌러 취소된 이전 발화는 무시한다.
    if (done || current !== u) return;
    done = true;
    current = null;
    onDone();
  };
  u.onend = finish;
  u.onerror = finish;
  speechSynthesis.speak(u);

  // onend가 호출되지 않는 기기를 위한 안전장치
  setTimeout(finish, 4000);
}

document.querySelectorAll('.tile').forEach((tile) => {
  tile.addEventListener('click', () => {
    document.querySelectorAll('.tile.speaking').forEach((t) => t.classList.remove('speaking'));
    tile.classList.add('speaking');

    speak(tile.dataset.speak, () => {
      tile.classList.remove('speaking');
      if (tile.dataset.href) location.href = tile.dataset.href;
    });
  });
});
