import {
  Component,
  computed,
  input,
  signal,
  DestroyRef,
  inject,
} from '@angular/core';

import hljs from 'highlight.js/lib/core';

import typescript from 'highlight.js/lib/languages/typescript';
import javascript from 'highlight.js/lib/languages/javascript';
import xml from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import json from 'highlight.js/lib/languages/json';
import plaintext from 'highlight.js/lib/languages/plaintext';

// Register supported languages
hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('html', xml);
hljs.registerLanguage('css', css);
hljs.registerLanguage('json', json);
hljs.registerLanguage('plaintext', plaintext);
@Component({
  selector: 'app-code-block',
  imports: [],
  templateUrl: './code-block.html',
  styleUrl: './code-block.css',
})
export class CodeBlock {

  private readonly destroyRef = inject(DestroyRef);

  // Input properties
  readonly code = input.required<string>();
  readonly language = input.required<string>();

  // Copy button state
  readonly copyState = signal<'idle' | 'copied' | 'error'>('idle');

  private resetTimer?: ReturnType<typeof setTimeout>;

  // Highlight code syntax
  readonly highlightedCode = computed(() => {
    const language = this.language().toLowerCase();

    return hljs.highlight(this.code(), {
      language: hljs.getLanguage(language)
        ? language
        : 'plaintext',
      ignoreIllegals: true,
    }).value;
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      clearTimeout(this.resetTimer);
    });
  }

  // Copy original code to clipboard
  async copyCode(): Promise<void> {
    clearTimeout(this.resetTimer);

    try {
      await navigator.clipboard.writeText(this.code());

      this.copyState.set('copied');

    } catch {
      this.copyState.set('error');
    }

    if (!this.destroyRef.destroyed) {
      this.resetTimer = setTimeout(() => {
        this.copyState.set('idle');
      }, 2000);
    }
  }

}