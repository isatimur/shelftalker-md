# Product list

A shelf file is JSON or YAML with one object, or a CSV of products. The JSON Schema is in [../schema.json](../schema.json). Any unknown field is an error.

## The file

| Field | Required | Type | Limit | What it holds |
| --- | --- | --- | --- | --- |
| `products` | yes | list | 1 to 500 | The products. See below. |
| `shop` | no | text | 60 characters | The shop name, printed on the cards. |
| `currency` | no | text | | `EUR`, `GBP`, `USD`, `JPY` ... or `€` `£` `$` `¥`. Default: from the language. |
| `lang` | no | language tag | | Default `en`. Sets the printed words. `ar`, `he`, `fa`, `ur` run right to left. |
| `locale` | no | language tag | | Number format, such as `en-GB` or `de-DE`. Default: `lang`. |
| `theme` | no | `kraft` `chalk` `market` `minimal` `rustic` | | Default `kraft`. |
| `layout` | no | `talker` `tag-l` `tag-m` `tag-s` `strip` | | Default `talker`. |
| `paper` | no | `a4` or `letter` | | Default `a4`. |
| `per` | no | `base` or `100` | | Unit price per kg and L (`base`), or per 100 g and 100 ml. |
| `words` | no | object | | Override a printed word: `save` (with `{n}`), `was`, `now`, `pc`. |

## A product

| Field | Required | Type | Limit | What it holds |
| --- | --- | --- | --- | --- |
| `product` | yes | text | 80 characters | The name. |
| `price` | yes | number | | What the customer pays now. A plain number: `12.5`, not `£12.50`. |
| `was` | no | number | | The original price of a sale. It must not be lower than `price`. |
| `size` | no | text | 30 characters | `750 ml`, `75 cl`, `500 g`, `1.5 kg`, `6 x 33 cl`, `40枚`. Gives the unit price. |
| `unit_price` | no | text | 40 characters | Your own unit price text. It wins over the computed one. |
| `maker` | no | text | 60 characters | Author, producer or brand. |
| `origin` | no | text | 60 characters | Country, region, format or edition. |
| `note` | no | text | 220 characters | The staff note. Prints on the `talker` layout. Keep it under 140. |
| `by` | no | text | 40 characters | Who wrote the note. |
| `tags` | no | list or text | 4 tags of 24 characters | `staff pick`, `new`, `local`, `vegan`, `organic`, `vegetarian`, `gluten free`, `limited`, `sale` print in the page language. Any other tag prints as written. |
| `copies` | no | whole number | 1 to 100 | How many cards of this product. Default 1. |

## What each layout prints

| Layout | Size | Per A4 | Per Letter | Prints |
| --- | --- | --- | --- | --- |
| `talker` | 90 x 120 mm | 4 | 4 | Everything: tags, maker, name, size, origin, note, prices, unit price, shop. |
| `tag-l` | 60 x 85 mm | 9 | 9 | Tags, maker, name, size, origin, prices, unit price, shop. |
| `tag-m` | 45 x 60 mm | 16 | 16 | One tag, name, size, prices, unit price. |
| `tag-s` | 30 x 40 mm | 36 | 36 | Name and price (and the old price). |
| `strip` | 95 x 25 mm | 22 | 20 | Name, one tag, prices and unit price. |

## Unit price

With a `size`, the unit price is the price divided by the amount: per kg for weights, per L for volumes, per m for lengths and per piece for counts of two or more. With `per: 100` it is per 100 g and per 100 ml. Sizes in `cl`, `dl`, `oz`, `lb` and `fl oz` convert to the metric base.

## CSV

The first row names the columns: `product`, `price`, `was`, `size`, `unit_price`, `maker`, `origin`, `note`, `by`, `tags`, `copies`. Also accepted: `name`, `now`, `author`, `producer`, `brand`, `country`, `region`, `blurb`, `staff`. Put several tags in one cell with `;` or `|`. Lines at the top that start with `#` set file fields: `# shop: Moss Lane`.

## Validation

`validate` stops on an error and prints every one:

- a product with no price;
- a price that is not a number;
- a sale price higher than the original;
- an unknown field, theme, layout or paper, or a text over its limit.

It only warns about a size that is not a measure, a note over 140 characters, a name that repeats, and a `was` equal to `price`.

## Example

```json
{
  "shop": "Lantern & Quill Books",
  "currency": "GBP",
  "lang": "en",
  "theme": "kraft",
  "products": [
    {
      "product": "Nine Winters at Harrow Light",
      "maker": "Rurik Dunmore",
      "origin": "Hardback · 288 pages",
      "price": 16.5,
      "note": "Quiet, salty and kind. Read it with a flask of tea.",
      "by": "Jonah",
      "tags": ["new", "staff pick"]
    }
  ]
}
```
