import {History} from './history.mjs';

export class Deck {
  history = new History();
  constructor(slides) { this.slides = slides; }
  caption(index, text) {
    this.history.record(this.slides);
    this.slides[index].caption = text;
  }
  move(from, to) {
    this.history.record(this.slides);
    const [slide] = this.slides.splice(from, 1);
    this.slides.splice(to, 0, slide);
  }
  undo() { this.slides = this.history.undo() ?? this.slides; }
}
