import polars as pl, json, pickle, re, collections, datetime
D='/home/claude/work/gtfs/x/'; L=json.load(open('/home/claude/repo/public/assets/city/lines.json')); refs={l['r'] for l in L}|{'S42','S45','S46','S9','S85','S8'}
R=pl.read_csv(D+'routes.txt',infer_schema_length=0).filter(pl.col('agency_id').is_in(['1','796'])&pl.col('route_short_name').is_in(list(refs))); print(R.group_by('route_type').len())
days={'w':'20270210','f':'20270212','a':'20270206','o':'20270207'}
C=pl.read_csv(D+'calendar.txt',infer_schema_length=0); X=pl.read_csv(D+'calendar_dates.txt',infer_schema_length=0)
SV={}
for k,d in days.items():
    wd=datetime.datetime.strptime(d,'%Y%m%d').strftime('%A').lower(); s=set(C.filter((pl.col(wd)=='1')&(pl.col('start_date')<=d)&(pl.col('end_date')>=d))['service_id']); x=X.filter(pl.col('date')==d); s|=set(x.filter(pl.col('exception_type')=='1')['service_id']); s-=set(x.filter(pl.col('exception_type')=='2')['service_id']); SV[k]=s; print(k,wd,len(s))
T=pl.read_csv(D+'trips.txt',infer_schema_length=0).join(R.select('route_id','route_short_name','route_type'),on='route_id'); T=T.filter(pl.col('service_id').is_in(list(set.union(*SV.values()))))
print(len(T))
ST=pl.scan_csv(D+'stop_times.txt',infer_schema_length=0).select('trip_id','stop_id',pl.col('stop_sequence').cast(pl.Int32),'arrival_time','departure_time').join(T.select('trip_id').lazy(),on='trip_id',how='semi').collect().sort('trip_id','stop_sequence')
sec=lambda c: (pl.col(c).str.split(':').list.get(0).cast(pl.Int32)*3600+pl.col(c).str.split(':').list.get(1).cast(pl.Int32)*60+pl.col(c).str.split(':').list.get(2).cast(pl.Int32)).alias(c)
ST=ST.with_columns(sec('arrival_time'),sec('departure_time')); P=pl.read_csv(D+'stops.txt',infer_schema_length=0).select('stop_id','stop_name','stop_lat','stop_lon')
S=ST.join(P,on='stop_id'); print(len(ST),len(S)); G=ST.group_by('trip_id',maintain_order=True).agg('stop_id','arrival_time','departure_time'); G=G.join(T.select('trip_id','service_id','route_short_name','route_type','trip_headsign','direction_id'),on='trip_id')
stops={r[0]:r[1:] for r in P.join(ST.select('stop_id').unique(),on='stop_id').rows()}
pickle.dump((G.rows(named=True),stops,{k:list(v) for k,v in SV.items()}),open('/home/claude/work/gt.pkl','wb')); print(len(G))
for r in ('U8','U1','U2','S41','S5','M10','100'):
    g=G.filter(pl.col('route_short_name')==r); print(r, g['route_type'].unique().to_list(), {k:len(g.filter(pl.col('service_id').is_in(list(v)))) for k,v in SV.items()})
g=G.filter(pl.col('route_short_name')=='U8').rows(named=True)[5]; print([(stops[a][0],b,c) for a,b,c in zip(g['stop_id'],g['arrival_time'],g['departure_time'])])
