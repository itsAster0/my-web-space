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
  /** The lab note it points at, if any. The footer links there. */
  lab?: string;
};

export const quotes: Quote[] = [
  {
    id: "feynman",
    year: 1988,
    text: "What I cannot create, I do not understand.",
    who: "Richard Feynman",
    source: "Written on his Caltech blackboard, found after his death in 1988.",
    note: "Rebuilding an idea from scratch tests whether you understand it. Every demo on this site follows that rule.",
    link: "https://en.wikipedia.org/wiki/Richard_Feynman",
  },
  {
    id: "knuth-optimization",
    year: 1974,
    text: "Premature optimization is the root of all evil.",
    who: "Donald Knuth",
    source:
      "“Structured Programming with go to Statements”, Computing Surveys, 1974.",
    note: "The full sentence applies only to small efficiencies about 97% of the time. Measure first, then optimise the hot 3%.",
    link: "https://en.wikipedia.org/wiki/Program_optimization#When_to_optimize",
  },
  {
    id: "dijkstra",
    year: 1972,
    text: "Program testing can be a very effective way to show the presence of bugs, but is hopelessly inadequate for showing their absence.",
    who: "Edsger W. Dijkstra",
    source: "“The Humble Programmer”, his 1972 Turing Award lecture (EWD340).",
    note: "Tests sample only a finite set of inputs. Reasoning about all possible inputs gets easier when the program stays simple.",
    link: "https://www.cs.utexas.edu/~EWD/transcriptions/EWD03xx/EWD340.html",
  },
  {
    id: "hamming",
    year: 1962,
    text: "The purpose of computing is insight, not numbers.",
    who: "Richard Hamming",
    source: "Motto of Numerical Methods for Scientists and Engineers, 1962.",
    note: "Raw output matters only when it explains the system behind it. Hamming also introduced error-correcting Hamming codes and the Hamming distance.",
    link: "https://en.wikipedia.org/wiki/Richard_Hamming",
    lab: "/lab/float",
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
    note: "When two problems share the same structure, one proof solves both. In software, that shared structure is an interface.",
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
    note: "Technology looks like magic only until you inspect how it works.",
    link: "https://en.wikipedia.org/wiki/Clarke%27s_three_laws",
  },
  {
    id: "lorenz",
    year: 1972,
    text: "Does the flap of a butterfly's wings in Brazil set off a tornado in Texas?",
    who: "Edward Lorenz",
    source:
      "Title of his talk at the AAAS meeting in Washington, 29 December 1972.",
    note: "A tiny change in the starting state can decide the whole outcome, so long-range forecasts have a hard limit.",
    link: "https://en.wikipedia.org/wiki/Butterfly_effect",
    lab: "/lab/lorenz",
  },
  {
    id: "von-neumann",
    year: 1951,
    text: "Any one who considers arithmetical methods of producing random digits is, of course, in a state of sin.",
    who: "John von Neumann",
    source: "“Various techniques used in connection with random digits”, 1951.",
    note: "Arithmetic formulas produce only pseudorandom sequences, though von Neumann still used them carefully for Monte Carlo simulations.",
    link: "https://en.wikipedia.org/wiki/John_von_Neumann",
    lab: "/lab/montecarlo",
  },
  {
    id: "mandelbrot",
    year: 1982,
    text: "Clouds are not spheres, mountains are not cones, coastlines are not circles, and bark is not smooth, nor does lightning travel in a straight line.",
    who: "Benoit Mandelbrot",
    source: "The Fractal Geometry of Nature, 1982.",
    note: "Smooth shapes are the exception. Rough, self-similar shapes need their own geometry.",
    link: "https://en.wikipedia.org/wiki/Benoit_Mandelbrot",
    lab: "/lab/mandelbrot",
  },
  {
    id: "shannon",
    year: 1948,
    text: "The fundamental problem of communication is that of reproducing at one point either exactly or approximately a message selected at another point.",
    who: "Claude Shannon",
    source: "“A Mathematical Theory of Communication”, 1948.",
    note: "Information theory sets meaning aside and measures only how many bits a message requires.",
    link: "https://doi.org/10.1002/j.1538-7305.1948.tb01338.x",
    lab: "/lab/huffman",
  },
  {
    id: "zawinski",
    year: 1997,
    text: "Some people, when confronted with a problem, think “I know, I'll use regular expressions.” Now they have two problems.",
    who: "Jamie Zawinski",
    source: "Usenet, alt.religion.emacs, 12 August 1997.",
    note: "Regular expressions fit regular languages well and break down on nested structures such as balanced brackets.",
    link: "http://regex.info/blog/2006-09-15/247",
    lab: "/lab/regex",
  },
  {
    id: "gauss",
    year: 1856,
    text: "Mathematics is the queen of the sciences and number theory is the queen of mathematics.",
    who: "Carl Friedrich Gauss",
    source:
      "As reported by Sartorius von Waltershausen in Gauss zum Gedächtniss, 1856.",
    note: "Number theory was once the purest part of mathematics. Today it also secures every HTTPS connection.",
    link: "https://en.wikipedia.org/wiki/Carl_Friedrich_Gauss",
    lab: "/lab/primes",
  },
  {
    id: "box",
    year: 1987,
    text: "All models are wrong, but some are useful.",
    who: "George E. P. Box",
    source:
      "Box and Draper, Empirical Model-Building and Response Surfaces, 1987.",
    note: "The Ising model leaves out most details of real magnets and still predicts their phase transition accurately.",
    link: "https://en.wikipedia.org/wiki/All_models_are_wrong",
    lab: "/lab/ising",
  },
  {
    id: "goldberg",
    year: 1991,
    text: "Squeezing infinitely many real numbers into a finite number of bits requires an approximate representation.",
    who: "David Goldberg",
    source:
      "“What Every Computer Scientist Should Know About Floating-Point Arithmetic”, 1991.",
    note: "Every 64-bit double approximates a real number, so numerical work comes down to tracking the rounding error.",
    link: "https://doi.org/10.1145/103162.103163",
    lab: "/lab/float",
  },
  {
    id: "hilbert",
    year: 1930,
    text: "We must know. We will know.",
    who: "David Hilbert",
    source: "Radio address in Königsberg, 8 September 1930.",
    note: "One day earlier in the same city, Gödel announced his incompleteness theorem. Six years later, Turing proved that some questions about programs are undecidable.",
    link: "https://en.wikipedia.org/wiki/Ignorabimus",
    lab: "/lab/life",
  },
  {
    id: "kernighan",
    year: 1978,
    text: "Everyone knows that debugging is twice as hard as writing a program in the first place. So if you're as clever as you can be when you write it, how will you ever debug it?",
    who: "Brian Kernighan",
    source: "The Elements of Programming Style, 2nd edition, 1978.",
    note: "Write the plain version. Whoever debugs it later will have half the context.",
    link: "https://en.wikipedia.org/wiki/The_Elements_of_Programming_Style",
  },
];
