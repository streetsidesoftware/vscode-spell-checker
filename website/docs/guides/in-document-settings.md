---
id: in-document-settings
title: In-document settings
sidebar_position: 1
description: 'Control spell checking from within a file using cSpell directives.'
---

import CodeBlock from '@theme/CodeBlock';

{/* The examples write the colon as {':'} so they don't act as directives for this page.
Indented code lines start with \x20, because MDX strips up to two leading spaces. */}

<!--- cspell:ignore zaallano wooorrdd zzooommmmmmmm goededag goedemorgen woorxs sweeetbeat errormessage errornumber variabele alinea --->

# In-document settings

Some spelling decisions belong to one file rather than to the whole project: a block of
encoded data, a quotation in another language, a test fixture full of deliberate nonsense.
For these, the checker reads directives written as comments in the file itself.

Every directive is prefixed with <code>cSpell{':'}</code> or <code>spell-checker{':'}</code>. The prefix is case
insensitive, so <code>cSPELL{':'}DISABLE</code> also works.

## The directives

| Directive                                      | Effect                                                      | Scope                     |
| ---------------------------------------------- | ----------------------------------------------------------- | ------------------------- |
| `disable`                                      | Stop checking from this point                               | From the directive onward |
| `enable`                                       | Resume checking                                             | From the directive onward |
| `disable-line`                                 | Skip the current line                                       | One line                  |
| `disable-next-line`                            | Skip the following line                                     | One line                  |
| `ignore <words>`                               | Do not report these words                                   | Entire file               |
| `words <words>`                                | Treat these words as correct, and offer them as suggestions | Entire file               |
| `locale <locales>`                             | Set the locale, e.g. <code>cSpell{':'}locale en,fr</code>   | Entire file               |
| `ignoreRegExp <pattern>`                       | Do not check text matching the pattern                      | Entire file               |
| `includeRegExp <pattern>`                      | Check only text matching the pattern                        | Entire file               |
| `enableCompoundWords` / `disableCompoundWords` | Allow or disallow glued words such as `errormessage`        | Entire file               |

The distinction in the scope column matters. `disable` and `enable` mark off regions;
everything else applies to the whole file no matter where in the file it is written.

## Turning checking off for a region

`disable` and `enable` work as a pair. Without a closing `enable`, checking stays off to the
end of the file.

<!-- prettier-ignore-start -->
<CodeBlock language="js">{`// cSpell${':'}disable
const wackyWord = ['zaallano', 'wooorrdd', 'zzooommmmmmmm'];
/* cSpell${':'}enable */

const str = 'goededag'; // reported

// cSpell${':'}disable
const other = 'goedemorgen'; // not reported — no closing enable follows`}</CodeBlock>
<!-- prettier-ignore-end -->

Nesting is not supported: a second `disable` inside a disabled region has no additional
effect, and the first `enable` resumes checking.

In Markdown, HTML, and other markup, write the directive in a comment for that language:

<!-- prettier-ignore-start -->
<CodeBlock language="markdown">{`<!--- cSpell${':'}disable --->

This text is not checked.

<!--- cSpell${':'}enable --->

This text is checked.`}</CodeBlock>
<!-- prettier-ignore-end -->

For a single line, `disable-line` and `disable-next-line` are less disruptive than a pair:

<!-- prettier-ignore-start -->
<CodeBlock language="ts">{`const hash = 'q3vf9wooorrdd'; // cspell${':'}disable-line

// cspell${':'}disable-next-line
const fixture = 'zzooommmmmmmm';`}</CodeBlock>
<!-- prettier-ignore-end -->

## Accepting particular words

Two directives accept words, and the choice between them depends on whether you want the word
offered as a suggestion elsewhere.

`ignore` suppresses the report and nothing more:

<CodeBlock language="js">{`// cSpell${':'}ignore zaallano, wooorrdd
// cSpell${':'}ignore zzooommmmmmmm
const wackyWord = ['zaallano', 'wooorrdd', 'zzooommmmmmmm'];`}</CodeBlock>

`words` also adds the word to the suggestion list, which is what you want for real
terminology — a product name or an internal abbreviation that other words in the file may be
misspellings of:

<CodeBlock language="js">{`// cSpell${':'}words woorxs sweeetbeat
const companyName = 'woorxs sweeetbeat';`}</CodeBlock>

Both apply to the entire file. Where a term recurs across the project, add it to
`cspell.json` instead — see [Adding words](../getting-started/adding-words.md).

## Compound words

Some languages routinely glue words together. `enableCompoundWords` accepts those
combinations:

<CodeBlock language="c">{`// cSpell${':'}enableCompoundWords
char * errormessage;  // accepted
int    errornumber;   // accepted`}</CodeBlock>

Compound checking cannot be switched on and off within one file. The last directive in the
file determines the setting for all of it.

## Excluding and including text by pattern

By default the whole document is checked. `ignoreRegExp` and `includeRegExp` narrow that by
pattern rather than by position, which suits text identified by its shape — hashes, encoded
blobs, email addresses.

The checker resolves them in this order:

1. Find all text matching `includeRegExp`.
2. Remove any text matching `ignoreRegExp`.
3. Check what remains.

If no flags are given, `gim` are applied.

<CodeBlock language="js">{`// cSpell${':'}ignoreRegExp 0x[0-9a-f]+     -- C style hex numbers
// cSpell${':'}ignoreRegExp /0x[0-9A-F]+/g  -- upper case C style hex numbers
// cSpell${':'}ignoreRegExp /[^\\s]{40,}/    -- long strings containing no spaces
// cSpell${':'}ignoreRegExp Email           -- a predefined pattern
var encodedImage = 'HR+cPzr7XGAOJNurPL0G8I2kU0UhKcqFssoKvFTR7z0T3VJfK37vS025uKroHfJ9nA6WWbHZ';
var email = 'emailaddress@myfancynewcompany.com';`}</CodeBlock>

Two details are easy to miss. A pattern given without delimiters ends at the first space, so
`g{5} h{5}` matches `ggggg` but not `hhhhh`; delimit it — `/g{5} h{5}/` — to match the space
as well. And a pattern inside a `/* … */` comment is terminated by the closing `*/`, so
<code>/\* cSpell{':'}ignoreRegExp /n\{5\}/ \*/</code> does not behave as written. Prefer a line comment, or a
block comment spread over several lines.

`includeRegExp` is rarely needed, but it is useful for mixed-language files where only
comments and docstrings should be checked:

<!-- prettier-ignore-start -->
<CodeBlock language="python">{`# cSpell${':'}includeRegExp #.*
# cSpell${':'}includeRegExp /(["]{3}|[']{3})[^\\1]*?\\1/g

def sum_it(self, seq):
\x20   """This is checked for spelling"""
\x20   variabele = 0
\x20   alinea = 'this is not checked'`}</CodeBlock>
<!-- prettier-ignore-end -->

Like the word lists, both patterns apply to the entire file; they do not start and stop.

## Predefined patterns

Names may be used in place of a regular expression.

**Exclude:** `Urls`, `HexValues`, `EscapeCharacters`, `Base64`, `Email`.
`Urls`, `EscapeCharacters`, and `Base64` are already excluded from every file.

**Include:** `Everything` (the default), `string`, `CStyleComment`, `PhpHereDoc`.

## Choosing between a directive and a setting

A directive is the right tool when the situation is confined to one file, and when the reason
for it is best read next to the code it concerns. Anything that recurs — project terminology,
ignored paths, the locale — belongs in `cspell.json`, where the
[`cspell`](https://cspell.org) command-line tool reads the same values and continuous
integration agrees with the editor.

**See also:** [Enabling file types](./enable-file-types.md) ·
[Configuration](/docs/configuration)
