# Revisa las traducciones de los casos. Uso: python tools/casos-i18n-check.py [idioma ...]
import json,re,sys,os,glob
d=os.path.join(os.path.dirname(os.path.abspath(__file__)),'content','casos-i18n')
es=json.load(open(os.path.join(d,'_es.json'),encoding='utf-8'))
langs=sys.argv[1:] or [os.path.basename(f)[:-5] for f in glob.glob(d+'/*.json') if not os.path.basename(f).startswith('_')]
bad=0
for l in langs:
    try: t=json.load(open(f'{d}/{l}.json',encoding='utf-8'))
    except Exception as e: print(l,'ERROR',e); bad+=1; continue
    err=[]
    if len(t)!=len(es): err.append(f'{len(t)} textos, deben ser {len(es)}')
    else:
        for i,(a,b) in enumerate(zip(es,t)):
            if not isinstance(b,str) or not b.strip(): err.append(f'{i} vacío'); continue
            if len(re.findall(r'\{[^}]+\}',a))!=len(re.findall(r'\{[^}]+\}',b)): err.append(f'{i} llaves')
            if ('{0}' in a)!=('{0}' in b): err.append(f'{i} {{0}}')
            u=re.findall(r'\]\((http[^)]+)\)',a)
            if u and (re.findall(r'\]\((http[^)]+)\)',b)!=u or not b.startswith('[')): err.append(f'{i} link')
            if '·' in b and l!='ca': err.append(f'{i} usa ·')
            if len(a)>60 and b==a: err.append(f'{i} sin traducir')
    if err: print(l,err[:8]); bad+=1
print('revisados',len(langs),'con problemas',bad)
