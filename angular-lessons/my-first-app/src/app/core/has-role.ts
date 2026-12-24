import { Directive, effect, inject, input, TemplateRef, ViewContainerRef } from '@angular/core';
import { Auth } from './auth';
import type { User } from './domain';

@Directive({ selector: '[appHasRole]' })
export class HasRoleDirective {
  appHasRole = input.required<User['role']>();
  private auth = inject(Auth);
  private view = inject(ViewContainerRef);
  private template = inject(TemplateRef<unknown>);
  constructor() {
    effect(() => {
      const show = this.auth.user()?.role === this.appHasRole();
      if (show && !this.view.length) this.view.createEmbeddedView(this.template);
      if (!show) this.view.clear();
    });
  }
}
