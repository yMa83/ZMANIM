"""Convert the supplied Hebrew list to app data; fail on unknown or ambiguous lines."""
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
text = (root / 'data/hilloulot-source.txt').read_text(encoding='utf-8')
# Two lines in the source contain consecutive entries without a line break.
text = text.replace('תשע"בד. רבי יוסף דוייטש', 'תשע"ב\nד. רבי יוסף דוייטש')
text = text.replace('תשע"אכ. רבי עמרם יצחק זקס', 'תשע"א\nכ. רבי עמרם יצחק זקס')
months = {'תשרי':7,'חשון':8,'כסלו':9,'טבת':10,'שבט':11,'אדר':13,
          'ניסן':1,'אייר':2,'סיון':3,'תמוז':4,'אב':5,'אלול':6}
letters = dict(zip('אבגדהוזחט',range(1,10))) | {'י':10,'כ':20,'ל':30}
entries, seen = [], set()
month = day = None
inferred = {'רבי מנחם אליעזר לוי, מח"ס יעיר קינו': (10, 13),
            'רבי גדליה חיון ראש מקובלי בית אל': (5, 5)}
for line_no, line in enumerate(text.splitlines(), 1):
    line = line.strip()
    if not line: continue
    if line in months:
        month = months[line]; day = None; continue
    # One explicit Adar II entry lacks the normal period after the day.
    line = line.replace("כד אדר ב' הרב", "כד. אדר ב' הרב")
    match = re.match(r'^([א-ת]{1,2})\s*\.\s*(.+)$', line)
    is_inferred = False
    if match:
        if month is None or any(c not in letters for c in match[1]):
            raise ValueError(f'Invalid date at line {line_no}: {line}')
        day = sum(letters[c] for c in match[1])
        name = match[2].strip()
    elif line in inferred and inferred[line] == (month, day):
        name = line
        is_inferred = True
    else:
        raise ValueError(f'Unparsed line {line_no}: {line}')
    if not 1 <= day <= 30: raise ValueError(f'Invalid day at line {line_no}')
    entry_month = 12 if month == 13 and re.search(r"אדר\s+א['׳]", name) else month
    entry = {'month': entry_month, 'day': day, 'name': name}
    if is_inferred: entry['inferred'] = True
    key = (entry_month, day, name)
    if key not in seen:
        entries.append(entry); seen.add(key)
(root / 'src/hilloulot-added.json').write_text(json.dumps(entries, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
print(f'{len(entries)} unique entries imported; {sum(e.get("inferred", False) for e in entries)} dates inferred')
