# Zine JSON

One zine is one JSON object. The JSON Schema is in [../schema.json](../schema.json).

## The zine

| Field | Required | Type | Limit | What it holds |
| --- | --- | --- | --- | --- |
| `title` | yes | text | 80 characters | The name of the zine. It is the page title; put it on the cover as a heading too. |
| `pages` | yes | list of pages | exactly 8 or 16 | Page 1 is the front cover, the last page the back cover. |
| `author` | no | text | 80 characters | A person or a group. Prints at the top of the cover. |
| `issue` | no | text | 40 characters | Such as "Issue #4" or "Mapa n.º 1". Prints at the top of the cover. |
| `theme` | no | `punk`, `riso`, `comic`, `chapbook`, `field` | | Default `riso`. See [themes.md](themes.md). |
| `paper` | no | `a4` or `letter` | | Default `a4`. The sheet prints landscape. |
| `layout` | no | `mini` or `booklet` | | Default `mini` for 8 pages, `booklet` for 16. `mini` needs exactly 8 pages. |
| `lang` | no | language tag | | Default `en`. `ar`, `he`, `fa` and `ur` read right to left and mirror the sheet. |
| `$schema` | no | URL | | Lets editors check the file. |

Any other field is an error.

## A page

| Field | Required | Type | What it does |
| --- | --- | --- | --- |
| `blocks` | yes | 1 to 8 blocks | The content, top to bottom. |
| `align` | no | `top`, `center`, `bottom` | Where the blocks sit. Default `top`. |
| `invert` | no | true or false | Light text on the theme's dark colour. Good for one strong page. |

## Blocks

| `type` | Fields | Limits |
| --- | --- | --- |
| `heading` | `text` (required), `level`: 1 for the cover title, 2 (default) for a page heading | 90 characters |
| `text` | `text` (required). A blank line starts a paragraph; a single newline keeps a line break, so poems keep their lines. | 700 characters |
| `list` | `items` (required), `ordered`: true for numbers | 1 to 10 items, 160 characters each |
| `quote` | `text` (required), `by` | 320 and 80 characters |
| `image` | `src` (required), `alt`, `caption`, `fit`: `contain` (default) or `cover`, `tilt` | `src` must start with `https://` or `data:image/` |
| `shape` | `shape` (required), `size`: `s`, `m` (default), `l`, `color`: `accent` (default), `ink`, `second`, `text`, `tilt` | `text` 24 characters |

`tilt` is a number of degrees from -20 to 20.

Shapes: `circle`, `star`, `burst`, `arrow`, `heart`, `sun`, `moon`, `bolt`, `drop`, `leaf`, `flower`, `wave`, `wheel`, `pin`, `note`, `eye`, `scissors`, `spiral`. They take their colours from the theme.

## Rules

- All text is escaped. HTML in the text shows as text; it never runs.
- An image from the web prints only while you are online. A `data:` URI works offline. An SVG data URI is a good way to add a small drawing or map.
- About 420 characters fill a mini page. Over that, `validate` warns and the text shrinks to fit.

## Example

```json
{
  "title": "Pond Detectives",
  "author": "Hazel Lane Nature Club",
  "issue": "Field book 3",
  "theme": "field",
  "paper": "a4",
  "lang": "en",
  "pages": [
    { "blocks": [{ "type": "heading", "level": 1, "text": "Pond Detectives" }, { "type": "shape", "shape": "leaf", "size": "l" }] },
    { "blocks": [{ "type": "heading", "text": "Before you go" }, { "type": "list", "items": ["Bring a grown-up.", "Wear boots you can get muddy."] }] },
    { "blocks": [{ "type": "heading", "text": "How to pond dip" }, { "type": "list", "ordered": true, "items": ["Fill the tray with pond water.", "Sweep the net slowly."] }] },
    { "blocks": [{ "type": "heading", "text": "Spot it!" }, { "type": "list", "items": ["Pond skater", "Water boatman"] }] },
    { "blocks": [{ "type": "quote", "text": "Draw the strangest creature you found.", "by": "Specimen no. 1" }] },
    { "invert": true, "blocks": [{ "type": "heading", "text": "Did you know?" }, { "type": "text", "text": "A dragonfly spends most of its life under water as a nymph." }] },
    { "blocks": [{ "type": "heading", "text": "My pond day" }, { "type": "text", "text": "Date: ________" }] },
    { "align": "bottom", "blocks": [{ "type": "text", "text": "Leave every creature where you found it." }] }
  ]
}
```
