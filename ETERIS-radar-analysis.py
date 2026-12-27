import csv, datetime as dt, pathlib, numpy as np, matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.colors import Normalize
from matplotlib.dates import DateFormatter
import argparse
cli=argparse.ArgumentParser()
cli.add_argument('input',type=pathlib.Path,help='Directory containing the eight daily VPTS CSVs')
cli.add_argument('output',type=pathlib.Path,help='Output directory')
args=cli.parse_args()
p=args.input; out=args.output; out.mkdir(parents=True,exist_ok=True)
dates=[('20260915','20260916'),('20261001','20261002')]
radars=[('ltvil','Vilnius'),('ltlau','Laukuva')]
panels=[]; stats=[]
for r,name in radars:
 for first,second in dates:
  start=dt.datetime.strptime(first,'%Y%m%d').replace(hour=18,tzinfo=dt.timezone.utc)
  end=start+dt.timedelta(hours=10)
  ar=np.full((9,40),np.nan)
  for day in (first,second):
   with open(p/f'{r}_{day}.csv') as f:
    for row in csv.DictReader(f):
     t=dt.datetime.fromisoformat(row['datetime'].replace('Z','+00:00'))
     h=int(row['height'])
     if not start<=t<end or h not in range(200,2000,200) or row['gap'].upper()!='FALSE' or not row['dens']: continue
     v=float(row['dens'])
     if not np.isfinite(v) or v<0: continue
     idx=int((t-start).total_seconds()//900)
     ar[h//200-1,idx]=v
  panels.append((name,start,ar)); finite=ar[np.isfinite(ar)]
  stats.append([name, start.date().isoformat(), len(finite), ar.size, len(finite)/ar.size, float(np.median(finite)) if len(finite) else None, float(np.max(finite)) if len(finite) else None])
mx=max(np.nanpercentile(a,99) for _,_,a in panels)
fig,axs=plt.subplots(2,2,figsize=(11,6.6),sharex=True,sharey=True)
cmap=plt.colormaps['viridis'].copy(); cmap.set_bad('#DDDFE2')
for ax,(name,start,ar) in zip(axs.flat,panels):
 im=ax.imshow(np.ma.masked_invalid(ar),aspect='auto',origin='lower',extent=(0,10,200,2000),cmap=cmap,norm=Normalize(0,mx,clip=True),interpolation='nearest')
 ax.set_title(f'{name}  |  {start:%d %b %Y}',loc='left',fontweight='bold',fontsize=12)
 ax.set_xticks([0,2,4,6,8,10],['18:00','20:00','22:00','00:00','02:00','04:00'])
 ax.set_yticks([200,400,800,1200,1600,2000])
for ax in axs[:,0]: ax.set_ylabel('Altitude bin, m ASL')
for ax in axs[1,:]: ax.set_xlabel('Time (UTC)')
fig.subplots_adjust(left=.085,right=.86,bottom=.18,top=.81,hspace=.28,wspace=.15)
cax=fig.add_axes([.88,.18,.018,.63]); cb=fig.colorbar(im,cax=cax,extend='max'); cb.set_label('Estimated biological target density\n(animals/km³)')
fig.text(.085,.96,'ETERIS  /  Existing regional observations',fontsize=19,weight='bold')
fig.text(.085,.90,'Two nights, two radars — archived BALTRAD/Aloft observations; not Kaunas flight paths',fontsize=11)
fig.text(.085,.075,'Grey = missing or gap-flagged. Common scale clipped at the highest panel 99th percentile.',fontsize=9)
fig.text(.085,.045,'Source: Aloft daily VPTS CSV; 15-minute slots, 200 m bins. Unvalidated radar-derived data.',fontsize=9)
fig.savefig(out/'ETERIS-regional-radar-evidence.png',dpi=180,facecolor='white')
with open(out/'ETERIS-regional-radar-summary.csv','w') as f:
 w=csv.writer(f);w.writerow(['radar','night_utc','valid_cells','possible_cells','valid_fraction','median_valid_density','max_valid_density']);w.writerows(stats)
print(stats, 'common max',mx)
