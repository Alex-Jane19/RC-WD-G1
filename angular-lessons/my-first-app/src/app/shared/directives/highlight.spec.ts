import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Highlight } from './highlight';
@Component({ imports: [Highlight], template: '<div appHighlight="green"></div>' })
class Example {}
it('highlights on hover and restores the original style', () => {
  const fixture = TestBed.createComponent(Example);
  fixture.detectChanges();
  const div = fixture.nativeElement.querySelector('div');
  div.dispatchEvent(new MouseEvent('mouseenter'));
  expect(div.style.backgroundColor).toBe('green');
  div.dispatchEvent(new MouseEvent('mouseleave'));
  expect(div.style.backgroundColor).toBe('');
});
