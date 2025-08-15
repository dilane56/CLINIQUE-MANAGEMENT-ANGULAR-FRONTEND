import { Directive, ElementRef, Input, OnInit } from '@angular/core';

@Directive({
  selector: '[appHighlight]'
})
export class HighlightDirective implements OnInit {
  @Input() appHighlight: string = '';
  @Input() highlightColor: string = 'yellow';

  constructor(private el: ElementRef) {}

  ngOnInit() {
    if (this.appHighlight) {
      this.highlightText();
    }
  }

  private highlightText() {
    const text = this.el.nativeElement.textContent;
    const regex = new RegExp(`(${this.appHighlight})`, 'gi');
    const highlightedText = text.replace(regex, `<mark class="bg-${this.highlightColor}-200">$1</mark>`);
    this.el.nativeElement.innerHTML = highlightedText;
  }
}
