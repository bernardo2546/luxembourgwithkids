import sys,os,pyarrow.dataset as ds,pyarrow.fs as fs,pyarrow.compute as pc,pyarrow.parquet as pq,time
from urllib.parse import urlparse
p=urlparse(os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy'))
s3=fs.S3FileSystem(anonymous=True,region='us-west-2',proxy_options={'scheme':'http','host':p.hostname,'port':p.port,'username':p.username,'password':p.password} if p.username else f"http://{p.hostname}:{p.port}",tls_ca_file_path=os.path.expanduser('~/.ccr/ca-bundle.crt'))
name,B,classes=sys.argv[1],[float(x) for x in sys.argv[2].split(',')],sys.argv[3].split(',')
d=ds.dataset('overturemaps-us-west-2/release/2026-11-18.0/theme=transportation/type=segment/',filesystem=s3,format='parquet')
print(d.schema.names)
f=(pc.field('bbox','xmin')<B[2])&(pc.field('bbox','xmax')>B[0])&(pc.field('bbox','ymin')<B[3])&(pc.field('bbox','ymax')>B[1])&(pc.field('subtype')=='road')&pc.field('class').isin(classes)
t0=time.time()
tb=d.to_table(columns=['id','class','subclass','connectors','speed_limits','access_restrictions','road_flags','geometry'],filter=f)
pq.write_table(tb,f'/tmp/ov/{name}.parquet');print(name,tb.num_rows,round(time.time()-t0),'s')
