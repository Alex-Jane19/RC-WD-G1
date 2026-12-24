import type { ArticleBlock } from '../post';

export const ANGULAR_SIGNALS_ARTICLE: ArticleBlock[] = [

  // Introduction
  {
    type: 'paragraph',
    text: `Imagine opening a blog article, reading something useful and clicking the small heart beside its publication date. The heart changes color, the number of likes increases, and the interface immediately reflects your action.`,
  },

  {
    type: 'paragraph',
    text: `It feels like a simple interaction. Behind the scenes, however, the application needs to keep its data and visual elements synchronized. As an application grows, managing these relationships becomes increasingly important.`,
  },

  {
    type: 'paragraph',
    text: `Angular signals provide a straightforward way to manage reactive state. In this article, we will explore how they work by building a small feature inspired by the like button in our own Evergreen Studio blog.`,
  },

  // Section 1
  {
    type: 'heading',
    text: 'What are Angular signals?',
  },

  {
    type: 'paragraph',
    text: `A signal is a reactive container that holds a value. That value might be a number, a string, a boolean, or even a complex object representing an article or a user profile.`,
  },

  {
    type: 'paragraph',
    text: `When Angular reads a signal in a template or another reactive computation, it tracks the relationship between the signal and the code that depends on it. When the value changes, Angular knows which consumers may need to update.`,
  },

  {
    type: 'paragraph',
    text: `This makes signals particularly useful for interactive interfaces. Search fields, category filters, counters and notification badges are all common examples of features that depend on changing application state.`,
  },

  // Section 2
  {
    type: 'heading',
    text: 'Start with a signal',
  },

  {
    type: 'paragraph',
    text: `Let us begin with a simple counter that represents the number of likes an article has received. We can create a writable signal inside an Angular component and give it an initial value of zero.`,
  },

  {
    type: 'code',
    language: 'TypeScript',
    code: `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-like-counter',
  templateUrl: './like-counter.html',
})
export class LikeCounter {
  readonly likes = signal(0);

  addLike(): void {
    this.likes.update(count => count + 1);
  }
}`,
  },

  {
    type: 'paragraph',
    text: `The signal function creates a reactive value. TypeScript automatically infers that our signal contains a number because its initial value is zero.`,
  },

  {
    type: 'paragraph',
    text: `Notice that we declared the property as readonly. This prevents us from accidentally replacing the signal itself while still allowing us to update the value stored inside it.`,
  },

  // Section 3
  {
    type: 'heading',
    text: 'Reading signals in a template',
  },

  {
    type: 'paragraph',
    text: `Once we have created a signal, we can display its current value directly in our component template. Reading a signal looks like calling a function, which makes reactive values easy to recognize.`,
  },

  {
    type: 'code',
    language: 'HTML',
    code: `<button type="button" (click)="addLike()">
  Like · {{ likes() }}
</button>`,
  },

  {
    type: 'paragraph',
    text: `Every time the reader clicks the button, Angular calls the addLike method. The signal receives a new value, and the template displays the updated number.`,
  },

  {
    type: 'paragraph',
    text: `We do not need to locate the button manually, access its text content or write additional code to refresh the interface. Angular manages the connection between the template and the signal.`,
  },

  // Section 4
  {
    type: 'heading',
    text: 'Updating values',
  },

  {
    type: 'paragraph',
    text: `Writable signals provide two particularly useful methods for changing their values: set() and update(). Choosing between them depends on how the next value is calculated.`,
  },

  {
    type: 'paragraph',
    text: `The set() method is useful when we already know the exact value we want to assign. For example, resetting a counter to zero or selecting a specific blog category can be handled with set().`,
  },

  {
    type: 'paragraph',
    text: `The update() method receives the current value and returns a new one. This makes it convenient for increasing a counter, toggling a boolean or adding a new item to an existing collection.`,
  },

  {
    type: 'tip',
    text: `Use set() when you know the next value. Use update() when the next value depends on the previous one. For arrays and objects, remember to return a new reference so that changes can be detected reliably.`,
  },

  // Section 5
  {
    type: 'heading',
    text: 'Derived values with computed()',
  },

  {
    type: 'paragraph',
    text: `Real applications often contain information that can be calculated from existing data. Consider the article statistics displayed on our blog page. The total number of visible articles depends on the selected category and the current search query.`,
  },

  {
    type: 'paragraph',
    text: `Angular provides computed() for these situations. A computed signal derives its value from other signals and remembers the result until one of its dependencies changes.`,
  },

  {
    type: 'paragraph',
    text: `In the Evergreen Studio blog, we use this approach to calculate the number of visible articles and their combined likes. When a reader changes a filter or likes an article, the statistics can reflect the updated data without a separate synchronization method.`,
  },

  // Section 6
  {
    type: 'heading',
    text: 'Where to go next',
  },

  {
    type: 'paragraph',
    text: `Our example demonstrates the basic relationship between reactive state and a user interface. A complete like feature also needs to remember whether the current reader has already liked an article and handle communication with a server.`,
  },

  {
    type: 'paragraph',
    text: `Try extending the example by adding a boolean signal that represents the liked state. Allow the reader to remove a like, prevent the counter from becoming negative and change the appearance of the button when it is active.`,
  },

  {
    type: 'paragraph',
    text: `As you continue building Angular applications, look for values that change over time and identify which parts of your interface depend on them. Understanding these relationships is one of the most useful steps toward building predictable, maintainable applications.`,
  },

];