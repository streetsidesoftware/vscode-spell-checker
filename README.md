# Spelling Checker for Visual Studio Code

A basic spell checker that works well with code and documents.

The goal of this spell checker is to help catch common spelling errors while keeping the number of false positives low.

## Support Further Development

[![GitHub Sponsor](https://streetsidesoftware.com/img/sponsor/github-sponsor-172px.png)](https://github.com/sponsors/streetsidesoftware)&nbsp;[![PayPal](https://streetsidesoftware.com/img/sponsor/paypal-172px.png)](https://www.paypal.com/donate/?hosted_button_id=26LNBP2Q6MKCY) [![Open Collective](https://streetsidesoftware.com/img/sponsor/open-collective-172px.png)](https://opencollective.com/cspell)&nbsp;[![CSpell](https://streetsidesoftware.com/img/sponsor/cspell-172px.png)](https://streetsidesoftware.com/sponsor/)

## Functionality

Load a TypeScript, JavaScript, Text, etc. file. Words not in the dictionary files will have
a squiggly underline.

### Example

![Example](https://raw.githubusercontent.com/streetsidesoftware/vscode-spell-checker/main/images/example.gif)

### Navigate spelling issues on changed lines

To review just your edits, add this entry to `keybindings.json` and choose an available shortcut:

```json
{
    "key": "ctrl+alt+f8",
    "command": "cSpell.goToNextSpellingIssue",
    "args": { "changedLinesOnly": true },
    "when": "editorTextFocus"
}
```

The same argument works for the previous issue and both `AndSuggest` commands. It uses the built-in Git extension to compare the saved, tracked file against HEAD, including staged edits. It leaves other spelling diagnostics visible.

## Suggestions

![Example](https://raw.githubusercontent.com/streetsidesoftware/vscode-spell-checker/main/images/suggestions.gif)

To see the list of suggestions:

After positioning the cursor in the word, any of the following should display the list of suggestions:

- Click on the 💡 (lightbulb) in the left hand margin.
- [`Quick Fix`](https://code.visualstudio.com/docs/getstarted/keybindings#_rich-languages-editing) Editor action command:
    - Mac: `⌘`+`.` or `Cmd`+`.`
    - PC: `Ctrl`+`.`

## Install

Open up VS Code and hit `F1` and type `ext` select install and type `code-spell-checker` hit enter and reload window to enable.

## Supported Languages

- English (US)
- English (GB) - turn on by changing `"cSpell.language": "en"` to `"cSpell.language": "en-GB"`

## Add-On Dictionaries

<!--- cspell:disable --->

<!--- @@inject: https://github.com/streetsidesoftware/vscode-cspell-dict-extensions/blob/main/static/generated/marketplace_language_extensions.md --->

### Language Dictionaries

- [Ancient Greek](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-ancient-greek) -
  Adds Ancient Greek (Ἀρχαία Ἑλληνική) spell checking to Code Spell Checker.
- [Arabic](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-arabic) - Adds
  Arabic (العربية) spell checking to Code Spell Checker.
- [Armenian](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-armenian) - Adds
  Armenian (հայերեն) spell checking to Code Spell Checker.
- [Australian English](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-australian-english) -
  Adds Australian English spell checking to Code Spell Checker.
- [Austrian German](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-austrian-german) -
  Adds Austrian German (Österreichisches Deutsch) spell checking to Code Spell Checker.
- [Azerbaijani](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-azerbaijani) -
  Adds Azerbaijani (azərbaycan) spell checking to Code Spell Checker.
- [Basque](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-basque) - Adds
  Basque (euskara) spell checking to Code Spell Checker.
- [Belarusian](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-belarusian) -
  Adds Belarusian (беларуская) spell checking to Code Spell Checker.
- [Bengali](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-bengali) - Adds
  Bengali (বাংলা) spell checking to Code Spell Checker.
- [British English](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-british-english) -
  Adds British English spell checking to Code Spell Checker.
- [British English](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-british-english-ise) -
  Adds British English -ise spell checking to Code Spell Checker.
- [Bulgarian](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-bulgarian) -
  Adds Bulgarian (български) spell checking to Code Spell Checker.
- [Canadian English](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-canadian-english) -
  Adds Canadian English spell checking to Code Spell Checker.
- [Catalan](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-catalan) - Adds
  Catalan (català) spell checking to Code Spell Checker.
- [Croatian](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-croatian) - Adds
  Croatian (hrvatski) spell checking to Code Spell Checker.
- [Czech](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-czech) - Adds Czech
  (čeština) spell checking to Code Spell Checker.
- [Danish](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-danish) - Adds
  Danish (dansk) spell checking to Code Spell Checker.
- [Dutch](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-dutch) - Adds Dutch
  (Nederlands) spell checking to Code Spell Checker.
- [Esperanto](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-esperanto) -
  Adds Esperanto spell checking to Code Spell Checker.
- [Estonian](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-estonian) - Adds
  Estonian (eesti) spell checking to Code Spell Checker.
- [Finnish](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-finnish) - Adds
  Finnish (suomi) spell checking to Code Spell Checker.
- [French](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-french) - Adds
  French (français) spell checking to Code Spell Checker.
- [French Réforme 90](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-french-reforme) -
  Adds French Réforme 90 (français) spell checking to Code Spell Checker.
- [Galician](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-galician) - Adds
  Galician (galego) spell checking to Code Spell Checker.
- [German](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-german) - Adds
  German (Deutsch) spell checking to Code Spell Checker.
- [Greek](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-greek) - Adds Greek
  (Ελληνικά) spell checking to Code Spell Checker.
- [Hebrew](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-hebrew) - Adds
  Hebrew (עברית) spell checking to Code Spell Checker.
- [Hungarian](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-hungarian) -
  Adds Hungarian (magyar) spell checking to Code Spell Checker.
- [Indonesian](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-indonesian) -
  Adds Indonesian (Indonesia) spell checking to Code Spell Checker.
- [Italian](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-italian) - Adds
  Italian (italiano) spell checking to Code Spell Checker.
- [Latin](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-latin) - Adds Latin
  (Latina) spell checking to Code Spell Checker.
- [Latvian](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-latvian) - Adds
  Latvian (latviešu) spell checking to Code Spell Checker.
- [Lithuanian](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-lithuanian) -
  Adds Lithuanian (lietuvių) spell checking to Code Spell Checker.
- [Macedonian](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-macedonian) -
  Adds Macedonian (македонски) spell checking to Code Spell Checker.
- [Mongolian](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-mongolian) -
  Adds Mongolian (монгол) spell checking to Code Spell Checker.
- [Norwegian Bokmål](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-norwegian-bokmal) -
  Adds Norwegian Bokmål (norsk bokmål) spell checking to Code Spell Checker.
- [Norwegian Nynorsk](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-norwegian-nynorsk) -
  Adds Norwegian Nynorsk (norsk nynorsk) spell checking to Code Spell Checker.
- [Persian](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-persian) - Adds
  Persian (فارسی) spell checking to Code Spell Checker.
- [Polish](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-polish) - Adds
  Polish (polski) spell checking to Code Spell Checker.
- [Portuguese](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-portuguese) -
  Adds Portuguese (português) spell checking to Code Spell Checker.
- [Brazilian Portuguese](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-portuguese-brazilian) -
  Adds Brazilian Portuguese (português brasileiro) spell checking to Code Spell Checker.
- [Romanian](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-romanian) - Adds
  Romanian (română) spell checking to Code Spell Checker.
- [Russian](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-russian) - Adds
  Russian (русский) spell checking to Code Spell Checker.
- [Scottish Gaelic](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-scottish-gaelic) -
  Adds Scottish Gaelic (Gàidhlig) spell checking to Code Spell Checker.
- [Serbian](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-serbian) - Adds
  Serbian (српски) spell checking to Code Spell Checker.
- [Slovak](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-slovak) - Adds
  Slovak (slovenčina) spell checking to Code Spell Checker.
- [Slovenian](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-slovenian) -
  Adds Slovenian (slovenščina) spell checking to Code Spell Checker.
- [Spanish](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-spanish) - Adds
  Spanish (español) spell checking to Code Spell Checker.
- [Swedish](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-swedish) - Adds
  Swedish (svenska) spell checking to Code Spell Checker.
- [Swiss German](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-swiss-german) -
  Adds Swiss German (Schweizer Hochdeutsch) spell checking to Code Spell Checker.
- [Thai](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-thai) - Adds Thai
  (ไทย) spell checking to Code Spell Checker.
- [Turkish](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-turkish) - Adds
  Turkish (Türkçe) spell checking to Code Spell Checker.
- [Ukrainian](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-ukrainian) -
  Adds Ukrainian (українська) spell checking to Code Spell Checker.
- [Vietnamese](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-vietnamese) -
  Adds Vietnamese (Tiếng Việt) spell checking to Code Spell Checker.

### Technical Dictionaries

- [Medical Terms](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-medical-terms) -
  Adds the Medical Terms dictionary to Code Spell Checker.
- [Scientific Terms](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-scientific-terms) -
  Adds the Scientific Terms dictionary to Code Spell Checker.
- [Win32](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-win32) - Adds the
  Win32 dictionary to Code Spell Checker.

<!--- @@inject-end: https://github.com/streetsidesoftware/vscode-cspell-dict-extensions/blob/main/static/generated/marketplace_language_extensions.md --->

<!--- cspell:enable --->

## Enabled File Types

- AsciiDoc
- C, C++
- C#
- css, less, scss
- Dart
- Elixir
- Go
- Html
- Java
- JavaScript
- JSON / JSONC
- LaTeX
- Markdown
- PHP
- PowerShell
- Pug / Jade
- Python
- reStructuredText
- Ruby
- Rust
- Scala
- Text
- TypeScript
- YAML
- SQL

### Enable / Disable File Types

To _Enable_ or _Disable_ spell checking for a file type:

1. Click on the Spell Checker status in the status bar:

 <img width="57" alt="Spell Checker Status Bar" src="https://user-images.githubusercontent.com/3740137/177296936-54d5a88c-a596-4178-bd91-0be06161e1fc.png" />

2. On the Info screen, click the checkbox.

 <img width="710" alt="Spell Checker Information Window" src="https://user-images.githubusercontent.com/3740137/177297717-88da81d8-9a8c-4907-9424-66e013899318.png" />

## How it works with camelCase

The concept is simple, split camelCase words before checking them against a list of known English words.

- camelCase -> camel case
- HTMLInput -> html input -- Notice that the `I` is associated with `Input` and not `HTML`
- snake\_case\_words -> snake case words
- camel2snake -> camel snake -- (the 2 is ignored)

### Special case with ALL CAPS words

There are a few special cases to help with common spelling practices for ALL CAPS words.

Trailing `s`, `ing`, `ies`, `es`, `ed` are kept with the previous word.

- CURLs -> curls -- trailing `s`
- CURLedRequest -> curled request -- trailing `ed`

## Things to note

- This spellchecker is case insensitive. It will not catch errors like english which should be English.
- The spellchecker uses a local word dictionary. It does not send anything outside your machine.
- The words in the dictionary can and do contain errors.
- There are missing words.
- Only words longer than 3 characters are checked. "jsj" is not checked, while "jsja" is checked and will be marked as incorrect because it does not exist in any of the dictionaries.
- All symbols and punctuation are ignored.

## In Document Settings

It is possible to add spell check settings into your source code.
This is to help with file specific issues that may not be applicable to the entire project.

All settings are prefixed with `cSpell:` or `spell-checker:`.

- `disable` -- turn off the spell checker for a section of code.
- `enable` -- turn the spell checker back on after it has been turned off.
- `ignore` -- specify a list of words to be ignored.
- `words` -- specify a list of words to be considered correct and will appear in the suggestions list.
- `locale` -- set locale (example: `cSpell:locale fr,en` to use French and English languages)
- `ignoreRegExp` -- Any text matching the regular expression will NOT be checked for spelling.
- `includeRegExp` -- Only text matching the collection of includeRegExp will be checked.
- `enableCompoundWords` / `disableCompoundWords` -- Allow / disallow words like: "stringlength".

### Enable / Disable checking sections of code

It is possible to disable / enable the spell checker by adding comments to your code.

#### Disable Checking

- `cSpell:disable`
- `spell-checker: disable`
- `spellchecker: disable`
- `cspell: disable-line`
- `cspell: disable-next-line`

<!--- cSpell:enable -->

#### Enable Checking

- `cSpell:enable`
- `spell-checker: enable`
- `spellchecker: enable`

#### JavaScript Example

```javascript
// cSpell:disable
const wackyWord = ['zaallano', 'wooorrdd', 'zzooommmmmmmm'];
/* cSpell:enable */

// Nest disable / enable is not Supported

// spell-checker:disable
// It is now disabled.

var liep = 1;

/* cspell:disable */
// It is still disabled

// cSpell:enable
// It is now enabled

const str = 'goededag'; // <- will be flagged as an error.

// spell-checker:enable <- doesn't do anything

// cSPELL:DISABLE <-- also works.

// if there isn't an enable, spelling is disabled till the end of the file.
const str = 'goedemorgen'; // <- will NOT be flagged as an error.
```

<!--- cSpell:enable -->

#### Markdown Example

```markdown
<!--- cSpell:disable --->

This text is not checked.

<!--- cSpell:enable --->

This text is checked.
```

### Ignore

Ignore allows you the specify a list of words you want to ignore within the document.

```javascript
// cSpell:ignore zaallano, wooorrdd
// cSpell:ignore zzooommmmmmmm
const wackyWord = ['zaallano', 'wooorrdd', 'zzooommmmmmmm'];
```

**Note:** words defined with `ignore` will be ignored for the entire file.

### Words

The words list allows you to add words that will be considered correct and will be used as suggestions.

```javascript
// cSpell:words woorxs sweeetbeat
const companyName = 'woorxs sweeetbeat';
```

**Note:** words defined with `words` will be used for the entire file.

### Enable / Disable compound words

In some programming language it is common to glue words together.

```c
// cSpell:enableCompoundWords
char * errormessage;  // Is ok with cSpell:enableCompoundWords
int    errornumber;   // Is also ok.
```

**Note:** Compound word checking cannot be turned on / off in the same file.
The last setting in the file determines the value for the entire file.

### Excluding and Including Text to be checked.

By default, the entire document is checked for spelling.
`cSpell:disable`/`cSpell:enable` above allows you to block off sections of the document.
`ignoreRegExp` and `includeRegExp` give you the ability to ignore or include patterns of text.
By default the flags `gim` are added if no flags are given.

The spell checker works in the following way:

1. Find all text matching `includeRegExp`
1. Remove any text matching `excludeRegExp`
1. Check the remaining text.

#### Exclude Example

```javascript
// cSpell:ignoreRegExp 0x[0-9a-f]+     -- will ignore c style hex numbers
// cSpell:ignoreRegExp /0x[0-9A-F]+/g  -- will ignore upper case c style hex numbers.
// cSpell:ignoreRegExp g{5} h{5}       -- will only match ggggg, but not hhhhh or 'ggggg hhhhh'
// cSpell:ignoreRegExp g{5}|h{5}       -- will match both ggggg and hhhhh
// cSpell:ignoreRegExp /g{5} h{5}/     -- will match 'ggggg hhhhh'
/* cSpell:ignoreRegExp /n{5}/          -- will NOT work as expected because of the ending comment -> */
/*
   cSpell:ignoreRegExp /q{5}/          -- will match qqqqq just fine but NOT QQQQQ
*/
// cSpell:ignoreRegExp /[^\s]{40,}/    -- will ignore long strings with no spaces.
// cSpell:ignoreRegExp Email           -- this will ignore email like patterns -- see Predefined RegExp expressions
var encodedImage = 'HR+cPzr7XGAOJNurPL0G8I2kU0UhKcqFssoKvFTR7z0T3VJfK37vS025uKroHfJ9nA6WWbHZ/ASn...';
var email1 = 'emailaddress@myfancynewcompany.com';
var email2 = '<emailaddress@myfancynewcompany.com>';
```

**Note:** ignoreRegExp and includeRegExp are applied to the entire file. They do not start and stop.

#### Include Example

In general you should not need to use `includeRegExp`. But if you are mixing languages then it could come in helpful.

```Python
# cSpell:includeRegExp #.*
# cSpell:includeRegExp /(["]{3}|[']{3})[^\1]*?\1/g
# only comments and block strings will be checked for spelling.
def sum_it(self, seq):
    """This is checked for spelling"""
    variabele = 0
    alinea = 'this is not checked'
    for num in seq:
        # The local state of 'value' will be retained between iterations
        variabele += num
        yield variabele
```

## Predefined RegExp expressions

### Exclude patterns

- `Urls`<sup>1</sup> -- Matches urls
- `HexValues` -- Matches common hex format like `#aaa`, `0xfeef`, `\u0134`
- `EscapeCharacters`<sup>1</sup> -- matches special characters: `\n`, `\t` etc.
- `Base64`<sup>1</sup> -- matches base64 blocks of text longer than 40 characters.
- `Email` -- matches most email addresses.

### Include Patterns

- `Everything`<sup>1</sup> -- By default we match an entire document and remove the excludes.
- `string` -- This matches common string formats like '...', "...", and \`...\`
- `CStyleComment` -- These are C Style comments /\* \*/ and //
- `PhpHereDoc` -- This matches PHPHereDoc strings.

<sup>1.</sup> These patterns are part of the default include/exclude list for every file.

## Customization

The spell checker configuration can be controlled via VS Code preferences or `cspell.json` configuration file.

Order of precedence:

1. Workspace Folder `cspell.json`
1. Workspace Folder `.vscode/cspell.json`
1. Config Folder `.config/cspell.json`
1. VS Code Preferences `cSpell` section.

### Adding words to the Workspace Dictionary

You have the option to add you own words to the workspace dictionary. The easiest, is to put your cursor
on the word you wish to add, when you lightbulb shows up, hit `Ctrl+.` (windows) / `Cmd+.` (Mac). You will get a list
of suggestions and the option to add the word.

You can also type in a word you want to add to the dictionary: `F1` `add word` -- select `Add Word to Dictionary` and type in the word you wish to add.

### cspell.json

Words added to the dictionary are placed in the `cspell.json` file in the _workspace_ folder.
Note, the settings in `cspell.json` will override the equivalent cSpell settings in VS Code's `settings.json`.

#### Example _cspell.json_ file

```jsonc
// cSpell Settings
{
    // Version of the setting file.  Always 0.2
    "version": "0.2",
    // language - current active spelling language
    "language": "en",
    // words - list of words to be always considered correct
    "words": ["mkdirp", "tsmerge", "githubusercontent", "streetsidesoftware", "vsmarketplacebadge", "visualstudio"],
    // flagWords - list of words to be always considered incorrect
    // This is useful for offensive words and common spelling errors.
    // For example "hte" should be "the"
    "flagWords": ["hte"]
}
```

### VS Code Configuration Settings

```jsonc
    //-------- Code Spell Checker Configuration --------
    // The Language locale to use when spell checking. "en", "en-US" and "en-GB" are currently supported by default.
    "cSpell.language": "en",

    // Controls the maximum number of spelling errors per document.
    "cSpell.maxNumberOfProblems": 100,

    // Controls the number of suggestions shown.
    "cSpell.numSuggestions": 8,

    // The minimum length of a word before checking it against a dictionary.
    "cSpell.minWordLength": 4,

    // Enable / disable checking file types (languageIds).
    "cSpell.enabledFileTypes": {
        "csharp": true,
        "go": true,
        "javascript": true,
        "javascriptreact": true,
        "markdown": true,
        "php": true,
        "plaintext": true,
        "typescript": true,
        "typescriptreact": true,
        "yaml": true,
        "sql": true
    },

    // Enable / Disable the spell checker.
    "cSpell.enabled": true,

    // Words to add to dictionary for a workspace.
    "cSpell.words": [],

    // Enable / Disable compound words like 'errormessage'
    "cSpell.allowCompoundWords": false,

    // Words to be ignored and not suggested.
    "cSpell.ignoreWords": ["behaviour"],

    // User words to add to dictionary.  Should only be in the user settings.
    "cSpell.userWords": [],

    // Specify paths/files to ignore.
    "cSpell.ignorePaths": [
        "node_modules",        // this will ignore anything the node_modules directory
        "**/node_modules",     // the same for this one
        "**/node_modules/**",  // the same for this one
        "node_modules/**",     // Doesn't currently work due to how the current working directory is determined.
        "vscode-extension",    //
        ".git",                // Ignore the .git directory
        "*.dll",               // Ignore all .dll files.
        "**/*.dll"             // Ignore all .dll files
    ],

    // flagWords - list of words to be always considered incorrect
    // This is useful for offensive words and common spelling errors.
    // For example "hte" should be "the"`
    "cSpell.flagWords": ["hte"],

    // Set the delay before spell checking the document. Default is 50.
    "cSpell.spellCheckDelayMs": 50,

    // Set Diagnostic Reporting Level
    //   Error - Report Spelling Issues as Errors
    //   Warning - Report Spelling Issues as Warnings
    //   Information - Report Spelling Issues as Information (default)
    //   Hint - Report Spelling Issues as Hints, will not show up in Problems
    "cSpell.diagnosticLevel": "Information",
```

## Dictionaries

The spell checker includes a set of default dictionaries.

### General Dictionaries

- **wordsEn** - Derived from Hunspell US English words.
- **wordsEnGb** - Derived from Hunspell GB English words.
- **companies** - List of well known companies
- **softwareTerms** - Software Terms and concepts like "coroutine", "debounce", "tree", etc.
- **misc** - Terms that do not belong in the other dictionaries.

### Programming Language Dictionaries

- **typescript** - keywords for Typescript and Javascript
- **node** - terms related to using nodejs.
- **php** - _php_ keywords and library methods
- **go** - _go_ keywords and library methods
- **python** - _python_ keywords
- **powershell** - _powershell_ keywords
- **html** - _html_ related keywords
- **css** - _css_, _less_, and _scss_ related keywords

### Miscellaneous Dictionaries

- **fonts** - long list of fonts - to assist with _css_

Based upon the programming language, different dictionaries will be loaded.

Here are some of the default rules:

- `"*"` matches any programming language / file type.
- `"locale"` is used to filter based upon the `"cSpell.language"` setting.

```jsonc
{
    "cSpell.languageSettings": [
        { "languageId": "*", "locale": "en", "dictionaries": ["wordsEn"] },
        { "languageId": "*", "locale": "en-US", "dictionaries": ["wordsEn"] },
        { "languageId": "*", "locale": "en-GB", "dictionaries": ["wordsEnGb"] },
        { "languageId": "*", "dictionaries": ["companies", "softwareTerms", "misc"] },
        { "languageId": "python", "dictionaries": ["python"] },
        { "languageId": "go", "dictionaries": ["go"] },
        { "languageId": "javascript", "dictionaries": ["typescript", "node"] },
        { "languageId": "javascriptreact", "dictionaries": ["typescript", "node"] },
        { "languageId": "typescript", "dictionaries": ["typescript", "node"] },
        { "languageId": "typescriptreact", "dictionaries": ["typescript", "node"] },
        { "languageId": "html", "dictionaries": ["html", "fonts", "typescript", "css"] },
        { "languageId": "php", "dictionaries": ["php", "html", "fonts", "css", "typescript"] },
        { "languageId": "css", "dictionaries": ["fonts", "css"] },
        { "languageId": "less", "dictionaries": ["fonts", "css"] },
        { "languageId": "scss", "dictionaries": ["fonts", "css"] }
    ]
}
```

### How to add your own Dictionaries

#### `cSpell.customDictionaries`

````ts
interface Settings {
    'cSpell.customDictionaries': {
        [name: string]: CustomDictionary;
    };
}

interface CustomDictionary {
    /**
     * @title Name of Dictionary
     * The reference name of the dictionary.
     *
     *
     * Example: `My Words` or `custom`
     *
     *
     * If they name matches a pre-defined dictionary, it will override the pre-defined dictionary.
     * If you use: `typescript` it will replace the built-in TypeScript dictionary.
     */
    name?: DictionaryId;

    /**
     * @title Description of the Dictionary
     * Optional: A human readable description.
     */
    description?: string;

    /**
     * @title Path to Dictionary Text File
     * Define the path to the dictionary text file.
     *
     *
     * **Note:** if path is `undefined` the `name`d dictionary is expected to be found
     * in the `dictionaryDefinitions`.
     *
     *
     * File Format: Each line in the file is considered a dictionary entry.
     * Case is preserved while leading and trailing space is removed.
     * The path should be absolute, or relative to the workspace.
     *
     * **Example:** relative to User's folder
     *
     * ```
     * ~/dictionaries/custom_dictionary.txt
     * ```
     *
     * **Example:** relative to the `client` folder in a multi-root workspace
     *
     * ```
     * ${workspaceFolder:client}/build/custom_dictionary.txt
     * ```
     *
     * **Example:** relative to the current workspace folder in a single-root workspace
     *
     * **Note:** this might no as expected in a multi-root workspace since it is based upon the relative
     * workspace for the currently open file.
     *
     * ```
     * ${workspaceFolder}/build/custom_dictionary.txt
     * ```
     *
     * **Example:** relative to the workspace folder in a single-root workspace or the first folder in
     * a multi-root workspace
     *
     * ```
     * ./build/custom_dictionary.txt
     * ```
     */
    path?: FsPath;

    /**
     * @title Add Words to Dictionary
     * Indicate if this custom dictionary should be used to store added words.
     * @default true
     */
    addWords?: boolean;

    /**
     * @title Scope of dictionary
     * Options are
     * - `user` - words that apply to all projects and workspaces
     * - `workspace` - words that apply to the entire workspace
     * - `folder` - words that apply to only a workspace folder
     */
    scope?: CustomDictionaryScope | CustomDictionaryScope[];
}
````

#### Global Dictionary

To add a global dictionary, you will need change your user settings.

##### Define the Dictionary

In your user settings, you will need to tell the spell checker where to find your word list.

Example adding medical terms, so words like _acanthopterygious_ can be found.

**VS Code Settings**

```jsonc
"cSpell.customDictionaries": {
  "myWords": {
    "name": "myWords",
    "path": "~/my-words.txt",
    "scope": "user",
    "addWords": true
  }
}
```

**Explained:** In this example, we have told the spell checker where to find our personal dictionary called `myWords`.

- `name` - this is the name of the dictionary, all references to this dictionary is done by the name.
- `path` - this the path to the dictionary file. Since it is in the user settings, we have to use absolute paths or paths relative to the user directory by using `~/`.
- `scope` - (Optional) this is used to "scope" a dictionary to `user`, `workspace`, or `folder`. Scope is used to help communicate the intended use of the dictionary.
- `addWords` - (Optional) default - `true` - is used to show / hide the dictionary as a possible target for adding words.

#### Project / Workspace Dictionary using `cspell.json`

To add a dictionary at the project level should be defined in a `cspell.json` file so it can be used with the `cspell` command line tool.
This file can be either at the project root or in the .vscode directory.

Example adding medical terms, where the terms are checked into the project and we only want to use it for .md files.

```jsonc
{
    "dictionaryDefinitions": [
        { "name": "medicalTerms", "path": "./dictionaries/medicalterms-en.txt" },
        { "name": "cities", "path": "./dictionaries/cities.txt" }
    ],
    "dictionaries": ["cities"],
    "languageSettings": [
        { "languageId": "markdown", "dictionaries": ["medicalTerms"] },
        { "languageId": "plaintext", "dictionaries": ["medicalTerms"] }
    ]
}
```

**Explained:** In this example, two dictionaries were defined: _cities_ and _medicalTerms_.
The paths are relative to the location of the _cSpell.json_ file. This allows for dictionaries to be checked into the project.

The _cities_ dictionary is used for every file type, because it was added to the list to _dictionaries_.
The _medicalTerms_ dictionary is only used when editing _markdown_ or _plaintext_ files.

**DictionaryDefinition**

```ts
interface DictionaryDefinition {
    /**
     * This is the name of a dictionary.
     *
     * Name Format:
     * - Must contain at least 1 number or letter.
     * - Spaces are allowed.
     * - Leading and trailing space will be removed.
     * - Names ARE case-sensitive.
     * - Must not contain `*`, `!`, `;`, `,`, `{`, `}`, `[`, `]`, `~`.
     */
    name: DictionaryId;
    /** Optional description. */
    description?: string;
    /** Path to custom dictionary text file. */
    path: CustomDictionaryPath;
    /**
     * Defines the scope for when words will be added to the dictionary.
     * Scope values: `user`, `workspace`, `folder`.
     */
    scope?: CustomDictionaryScope | CustomDictionaryScope[];
    /**
     * When `true`, let's the spell checker know that words can be added to this dictionary.
     */
    addWords: boolean;
}
```

#### Project / Workspace Dictionary using VS Code Settings

**VS Code Settings**

```jsonc
"cSpell.customDictionaries": {
  "project-words": {
    "name": "project-words",
    "path": "${workspaceRoot}/project-words.txt",
    "description": "Words used in this project",
    "addWords": true
  },
  "medicalTerms": {
    "name": "medicalTerms",
    "path": "/Users/guest/projects/cSpell-WordLists/dictionaries/medicalterms-en.txt",
    "addWords": false // Do not add words to this dictionary
  },
  "companyTerms": {
    "name": "companyTerms",
    "path": "${workspaceFolder}/../company/terms.txt"
    // "addWords": true -- is implied
  },
  "custom": true, // Enable the `custom` dictionary
  "internal-terms": false // Disable the `internal-terms` dictionary
}
```

## FAQ

See: [FAQ](https://github.com/streetsidesoftware/vscode-spell-checker/blob/main/FAQ.md)

<!---
    These are at the bottom because the VSCode Marketplace leaves a bit space at the top

    cSpell:ignore jsja goededag alek wheerd behaviour tsmerge QQQQQ
    cSpell:disableCompoundWords
    cSpell:includeRegExp Everything
    cSpell:ignore hte variabele alinea
    cSpell:ignore mkdirp githubusercontent streetsidesoftware vsmarketplacebadge visualstudio lightbulb stringlength
    cSpell:ignore errormessage errornumber medicalterms acanthopterygious
    cSpell:words Verdana
    cSpell:locale en
-->

<!--- @@inject: ./static/footer.md --->

<br/>

---

<p align="center">Brought to you by <a href="https://streetsidesoftware.com" title="Street Side Software"><img width="16" alt="Street Side Software Logo" src="https://i.imgur.com/CyduuVY.png" /> Street Side Software</a></p>

<!--- @@inject-end: ./static/footer.md --->
