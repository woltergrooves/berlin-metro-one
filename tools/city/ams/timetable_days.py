import polars as pl, pickle, collections
D='/home/claude/ams/gt/'; R=pl.read_csv(D+'routes.txt',infer_schema_length=0); print(R.columns); A=pl.read_csv(D+'agency.txt',infer_schema_length=0); print(A.filter(pl.col('agency_name').is_in(['GVB','NS']))['agency_id'].to_list())
R=R.filter(pl.col('agency_id').is_in(['GVB','IFF:NS','NS'])); print(R.group_by('agency_id','route_type').len())
X=pl.read_csv(D+'calendar_dates.txt',infer_schema_length=0); days={'w':'20270112','f':'20270115','a':'20270116','o':'20270117'}
SV={k:set(X.filter((pl.col('date')==d)&(pl.col('exception_type')=='1'))['service_id']) for k,d in days.items()}; print({k:len(v) for k,v in SV.items()}, X['date'].max())
R=R.filter(pl.col('route_type').is_in(['0','1','2']))
T=pl.read_csv(D+'trips.txt',infer_schema_length=0).join(R.select('route_id','route_short_name','route_type','agency_id'),on='route_id').filter(pl.col('service_id').is_in(list(set.union(*SV.values())))); print(len(T))
ST=pl.scan_csv(D+'stop_times.txt',infer_schema_length=0).select('trip_id','stop_id',pl.col('stop_sequence').cast(pl.Int32),'arrival_time','departure_time').join(T.select('trip_id').lazy(),on='trip_id',how='semi').collect().sort('trip_id','stop_sequence')
sec=lambda c:(pl.col(c).str.split(':').list.get(0).cast(pl.Int32)*3600+pl.col(c).str.split(':').list.get(1).cast(pl.Int32)*60+pl.col(c).str.split(':').list.get(2).cast(pl.Int32)).alias(c)
ST=ST.with_columns(sec('arrival_time'),sec('departure_time')); P=pl.read_csv(D+'stops.txt',infer_schema_length=0).select('stop_id','stop_name','stop_lat','stop_lon')
G=ST.group_by('trip_id',maintain_order=True).agg('stop_id','arrival_time','departure_time').join(T.select('trip_id','service_id','route_short_name','route_type','agency_id','trip_headsign'),on='trip_id')
stops={r[0]:r[1:] for r in P.join(ST.select('stop_id').unique(),on='stop_id').rows()}
pickle.dump((G.rows(named=True),stops,{k:list(v) for k,v in SV.items()}),open('/home/claude/ams/gt.pkl','wb')); print(len(G)); print(G.group_by('agency_id','route_type','route_short_name').len().sort('len',descending=True).head(40).rows())
