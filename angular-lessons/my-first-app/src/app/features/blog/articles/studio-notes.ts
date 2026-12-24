import type { ArticleBlock } from '../post';
const h = (text: string): ArticleBlock => ({ type: 'heading', text });
const p = (text: string): ArticleBlock => ({ type: 'paragraph', text });
const tip = (text: string): ArticleBlock => ({ type: 'tip', text });
const quote = (text: string): ArticleBlock => ({ type: 'quote', text });
export const notes: Record<number, ArticleBlock[]> = {
  2: [
    p(
      'Open a book at a random page and hold it at arm’s length. The words blur together, but you can still pick out a chapter title, a paragraph break and perhaps a short quotation. A web page needs that same sense of order, even when its width changes every few seconds.',
    ),
    h('Try the difficult words first'),
    p(
      'Our first typography test for Evergreen used a single word: Studio. It looked lovely in almost every typeface we tried. Then we replaced it with “A practical guide to Angular signals” and watched the last word fall onto a line of its own. That was a more useful test.',
    ),
    p(
      'Collect the longest title, a date, a category, an error message and two paragraphs from the actual project. Put them on one page without images. Can you tell which title belongs to which paragraph? A little space above a heading often does more than making the letters heavier.',
    ),
    h('Choose a voice for each job'),
    p(
      'Source Serif 4 gives our titles a distinctive shape. Its changes in stroke width make a large heading interesting even when every letter is the same dark green. Roboto handles the quieter work of navigation, form labels and running text.',
    ),
    p(
      'Try swapping the two on a copy of the page. Look at the lowercase letters in a long paragraph and the digits in a date. Notice how the same numeric font size can feel quite different when the visible heights of the letters change.',
    ),
    h('Give the lines room to breathe'),
    p(
      'We use a flexible title size and a comfortable line height for body text. The middle value in clamp() responds to the available viewport width. The other two values keep the heading within a useful range.',
    ),
    {
      type: 'code',
      language: 'CSS',
      code: 'h2 {\n  font-size: clamp(1.75rem, 3vw, 2.4rem);\n  line-height: 1.2;\n  text-wrap: balance;\n}',
    },
    tip(
      'Zoom in and tab through your form. If the error message wraps, the next field should move down with it. Avoid a fixed height for text that may grow.',
    ),
    h('Test the pauses'),
    p(
      'Read a section aloud. When you stop to think, look at the spacing on the screen. A paragraph break can mark the end of an example. A wider gap can announce a new idea. Readers learn those patterns quickly, so repeat them throughout the article.',
    ),
    p(
      'Finally, try the page before its custom fonts finish loading. A useful fallback keeps the title readable and the controls easy to find while the preferred typeface arrives.',
    ),
  ],
  3: [
    p(
      'The first thing on our desk most mornings is a sheet of paper folded into thirds. Each panel is just wide enough for a rough phone screen. It is where we sketch the small decisions that can disappear inside a polished desktop layout.',
    ),
    h('A morning with one question'),
    p(
      'On the day we worked on the blog, our question was simple. What should happen when someone finishes reading? We drew a back link, a list of categories and a pair of article covers. Then we passed the page around and asked each person where they would go next.',
    ),
    p(
      'One reader wanted another Angular tutorial. Another wanted to see how a developer’s choices affected the design. That gave us the rule for our recommendations. Start with a story from the same category and leave room for a different subject when the list is short.',
    ),
    quote('A sketch earns its place when it helps someone ask a better question.'),
    h('Moving from paper to a browser'),
    p(
      'By lunch the sketches had become two small cards. On a wide screen the first version stretched almost as far as the main cover. The pictures were lovely, but they made the last paragraph feel like a caption. We brought the cards in until their edges lined up with the text.',
    ),
    p(
      'We keep a second browser window open at phone width. It gives us a running view of how the page changes as we adjust the layout. A title breaking across three lines is easier to handle while the component is still small.',
    ),
    h('The last ten minutes'),
    p(
      'Before closing a task, we leave a short note about the decision. For this page the note includes the recommendation rule, the width of the reading column and a reminder to test an article with no related posts.',
    ),
    p(
      'Tomorrow a teammate can begin with that note, open the page and decide whether the idea still works. The folded paper goes into a drawer beside the desk. Sometimes we need it again.',
    ),
  ],
  4: [
    p(
      'A heart appears next to every article in the blog. Open one of those articles and you will find the same heart beside the publication date. It looks simple until you try to change the interaction in both places at once.',
    ),
    h('Find the shared behaviour'),
    p(
      'Suppose a reader clicks the heart twice while the first request is still travelling to the server. The interface should make it clear that the first click is being processed. The button should also tell a screen reader whether the article is currently liked.',
    ),
    p(
      'A first implementation might put a click handler in the list and another in the article page. Both need the same loading state, accessible label and error behaviour. Moving those responsibilities into one component gives us a single place to test them.',
    ),
    h('Make the contract small'),
    p(
      'Imagine a button that knows only whether it is active and whether a request is pending. It reports a click to its parent. The parent can decide how to handle that event in a blog, a photo gallery or a reading list.',
    ),
    {
      type: 'code',
      language: 'TypeScript',
      code: "import { Component, input, output } from '@angular/core';\n\n@Component({\n  selector: 'app-heart',\n  templateUrl: './heart.html',\n})\nexport class Heart {\n  readonly active = input.required<boolean>();\n  readonly pending = input(false);\n  readonly toggle = output<void>();\n}",
    },
    p(
      'A required input makes sense for the current state because a missing value would make the label misleading. The pending input has a natural default. Until someone starts a request, the button is available.',
    ),
    p(
      'The output carries no value. A click simply tells the parent that the reader wants to change the current state. The parent already knows which article it displayed.',
    ),
    {
      type: 'code',
      language: 'HTML',
      code: `<button type="button"
  [disabled]="pending()"
  [attr.aria-pressed]="active()"
  (click)="toggle.emit()">
  Like
</button>`,
    },
    h('Decide who owns the data'),
    p(
      'On a blog card, the parent could call a service and pass the updated state back to the button. That is a good choice when several parts of the page share a single source of data. A smaller application might put the service call inside a blog-specific component instead.',
    ),
    p(
      'Our own LikeButton receives the article and works with BlogService. This keeps the list template short. The smaller Heart example above illustrates an alternative for a design library where a button should work without a blog service.',
    ),
    tip(
      'Write two examples of a component in use before adding a new input. If only one example needs the setting, see whether the parent can handle it with layout or content.',
    ),
    h('Test the awkward moments'),
    p(
      'Set up a slow response, click twice and watch the count. Then try a failed request. A useful test checks whether the button becomes available again and the original count remains visible. Those details matter more to a reader than the particular method you used to update a signal.',
    ),
    p(
      'Next, put two different articles on screen. Like the second one. If both hearts change, some state has been shared too widely. Look for a single boolean stored in a service where a value keyed by article ID would be more appropriate.',
    ),
    h('Keep the first version modest'),
    p(
      'Choose a small part of your next page that appears twice. Extract the repeated markup, identify the values that change and give each event a clear name. Let a third use case guide the next change. You will have a much better idea of what belongs inside the component after using it in a real layout.',
    ),
  ],
  5: [
    p(
      'There is a narrow strip of warm light near the horizon of our cabin illustration. Most of the image is green, yet that small patch of peach is the first place many people look. We used the same observation when choosing colours for the blog.',
    ),
    h('Begin with a photograph or sketch'),
    p(
      'Choose an image with a mood you would like to keep. Pick the deepest shadow, a middle tone, the lightest part of the sky and one small detail that catches your eye. Put the four samples next to a real paragraph before deciding which ones belong in the interface.',
    ),
    p(
      'We started with the colour of pine needles for headings and a pale paper tone for the background. The middle green worked well for dividers. The peach from the sun was lovely as an illustration accent but much too light for small text on the page.',
    ),
    h('Give each colour a role'),
    p(
      'A name such as paper reminds us where a colour belongs. If we later decide to make the page a little warmer, one variable changes the background across the whole studio. The same approach makes it easier to review an unfamiliar component.',
    ),
    {
      type: 'code',
      language: 'CSS',
      code: '.eg {\n  --paper: #f8f9f5;\n  --ink: #102f1c;\n  --pine: #103f20;\n  --peach: #ffbc84;\n}',
    },
    p(
      'Try applying those colours to an article card. Keep the title dark, let the illustration carry the warm accent and reserve the strongest filled button for the action you most want a visitor to find. Then stand back and see where your attention lands.',
    ),
    h('Look for missing information'),
    p(
      'A selected filter needs to remain easy to identify in different lighting. On the blog we change the fill and text together, and the button also has a pressed state that assistive technology can read. On the navigation bar a short underline marks the current page.',
    ),
    tip(
      'Take a grayscale screenshot. If two controls become indistinguishable, try a border, an icon or a clearer label. Check text contrast separately in your browser tools.',
    ),
    h('Leave room for the next cover'),
    p(
      'The real test arrived with a bright orange illustration for our typography article. For a moment, every accent on the page seemed to compete with the picture. We kept the surrounding controls quiet and let the illustration stand on its own.',
    ),
    p(
      'A useful palette can accommodate a photograph, a geometric cover and a page of plain text. Open all three side by side before you settle on your final set of colours.',
    ),
  ],
  6: [
    p(
      'A small change to a blog card can touch several parts of a project. Someone adjusts the design, someone updates a component, and someone else checks what happens on a phone. We begin by agreeing on one example everyone can try.',
    ),
    h('Write down the journey'),
    p(
      'For the search feature, our example starts with a reader selecting Design and typing “type”. They open the matching article, read it and follow the back link. Should they see all six articles again or return to their original selection?',
    ),
    p(
      'That last step settled an important decision. We wanted the search query to survive a visit to an article. Keeping the filters in a shared Angular service made the behaviour easy to explain and easy to test.',
    ),
    h('Share a change while it is small'),
    p(
      'We tend to separate a behaviour change from a visual polish pass. In the first review, a teammate can concentrate on the data flow. In the second, we compare the spacing, colour and typography with the original sketch.',
    ),
    quote(
      'The most useful review comment tells the author what you tried, what you expected and what you saw.',
    ),
    p(
      'If a title runs out of room, include the title and the screen width in the comment. If a saved filter disappears, write down the exact sequence of clicks. The next person can repeat the same journey without guessing.',
    ),
    h('Check the published result'),
    p(
      'A successful local build answers one question. Opening the published page answers another. The application might live under a longer address, the browser might still have an older page cached, or a local API might be missing from a static site.',
    ),
    p(
      'We finish with a short walk through the public version. Open a direct article link, refresh it, return to the blog and find the same article through search. A few minutes spent following that route often reveal the small details that make a site pleasant to revisit.',
    ),
  ],
};
