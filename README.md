# Threadlist

A bilingual, browser-only name register rebuilt from [datakid/threaded-list](https://github.com/datakid/threaded-list) (Kashf, revision 382db2b). Open `index.html` directly or serve this directory over HTTP. No build or account required. No hosted URL has been configured here. The interface uses Google Fonts and Lucide from jsDelivr.

## Editing

With no saved list, the editor opens an editable sample. Choose More → New list for a blank sheet. Use More for Arabic/English, bulk group changes, duplicate removal and session history. Click a title, group, name, class or note to type. Enter adds a name and Tab advances. Drag group numbers and row handles or use the adjacent menus. Search with `/`.

Text mode uses `# Title`, `== Group`, `Name | Class | Note`, `---` for a break before the following group or entry, and `\|` for a literal pipe. Use JSON for full-fidelity backups. Import JSON, CSV or TXT with append, replace or merge by label. CSV carries group, name, class and note, not page settings.

## Layout

Threaded, Glass and Hand-drawn are the three themes. Page setup controls row ceiling, repeat title, source labels, illustration and monochrome printing. Leave the ceiling blank to paginate by measured height. Use Ctrl/Cmd+Enter or row/group menus for manual breaks. Fit to page temporarily ignores the ceiling and manual breaks and tries smaller sizes down to 50%; if necessary it returns to multiple pages. Use the browser print dialog for PDF, A4, no extra margins or headers. Phone layouts reflow for editing; printed pages use desktop dimensions.

## Storage and limitations

Autosaves the current document in localStorage `gov-index-v9`, reading `gov-index-v8` as fallback. Includes title, groups with labels, sources and entries (name, cls, note, src), breaks, language, theme and page settings. History is limited to 80 in-memory states. Data is not synced across sites, devices or browsers. To transfer data from another site, export JSON there and import it here. Print scaling and font availability vary by browser. Next verification: check long bilingual titles, page boundaries and PDF output in the target desktop and mobile browsers.
