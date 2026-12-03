"""Set draw weights in cards.js.  usage: python setw.py id=weight [id=weight ...]"""
import os, re, sys

path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "cards.js")
src = open(path, encoding="utf8").read()
for arg in sys.argv[1:]:
    card, weight = arg.split("=")
    pattern = re.compile(r'(\{ id: "' + re.escape(card) + r'",[^\n]*?weight: )(\d+)')
    src, n = pattern.subn(lambda m: m.group(1) + weight, src)
    if n != 1:
        sys.exit(f"card not found (or found twice): {card}")
open(path, "w", encoding="utf8", newline="").write(src)
print("updated", ", ".join(sys.argv[1:]))
