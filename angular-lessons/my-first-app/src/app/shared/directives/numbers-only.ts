import { Directive, ElementRef, Renderer2, inject, HostListener } from '@angular/core';

@Directive({
  selector: '[appNumbersOnly]',
})

export class NumbersOnly {
  private el = inject(ElementRef<HTMLInputElement>);
  private renderer = inject(Renderer2);

  @HostListener('input') onInput(): void {
  const value = this.el.nativeElement.value;
  const filteredValue = value.replace(/[^0-9]/g, '');

  if (value !== filteredValue) {
    this.renderer.setProperty(this.el.nativeElement, 'value', filteredValue);
  }
  }
}
