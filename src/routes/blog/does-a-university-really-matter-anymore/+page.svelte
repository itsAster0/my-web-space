<script lang="ts">
  import { meta } from "./meta.ts";
  import * as stylex from "@stylexjs/stylex";
  import { color, font } from "$lib/tokens.stylex";

  const s = stylex.create({
    date: {
      fontFamily: font["--font-mono"],
      fontSize: "0.8125rem",
      color: color["--color-subtle"],
    },
  });
</script>

<article class="prose">
  <h1 id="toc:title">{meta.title}</h1>
  <p {...stylex.attrs(s.date)}>
    <time datetime={meta.date}>{meta.date}</time>
  </p>

  <p>
    I've been struggling to understand this for a while: what is the actual
    point of a university?
  </p>

  <p>
    <em>
      A bit of context before we start: these are mostly my thoughts and things
      I've seen in my country. It might be similar in other countries too, idk.
      Also, in an ideal world, I think we should always choose something we're
      actually interested in.
    </em>
  </p>

  <p>
    After finishing high school, I believe you get the basic knowledge to pursue
    anything you want. That's the reason we have multiple types of degrees after
    all, I guess. We go to these universities to learn a field, but that doesn't
    make much sense anymore for most universities, does it?
  </p>

  <h2 id="toc:why-go-anymore">Why go anymore?</h2>

  <p>
    Arguably, knowledge is no longer the silver bullet it used to be because of
    LLMs. You still need it, of course, but the bar got lower. (Maybe expressing
    thoughts clearly is the new silver bullet. A topic for another write-up
    soon.)
  </p>

  <p>
    With the internet, much higher-quality knowledge is already available
    elsewhere. Now with LLMs, learning is even more personalized than ever.
  </p>

  <p>
    I think the only exception is top universities with top people in that
    branch who have valuable insights. Most people don't have access to people
    like that.
  </p>

  <p>
    Pre-LLMs, even if faculty weren't at the top of their field, they could at
    least teach something from the experience they had. Well, if they had any
    experience, of course. In underdeveloped countries, that isn't even the
    case. I can confidently say that almost none of the faculty who teach
    programming at my university have ever had any professional programming
    experience in their lives. They just learn some basics from YouTube or the
    internet and teach those.
  </p>

  <h2 id="toc:the-telephone-game">The telephone game</h2>

  <p>
    Do you see the problem here? Most YouTube videos already try to simplify
    topics, and then these people interpret them and simplify them even more.
    Most of the time, it gets abstracted to a point where it loses most of its
    meaning and turns into surface-level slop. That works great to explain
    something to someone who isn't in this field, but for people who are
    supposed to work in this field?
  </p>

  <p>
    I feel lucky to have started programming very early. It makes it easy to
    spot this, but most people who haven't coded in their lives can't. Learning
    directly from the internet can solve this to some extent.
  </p>

  <h2 id="toc:who-is-this-even-working-for">Who is this even working for?</h2>

  <p>
    I don't know the exact figures, but most universities were already
    struggling with this issue before. Now with LLMs, even more universities
    have lost their meaning. Maybe some fields still need expensive labs, though
    again, how many universities can even afford those?
  </p>

  <p>
    I find it baffling that so many resources go to these institutions to fund
    this chaos. In some countries, the system in place right now doesn't make
    much sense anymore, and they aren't moving fast enough.
  </p>

  <p>
    Maybe these institutions provide employment to some at the expense of
    students' lives. The people inside get paid, so they don't care. But what
    about the people who are paying?
  </p>
</article>
