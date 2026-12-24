import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NumbersOnly } from './numbers-only';
@Component({ imports: [NumbersOnly], template: '<input appNumbersOnly>' })
class Example {}
it('filters non-digits from the input', () => {
  const fixture = TestBed.createComponent(Example);
  fixture.detectChanges();
  const input = fixture.nativeElement.querySelector('input');
  input.value = '2dd6a';
  input.dispatchEvent(new Event('input'));
  expect(input.value).toBe('26');
});
