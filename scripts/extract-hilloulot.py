"""Export the Hilloulotes worksheet using xlrd (pip install xlrd)."""
import json, xlrd
s = xlrd.open_workbook('zmanim-PARIS.xls').sheet_by_name('Hilloulotes')
out = []
for start, end, months in [(1,53,[7,8,9,1,2,3]), (54,105,[10,11,12,4,5,6])]:
    for r in range(start,end):
        for idx, month in enumerate(months):
            col = idx*4
            day, name = s.cell_value(r,col), s.cell_value(r,col+2)
            if idx == 2 and start == 54 and r > 58: month = 13
            if isinstance(day,(int,float)) and day and isinstance(name,str) and name:
                out.append({'month':month,'day':int(day),'name':name})
with open('src/hilloulot.json','w',encoding='utf-8') as f: json.dump(out,f,ensure_ascii=False,indent=2)
print(len(out), 'entrées exportées')
