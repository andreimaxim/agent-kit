export function setupDrag(board, beginDrag) {
  let targets;
  board.addEventListener('pointerdown', event => {
    const card = event.target.closest('.card');
    if (!card) return;
    if (!targets) {
      targets = Array.from(board.querySelectorAll('.card'), el => {
        el.classList.add('drop-target');
        return {el, bounds: el.getBoundingClientRect()};
      });
    }
    beginDrag(card, targets);
  });
}
