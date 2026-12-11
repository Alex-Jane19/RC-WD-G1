import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'mask',
  standalone: true,
})

export class MaskPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) {
      return '';
    }

    if (value.length <= 4) {
      return value;
    }

    const hiddenPart = '*'.repeat(value.length - 4);
    const visiblePart = value.slice(-4);

    return hiddenPart + visiblePart;
  }
}