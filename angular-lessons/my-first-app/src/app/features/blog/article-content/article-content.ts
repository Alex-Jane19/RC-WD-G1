import { Component, input } from '@angular/core';
import type { ArticleBlock } from '../post';
import { CodeBlock } from '../../../shared/code-block/code-block';

@Component({
  selector: 'app-article-content',
  imports: [CodeBlock],
  templateUrl: './article-content.html',
  styleUrl: './article-content.css',
})
export class ArticleContent {
  // Article content blocks
  parts(value: string) {
    return value.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g);
  }
  readonly blocks = input.required<ArticleBlock[]>();
}
