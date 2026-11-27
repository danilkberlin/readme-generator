/** Rotating "quote of the day" — the nightly rebuild picks a new one every day. */
export const DAILY_QUOTES: [string, string][] = [
  ['Talk is cheap. Show me the code.', 'Linus Torvalds'],
  ['Programs must be written for people to read, and only incidentally for machines to execute.', 'Harold Abelson'],
  ['Simplicity is prerequisite for reliability.', 'Edsger W. Dijkstra'],
  ['Make it work, make it right, make it fast.', 'Kent Beck'],
  ['First, solve the problem. Then, write the code.', 'John Johnson'],
  ['Any fool can write code that a computer can understand. Good programmers write code that humans can understand.', 'Martin Fowler'],
  ['The best error message is the one that never shows up.', 'Thomas Fuchs'],
  ['Premature optimization is the root of all evil.', 'Donald Knuth'],
  ['Code is like humor. When you have to explain it, it’s bad.', 'Cory House'],
  ['Deleted code is debugged code.', 'Jeff Sickel'],
  ['It’s not a bug — it’s an undocumented feature.', 'Anonymous'],
  ['The most disastrous thing that you can ever learn is your first programming language.', 'Alan Kay'],
  ['Walking on water and developing software from a specification are easy if both are frozen.', 'Edward V. Berard'],
  ['Measuring programming progress by lines of code is like measuring aircraft building progress by weight.', 'Bill Gates'],
  ['The only way to learn a new programming language is by writing programs in it.', 'Dennis Ritchie'],
  ['Software is a great combination of artistry and engineering.', 'Bill Gates'],
  ['Before software can be reusable it first has to be usable.', 'Ralph Johnson'],
  ['Fix the cause, not the symptom.', 'Steve Maguire'],
  ['Optimism is an occupational hazard of programming: feedback is the treatment.', 'Kent Beck'],
  ['Experience is the name everyone gives to their mistakes.', 'Oscar Wilde'],
  ['Java is to JavaScript what car is to carpet.', 'Chris Heilmann'],
  ['Weeks of coding can save you hours of planning.', 'Anonymous'],
  ['There are two ways to write error-free programs; only the third one works.', 'Alan J. Perlis'],
  ['Good code is its own best documentation.', 'Steve McConnell'],
  ['Ship early, ship often.', 'Open-source proverb'],
  ['Clean code always looks like it was written by someone who cares.', 'Robert C. Martin'],
  ['The function of good software is to make the complex appear to be simple.', 'Grady Booch'],
  ['Every great developer you know got there by solving problems they were unqualified to solve until they actually did it.', 'Patrick McKenzie'],
  ['In theory, theory and practice are the same. In practice, they’re not.', 'Yogi Berra'],
  ['Done is better than perfect.', 'Sheryl Sandberg'],
  ['Learning never exhausts the mind.', 'Leonardo da Vinci'],
];

export function dayOfYear(now: Date): number {
  const start = Date.UTC(now.getUTCFullYear(), 0, 0);
  return Math.floor((now.getTime() - start) / 864e5);
}

export function quoteOfTheDay(now: Date): { text: string; author: string } {
  const [text, author] = DAILY_QUOTES[dayOfYear(now) % DAILY_QUOTES.length];
  return { text, author };
}
