import { Directive, ElementRef, Renderer2, inject, input, HostListener } from '@angular/core';

@Directive({
  selector: '[appHighlight]',
})
export class Highlight {
  private el = inject(ElementRef);
  private renderer = inject(Renderer2);

  appHighlight = input('yellow');

  @HostListener('mouseenter') onMouseEnter(): void {
    this.highlight(this.appHighlight() || 'yellow');
  }

  @HostListener('mouseleave') onMouseLeave(): void {
    this.highlight('');
  }

    private highlight(color: string): void {
    this.renderer.setStyle(this.el.nativeElement, 'backgroundColor', color);
  }; 
}
