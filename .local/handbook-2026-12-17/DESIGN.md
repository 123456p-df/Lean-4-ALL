---
name: Lean for All
description: An editable Lean proof and its mathematical diagram share one reading position.
colors:
  purple: "#5944d8"
  purple-deep: "#4834bd"
  selected: "#ebe9ff"
  lavender: "#f5f3ff"
  stroke: "#8977ed"
  wire: "#928bc6"
  run: "#5846d9"
  play: "#5a46df"
  action-hover: "#4633c4"
  green: "#12755d"
  mint: "#e6f8ef"
  green-line: "#a3ddc6"
  warn: "#965211"
  warn-bg: "#fff6df"
  danger: "#bd3350"
  danger-bg: "#fff0f3"
  ink: "#1b2135"
  body: "#414b61"
  muted: "#646f87"
  page: "#f9fafc"
  rail: "#f5f6fb"
  paper: "#fff"
  subtle: "#f6f7fa"
  hover: "#edf0f7"
  line: "#dfe3ed"
  rule: "#e8eaf1"
  plane: "#fcfcff"
  dots: "#dcdfea"
  syntax-keyword: "#8c37b2"
  syntax-type: "#166c88"
  syntax-tactic: "#3e50c4"
  syntax-number: "#9e4c25"
typography:
  lesson:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "38px"
    fontWeight: 570
    lineHeight: 1.15
    letterSpacing: "-1.22px"
  reader-title:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "25px"
    fontWeight: 620
    lineHeight: 1.2
    letterSpacing: "-0.45px"
  panel-title:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 620
    lineHeight: 1.2
    letterSpacing: "-0.45px"
  reading:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.78
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  editor:
    fontFamily: "IBM Plex Mono, SFMono-Regular, Menlo, monospace"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.94
  tab:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "13.5px"
    fontWeight: 555
    lineHeight: 1.35
    letterSpacing: "-0.16px"
  action:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 580
    lineHeight: 1.35
  status:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "12px"
    lineHeight: 1.3
rounded:
  segment: "5px"
  tactic: "6px"
  control: "7px"
  field: "8px"
  excerpt: "9px"
  goal: "11px"
  surface: "13px"
  dialog: "15px"
  terminal: "20px"
  circle: "50%"
spacing:
  control-gap: "7px"
  row-gap: "12px"
  grid: "18px"
  gap: "22px"
  pad: "34px"
components:
  run:
    backgroundColor: "{colors.run}"
    textColor: "#fff"
    typography: "{typography.action}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
    height: "33px"
  run-hover:
    backgroundColor: "{colors.action-hover}"
  secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.body}"
    rounded: "{rounded.field}"
    padding: "8px 13px"
  icon:
    textColor: "{colors.muted}"
    rounded: "{rounded.control}"
    size: "33px"
  icon-hover:
    backgroundColor: "{colors.hover}"
    textColor: "{colors.ink}"
  play:
    backgroundColor: "{colors.play}"
    textColor: "#fff"
    rounded: "{rounded.circle}"
    size: "35px"
  play-hover:
    backgroundColor: "{colors.action-hover}"
  lesson-current:
    backgroundColor: "{colors.selected}"
    textColor: "{colors.purple-deep}"
    rounded: "{rounded.control}"
    padding: "10px 9px 10px 16px"
  search:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.body}"
    rounded: "{rounded.field}"
    padding: "9px 10px"
  segment-current:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.segment}"
    padding: "4px 11px"
  goal:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.goal}"
    height: "52px"
    padding: "7px 18px"
  goal-current:
    backgroundColor: "{colors.selected}"
    textColor: "{colors.purple-deep}"
  solved:
    backgroundColor: "{colors.mint}"
    textColor: "{colors.green}"
    rounded: "{rounded.terminal}"
    padding: "7px 14px"
  excerpt:
    backgroundColor: "{colors.subtle}"
    textColor: "{colors.ink}"
    rounded: "{rounded.excerpt}"
    padding: "16px 19px"
---

# Design System: Lean for All

## Overview

**Creative North Star: "Two-ink geometry plates"**

A student can follow a single line of Lean into a branching diagram. The highlighted tactic, the selected goal and the hypotheses below the editor describe the same step. The lesson stays in place as the selection moves.

The page borrows its hierarchy from a mathematics textbook. A serif heading introduces the question. Compact controls leave room for working code, typeset formulas and a dotted drawing surface.

**Key Characteristics:**

- Blue-violet marks the current step across both panels.
- Teal checks distinguish solved branches from the remaining work.
- A thin guide joins the active line to its goal when both are visible.

## Colors

Cool paper and graphite text give the proof two distinct annotation colors.

### Primary

- **Blue-violet** marks the lesson number, active tabs, links and selections. Use lavender for the whole source line and the stronger selection tint for the exact tactic and goal.
- **Violet strokes** connect source and goal. Softer wires carry arrows between goals. Run and Play keep their saturated fills and white icons in both themes.

### Secondary

- **Teal on mint** marks a solved branch. In animations the same pair identifies a new hypothesis or replacement term.
- **Amber** marks admitted goals and warnings. **Rose** marks failures with a matching diagnostic and wavy source underline.

### Neutral

- **Graphite** gives headings and formulas the highest contrast. Body text carries explanations, with muted text for line numbers, timing and labels.
- **Paper** separates panels from the page and course rail. Dark mode remaps these roles through `[data-theme=dark]` in `src/styles.css`, including the syntax colors and dotted plane.

**The Proof Status Rule.** Pair each outcome with a label and an icon. Keep “Checked”, “Proof complete” and “Incomplete proof” distinct even when a check finishes successfully.

## Typography

### Hierarchy

- **Newsreader** sets the lesson heading and reader title. The violet lesson number shares the title baseline. The lesson heading steps down to 34px on short desktops, 31px on stacked layouts and 28px on phones.
- **Inter** sets the interface and prose. Give textbook paragraphs more leading than controls. Use tabular figures for the step count, timing and course progress.
- **IBM Plex Mono** sets source, names and tactic labels. The editor offers 13–20px settings and caps the rendered size at 14px on phones.
- **KaTeX** typesets mathematics at 1.12em in running text and 1.18em inside goals. The goal button supplies a 20px base before tree scaling.

## Layout

The sticky masthead spans the course rail and lesson. At a typical desktop width it is 68px tall, the rail is 244px wide and the lesson occupies up to 1620px. The editor and proof tools share a 1 to 1.04 grid with aligned tab bars. InfoView takes 39% of the editor panel.

At 1060px and below the outline opens over the lesson. At 900px and below the editor precedes the tools in one column and the guide disappears. At 600px and below the page uses 12px gutters. Tool labels adapt to the panel width, dropping their icons below 442px.

## Elevation & Depth

Fine borders separate most layers. The dotted grid stays behind the drawing while zoom controls sit over it. Dialogs dim the lesson with a translucent navy backdrop.

**Shadow Vocabulary**

- Work panels use `0 3px 10px #26345904, 0 1px 2px #26345904`.
- Goals use `0 3px 6px #2c1c5d0a`, changing to `0 3px 6px #4930ca12` on hover or selection.
- Dialogs use `0 20px 60px #10152926`.

## Shapes

A three-faced violet book identifies the course. Rounded rectangles hold goals, smaller rectangles name tactics and pill shapes end branches. A 1px border frames each panel. Goal outlines grow from 1.5px to 1.8px on selection. Only the proof and animation surfaces carry the 18px dot grid.

## Components

- **Course outline and tabs.** Align lesson numbers in a narrow column. Tint the current row and underline pressed tabs with a 2.5px rule. Keep the completion check separate from selection.
- **Actions and fields.** Run sits beside reset, Read section opens the reader and circular Play sits beside step controls. Disabled buttons use 42% opacity. Keyboard focus draws a 3px violet outline with 2px offset. Search uses a 2px outline around the entire field.
- **Editor and InfoView.** Place the check result between source and context. Before and After switch the visible state. Selecting a diagnostic returns to its source.
- **Proof tree and reading guide.** Draw a 1.35px line from the editor edge at the active token’s height. Route it through the gutter to the selected goal, with hollow endpoints and rounded turns. Hide it when a clear route or a visible endpoint is missing. Use the step list when branch relationships are ambiguous.
- **Playback.** Keep replay, position and progress together. Reduced motion opens tactic scenes at their final frame, disables CSS transitions and leaves manual controls available.
- **Reader and exploration.** The reader keeps textbook excerpts in bordered blocks with an editor action when available. Translation pairs Lean with notation. Explorer places premises above the theorem and its conclusion below.

## Do's and Don'ts

### Do:

- **Do** keep the selected tactic, InfoView and the diagram on the same step.
- **Do** use the dotted plane for mathematical diagrams and plain paper for source.
- **Do** preserve the full Lean goal in the accessible label when its formula is clipped.

### Don't:

- **Don't** use a solved check for an admitted or failed branch.
- **Don't** draw the reading guide across a neighboring goal or a control.
- **Don't** infer a proof edge when Lean supplies only before and after states.

## Finish review

The December 14, 2026 local Chrome capture contains 25 states at widths from 360 to 1440 px. The [desktop proof](.impeccable/review/delivery-2026-12-14/desktop.png) retains the editor, selected tactic and two branches in one viewport. The [360 px proof](.impeccable/review/delivery-2026-12-14/small.png) stacks the editor above the tree without horizontal overflow. The review also inspected the dark theme, reading mode, six tactic effects, definition expansion and failed goal. The visual review found no issue that blocks local use. Other engines and physical mobile devices were outside the run.
