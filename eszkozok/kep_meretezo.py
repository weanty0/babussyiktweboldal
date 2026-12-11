#!/usr/bin/env python3
# Képméretező a csapatnak: egy letöltött fotóból elkészíti az oldalhoz szükséges két JPG-t.
#
# Használat (a repó gyökeréből):
#   python3 eszkozok/kep_meretezo.py letoltott_foto.jpg olasz-ebed
#
# Mit csinál:
#   - középre vágja 4:3 arányra (az étel maradjon a kép közepén),
#   - elkészíti az images/olasz-ebed.jpg (1600 × 1200) és az
#     images/kicsi/olasz-ebed.jpg (800 × 600, a kártyákhoz) fájlt,
#     úgy, hogy mindkettő 300 KB alatt maradjon,
#   - NEM nagyít: ha az eredeti 1600 px-nél keskenyebb (vágás után),
#     hibát ír, és ilyenkor jobb, nagyobb fotót kell keresni,
#   - kiírja, mit kell a js/receptek.js FELTOLTOTT_KEPEK listájába írni.
#
# Kell hozzá: Python 3 és a Pillow csomag (pip install Pillow).
# Ez nem része a weboldalnak, az oldal futtatásához nem kell.
import os
import sys

try:
    from PIL import Image, ImageOps
except ImportError:
    sys.exit("Hiányzik a Pillow csomag. Telepítés: pip install Pillow")

MERETEK = [("images", 1600, 1200), ("images/kicsi", 800, 600)]
MAX_BAJT = 300 * 1024


def main():
    if len(sys.argv) != 3:
        sys.exit("Használat: python3 eszkozok/kep_meretezo.py <letöltött_kép> <név, pl. olasz-ebed vagy magyar>")
    forras, nev = sys.argv[1], sys.argv[2].strip().lower()
    if not nev.replace("-", "").isalnum() or not nev.isascii():
        sys.exit("A név csak ékezet nélküli kisbetű, szám és kötőjel lehet (pl. olasz-ebed vagy magyar).")
    gyoker = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

    kep = ImageOps.exif_transpose(Image.open(forras)).convert("RGB")
    w, h = kep.size
    # Középre vágás 4:3 arányra
    if w / h > 4 / 3:
        uj_w = round(h * 4 / 3)
        bal = (w - uj_w) // 2
        kep = kep.crop((bal, 0, bal + uj_w, h))
    else:
        uj_h = round(w * 3 / 4)
        fent = (h - uj_h) // 2
        kep = kep.crop((0, fent, w, fent + uj_h))
    if kep.size[0] < 1600:
        sys.exit(f"Túl kicsi kép: vágás után {kep.size[0]} × {kep.size[1]} px. Legalább 1600 × 1200 kell, nagyítani nem szabad.")

    for mappa, cw, ch in MERETEK:
        os.makedirs(os.path.join(gyoker, mappa), exist_ok=True)
        cel = os.path.join(gyoker, mappa, nev + ".jpg")
        kisebb = kep.resize((cw, ch), Image.LANCZOS)
        for minoseg in range(86, 49, -4):
            kisebb.save(cel, "JPEG", quality=minoseg, optimize=True, progressive=True)
            if os.path.getsize(cel) <= MAX_BAJT:
                break
        print(f"Kész: {mappa}/{nev}.jpg ({cw} × {ch}, {os.path.getsize(cel) // 1024} KB, minőség {minoseg})")

    print("\nÍrd be a js/receptek.js FELTOLTOTT_KEPEK listájába ezt a két sort:")
    print(f'  "{nev}.jpg",')
    print(f'  "kicsi/{nev}.jpg",')
    print("…és az images/KEPEK.md táblázatba a szerzőt, a forrás URL-jét és a licencet.")


if __name__ == "__main__":
    main()
