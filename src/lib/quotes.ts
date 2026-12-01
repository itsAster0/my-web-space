export type Quote = {
  id: string;
  text: string;
  who: string;
  year: number;
  /** Where the line comes from. */
  source: string;
  /** What it means, in a sentence or two. */
  note: string;
  link: string;
};

export const quotes: Quote[] = [
  {
    id: "feynman",
    year: 1988,
    text: "What I cannot create, I do not understand.",
    who: "Richard Feynman",
    source: "Written on his Caltech blackboard, found after his death in 1988.",
    note: "Understanding means being able to rebuild the thing yourself. It is the reason this site builds things from scratch.",
    link: "https://en.wikipedia.org/wiki/Richard_Feynman",
  },
  {
    id: "knuth-optimization",
    year: 1974,
    text: "Premature optimization is the root of all evil.",
    who: "Donald Knuth",
    source:
      "“Structured Programming with go to Statements”, Computing Surveys, 1974.",
    note: "The full sentence limits it to small efficiencies about 97% of the time. Measure first, then speed up the critical 3%.",
    link: "https://en.wikipedia.org/wiki/Program_optimization#When_to_optimize",
  },
  {
    id: "dijkstra",
    year: 1972,
    text: "Program testing can be a very effective way to show the presence of bugs, but is hopelessly inadequate for showing their absence.",
    who: "Edsger W. Dijkstra",
    source: "“The Humble Programmer”, his 1972 Turing Award lecture (EWD340).",
    note: "Tests can only sample the inputs. To trust a program you have to reason about all of them, which is easier when the program is simple.",
    link: "https://www.cs.utexas.edu/~EWD/transcriptions/EWD03xx/EWD340.html",
  },
  {
    id: "hamming",
    year: 1962,
    text: "The purpose of computing is insight, not numbers.",
    who: "Richard Hamming",
    source: "Motto of Numerical Methods for Scientists and Engineers, 1962.",
    note: "A result is only useful if it tells you something. Hamming also gave us Hamming codes and the Hamming distance.",
    link: "https://en.wikipedia.org/wiki/Richard_Hamming",
  },
  {
    id: "torvalds",
    year: 2000,
    text: "Talk is cheap. Show me the code.",
    who: "Linus Torvalds",
    source: "Linux kernel mailing list, 25 August 2000.",
    note: "A design argument ends when someone posts a working patch.",
    link: "https://lkml.org/lkml/2000/8/25/132",
  },
  {
    id: "poincare",
    year: 1908,
    text: "Mathematics is the art of giving the same name to different things.",
    who: "Henri Poincaré",
    source: "Science and Method, 1908.",
    note: "Abstraction: once two problems share a structure, one proof solves both. Programmers call it an interface.",
    link: "https://en.wikipedia.org/wiki/Henri_Poincar%C3%A9",
  },
  {
    id: "knuth-bugs",
    year: 1977,
    text: "Beware of bugs in the above code; I have only proved it correct, not tried it.",
    who: "Donald Knuth",
    source: "Memo to Peter van Emde Boas, 1977.",
    note: "A proof covers the model of the program, not the program you typed. Run it anyway.",
    link: "https://www-cs-faculty.stanford.edu/~knuth/faq.html",
  },
  {
    id: "clarke",
    year: 1973,
    text: "Any sufficiently advanced technology is indistinguishable from magic.",
    who: "Arthur C. Clarke",
    source: "Clarke's third law, Profiles of the Future, 1973 edition.",
    note: "Magic is technology you do not understand yet. The fix is to open it up.",
    link: "https://en.wikipedia.org/wiki/Clarke%27s_three_laws",
  },
];
