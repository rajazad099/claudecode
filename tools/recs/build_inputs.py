"""Build recs.py inputs (cat.tsv, vel30.txt) from Shopify Admin API exports.

Usage: python3 build_inputs.py <workdir> <products_page.json>... [--vel <velocity.json>]

products_page.json: saved result of
  products(first:100, query:"status:active") { nodes { id title totalInventory
    priceRangeV2 { minVariantPrice { amount } } collections(first:30) { nodes { handle } } } }
velocity.json: saved result containing shopifyqlQuery rows of
  FROM sales SHOW net_items_sold GROUP BY product_id SINCE -30d UNTIL today
(any key path; every {product_id, net_items_sold} row found is used).

Style and face-size tags come straight from the store's collections, so new products are tagged
automatically once they are in the right collections.
"""
import json
import re
import sys

COLLECTION_TAGS = {
    'rectangular-sunglasses': ['rect'], 'oval-sunglasses': ['oval'], 'round-sunglasses': ['round'],
    'oversized-sunglasses': ['over'], 'wraparound-sunglasses': ['wrap'], 'rimless': ['rimless'],
    'techno': ['techno'], 'vintage': ['vintage'], 'geometric': ['geo'], 'cat-eye-glasses': ['cat'],
    'luxe-collection': ['luxe'], 'slim-metal-sunglasses': ['slim'], 'aviator-sunglasses': ['aviator'],
    'sports-sunglasses': ['sport'], 'polarised-sport-shields': ['sport'],
    'rimless-oval-sunglasses': ['rimless', 'oval'], 'vintage-aviators': ['aviator', 'vintage'],
    'small-face-types': ['s'], 'medium-face-type': ['m'], 'large-face-types': ['l'],
    'bestsellers': ['b'], 'sale': ['sale'],
}
ACCESSORIES = {'8402207015052'}  # Vault travel case


def main(argv):
    workdir, rest = argv[0], argv[1:]
    vel_files = []
    if '--vel' in rest:
        i = rest.index('--vel')
        vel_files, rest = rest[i + 1:], rest[:i]
    rows = []
    for f in rest:
        for n in json.load(open(f))['data']['products']['nodes']:
            pid = n['id'].rsplit('/', 1)[1]
            title = n['title'].strip()
            tags = []
            for c in n['collections']['nodes']:
                for t in COLLECTION_TAGS.get(c['handle'], []):
                    if t not in tags:
                        tags.append(t)
            if pid in ACCESSORIES:
                tags = ['acc']
            m = re.match(r'\[\s*([^\]]+?)\s*\]\s*(.*)', title)
            model = m.group(1).strip() if m else title
            colour = ''
            if ' : ' in title:
                colour = title.split(' : ')[-1].strip()
            elif m and ' - ' in title:
                colour = title.split(' - ')[-1].strip()
            name = (model + (' : ' + colour if colour else '')).replace('\t', ' ')
            price = float(n['priceRangeV2']['minVariantPrice']['amount'])
            inv = max(n['totalInventory'] or 0, 0)
            rows.append([pid, name, str(inv), str(int(round(price))), ','.join(tags) or 'none'])
    with open(f'{workdir}/cat.tsv', 'w') as out:
        out.writelines('\t'.join(r) + '\n' for r in rows)

    vel = {}

    def walk(x):
        if isinstance(x, dict):
            if 'product_id' in x and 'net_items_sold' in x and x['product_id']:
                vel[x['product_id']] = max(vel.get(x['product_id'], 0), int(float(x['net_items_sold'])))
            for v in x.values():
                walk(v)
        elif isinstance(x, list):
            for v in x:
                walk(v)
    for f in vel_files:
        walk(json.load(open(f)))
    with open(f'{workdir}/vel30.txt', 'w') as out:
        out.writelines(f'{k} {v}\n' for k, v in vel.items())
    print(f'cat.tsv: {len(rows)} products; vel30.txt: {len(vel)} products with sales')


if __name__ == '__main__':
    main(sys.argv[1:])
