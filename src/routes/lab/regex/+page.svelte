<script lang="ts">
  import LabPage from "$lib/components/LabPage.svelte";
  import RegexDemo from "$lib/lab/RegexDemo.svelte";

  const refs = [
    {
      label:
        "K. Thompson, “Regular expression search algorithm”, Communications of the ACM, 1968",
      href: "https://doi.org/10.1145/363347.363387",
    },
    {
      label:
        "M. O. Rabin, D. Scott, “Finite automata and their decision problems”, IBM Journal of Research and Development, 1959",
      href: "https://doi.org/10.1147/rd.32.0114",
    },
    {
      label:
        "R. Cox, “Regular Expression Matching Can Be Simple And Fast”, 2007",
      href: "https://swtch.com/~rsc/regexp/regexp1.html",
    },
  ];
</script>

<LabPage
  title="Regex to automata"
  lede="A regular expression compiles into a finite state machine. Once built, the machine checks any input string in a single linear pass."
  {refs}
>
  {#snippet demo()}<RegexDemo />{/snippet}

  <h2>1. Regular languages</h2>
  <p>
    Classical regular expressions combine literal characters with concatenation,
    <code>|</code> for alternation, <code>*</code> for zero or more,
    <code>+</code> for one or more, <code>?</code> for optional, and parentheses for
    grouping. Those operations define the regular languages. Extensions such as backreferences
    go beyond regular languages, which is why backtracking matchers can take exponential
    time on adversarial inputs.
  </p>

  <h2>2. Thompson's construction</h2>
  <p>
    Ken Thompson's 1968 algorithm builds a nondeterministic finite automaton, or
    NFA, piece by piece. Each character turns into two states linked by a
    transition labelled with that character. The operators <code>|</code>,
    <code>*</code>, <code>+</code>, and <code>?</code> join fragments with
    ε-transitions that jump between states without consuming input. A pattern of
    length <i>m</i> produces an NFA with O(<i>m</i>) states.
  </p>

  <h2>3. Simulating an NFA</h2>
  <p>
    An NFA can occupy several states at once. Begin with every state reachable
    from the start state through ε-transitions. For each input character, follow
    every outgoing transition labelled with that character, then take the
    ε-closure again. The input matches if the accepting state is active after
    the last character. On a string of length <i>n</i>, this simulation runs in
    O(<i>mn</i>) time with no backtracking.
  </p>

  <h2>4. Subset construction</h2>
  <p>
    In 1959, Michael Rabin and Dana Scott proved that every NFA has an
    equivalent deterministic finite automaton, or DFA, which occupies one state
    at a time. Each DFA state represents one reachable set of active NFA states.
    Once built, a DFA processes each character in a single table lookup.
  </p>
  <div class="eq">
    <math display="block">
      <mo>|</mo><msub><mi>Q</mi><mtext>DFA</mtext></msub><mo>|</mo><mo>≤</mo>
      <msup
        ><mn>2</mn><mrow
          ><mo>|</mo><msub><mi>Q</mi><mtext>NFA</mtext></msub><mo>|</mo></mrow
        ></msup
      >
    </math>
  </div>

  <h2>5. Exponential blow-up</h2>
  <p>
    Consider <code>(a|b)*a(a|b)(a|b)</code>, which matches strings whose
    third-from-last character is <code>a</code>. A DFA must remember the last
    three characters it read, which gives 2³ = 8 distinct histories. Subset
    construction builds 9 states, and minimisation merges them to 8, the
    smallest possible count. With <i>k</i> characters after the <code>a</code>,
    the smallest DFA needs 2<sup><i>k</i>+1</sup> states, while the NFA grows
    linearly with <i>k</i>.
  </p>

  <h2>6. Minimisation</h2>
  <p>
    Two DFA states are equivalent if no suffix separates them into an accept and
    a reject. Moore's partition refinement starts with two classes, accepting
    and non-accepting states, and splits any class whose members transition to
    different classes on some symbol. When no class splits further, each
    remaining class merges into one state of the unique minimal DFA. For
    <code>(a|b)*abb</code>, subset construction gives 5 states and the minimum
    is 4.
  </p>
</LabPage>
