"""Dana Island installer. Uses only Python's standard library and local system utilities."""
import argparse
import contextlib
import fcntl
import ipaddress
import json
import os
from pathlib import Path
import re
import shutil
import socket
import subprocess as sp
import sys
import tempfile
import time

SRC = Path(__file__).resolve().parent
APP = Path('/opt/dana-island')
BACKUPS = Path('/var/backups/dana-island')
CONFIG = Path('/etc/caddy/Caddyfile')
STATE = APP / '.managed.json'
START, END = '# BEGIN DANA ISLAND', '# END DANA ISLAND'
PORT = 8766
ALIAS = 'dana-island-web'
BUNDLE = 'dana-island-https'
FILES = ('app.mjs', 'database.mjs', 'schema.sql', 'server', 'static', 'Dockerfile', '.dockerignore',
         'compose.yaml', 'README.md', 'README_FA.html', 'backup.sh')
DC = ['docker', 'compose', '-p', 'dana-island', '-f', 'compose.yaml', '-f', 'compose.override.yaml']

def need(ok, message):
    if not ok:
        raise RuntimeError(message)

def run(*args, capture=False, cwd=None):
    result = sp.run(args, check=True, stdout=sp.PIPE if capture else None, text=True, cwd=cwd)
    return result.stdout.strip() if capture else ''

def works(*args):
    return bool(shutil.which(args[0])) and sp.run(args, stdout=sp.DEVNULL, stderr=sp.DEVNULL).returncode == 0

def hostname(value):
    name = value.strip().lower().removesuffix('.')
    labels = name.split('.')
    need(len(name) <= 253 and len(labels) >= 2 and
         all(re.fullmatch(r'[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?', x) for x in labels)
         and not labels[-1].isdigit() and labels[-1] not in ('local','localhost','test','invalid','internal','example','home','lan'),
         'Enter a public domain name without a protocol, port or path.')
    return name

def addresses(domain):
    rows = socket.getaddrinfo(domain, 443, type=socket.SOCK_STREAM)
    ips = sorted({x[4][0] for x in rows})
    need(ips and all(ipaddress.ip_address(x).is_global and not ipaddress.ip_address(x).is_multicast for x in ips),
         'DNS must point to a public address. Check the A and AAAA records.')
    return ips

def install_engine():
    if not shutil.which('docker'):
        need(not any(works('dpkg-query', '-W', name) for name in ['containerd', 'podman-docker', 'runc']),
             'Existing container runtime detected. Install Docker Engine and Compose without displacing other workloads, then retry.')
        print('Installing Docker Engine and Compose from the Docker Ubuntu repository ...', flush=True)
        ring = Path('/etc/apt/keyrings')
        ring.mkdir(exist_ok=True, mode=0o755)
        apt = Path('/etc/apt/sources.list.d/dana-docker.sources')
        files = [Path('/etc/apt/sources.list'), *apt.parent.glob('*.list'), *apt.parent.glob('*.sources')]
        if not any(f.is_file() and 'download.docker.com/linux/ubuntu' in f.read_text(errors='replace') for f in files):
            key = ring / 'dana-docker.asc'
            run('curl','-fsSL','--retry','3','https://download.docker.com/linux/ubuntu/gpg','-o',str(key))
            key.chmod(0o644)
            arch = run('dpkg','--print-architecture',capture=True)
            codename = run('sh','-c','. /etc/os-release && echo "$VERSION_CODENAME"',capture=True)
            apt.write_text('Types: deb\nURIs: https://download.docker.com/linux/ubuntu\nSuites: '+codename+
                           '\nComponents: stable\nArchitectures: '+arch+'\nSigned-By: '+str(key)+'\n')
            apt.chmod(0o644)
        run('apt-get','update')
        run('apt-get','install','-y','--no-install-recommends','docker-ce','docker-ce-cli','containerd.io',
            'docker-buildx-plugin','docker-compose-plugin')
        run('systemctl','enable','--now','docker')
    if not works('docker','info'):
        run('systemctl','start','docker')
    need(works('docker','info'),'Docker daemon is unavailable.')
    if not works('docker','compose','version'):
        run('apt-get','update')
        package = 'docker-compose-v2' if works('dpkg-query','-W','docker.io') else 'docker-compose-plugin'
        run('apt-get','install','-y','--no-install-recommends',package)
    need(works('docker','compose','version') and '--wait-timeout' in run('docker','compose','up','--help',capture=True),
         'Update the Docker Compose plugin to a version with --wait-timeout.')

def listening(port):
    for family,addr in [(socket.AF_INET,'0.0.0.0'),(socket.AF_INET6,'::')]:
        try:
            with socket.socket(family, socket.SOCK_STREAM) as s:
                if family==socket.AF_INET6:
                    s.setsockopt(socket.IPPROTO_IPV6, socket.IPV6_V6ONLY, 1)
                s.bind((addr,port))
        except OSError as err:
            if err.errno in (97,99): continue
            return True
    return False

def inspect_containers():
    # Report only the ports, mounts, networks and two Compose labels needed here.
    fmt = '{{json .Name}} {{json .NetworkSettings.Ports}} {{json .Mounts}} {{json .NetworkSettings.Networks}} {{json .HostConfig.NetworkMode}} {{json (index .Config.Labels "com.docker.compose.project")}} {{json (index .Config.Labels "com.docker.compose.service")}}'
    ids = run('docker','ps','-q',capture=True).split()
    if not ids: return []
    raw = run('docker','inspect','--format','['+fmt.replace('}} {{','}},{{')+']',*ids,capture=True)
    found=[]
    for line in raw.splitlines():
        name, ports, mounts, nets, mode, project, service = json.loads(line)
        bound={int(b['HostPort']) for key,rows in (ports or {}).items() if key.endswith('/tcp') for b in (rows or [])}
        found.append(dict(name=name.lstrip('/'),ports=bound,mounts=mounts,nets=nets or {},mode=mode,project=project,service=service))
    return found

def is_dana(container, service):
    return container['project']=='dana-island' and container['service']==service

def proxy_mode(containers, host, busy, previous):
    owners = [c for c in containers if c['ports'] & {80,443}]
    if host:
        need(not owners, 'Conflicting host and container proxies. No configuration changed.')
        return 'system',None
    if len(owners)==1:
        c=owners[0]
        if is_dana(c,'https') and previous=='bundle' and c['name']==BUNDLE: return 'bundle',None
        need({80,443}.issubset(c['ports']),'One proxy must own both TCP ports 80 and 443.')
        return 'docker',c
    need(not owners and not busy,'Ports 80 or 443 are busy. An unknown web server was left untouched.')
    return 'bundle',None

def container_config(c):
    binds={m['Destination']:Path(m['Source']) for m in c['mounts'] if m['Type']=='bind'}
    volumes={m['Destination'] for m in c['mounts'] if m['Type'] in ('bind','volume') and m.get('RW')}
    need('/data' in volumes,'Caddy needs a persistent writable /data volume. Configure it before retrying.')
    path = binds.get(str(CONFIG))
    if not path and '/etc/caddy' in binds: path=binds['/etc/caddy']/'Caddyfile'
    need(path and path.is_absolute(),'Docker Caddy must bind-mount its standard Caddyfile from this server.')
    networks=sorted(n for n in c['nets'] if n not in ('host','none','bridge','dana_island_net') and re.fullmatch('[a-zA-Z0-9][a-zA-Z0-9_.-]*',n))
    need(networks,'Docker Caddy requires a user-defined network.')
    return path,networks[0]

def site(domain, target):
    return f'{domain} {{\n    encode zstd gzip\n    reverse_proxy {target}\n}}\n'

def patch(original, domain, target):
    block=START+'\n'+site(domain,target)+END+'\n'
    need(original.count(START)==original.count(END) and original.count(START)<=1,'Unexpected Caddy markers. Inspect Caddyfile.')
    rest=original
    if START in original:
        a,b=original.index(START),original.index(END)
        need(a<b and original[a:b].startswith(START+'\n'+domain+' {') and
             original[a:b] in [START+'\n'+site(domain,t) for t in (ALIAS+':8000',f'127.0.0.1:{PORT}')],
             'The managed block has been edited. Review the existing Caddyfile first.')
        rest=original[:a]+original[b+len(END):].removeprefix('\n')
    body='\n'.join(line.split('#',1)[0] for line in rest.splitlines())
    need(not re.search(r'(?<![\w.-])'+re.escape(domain)+r'(?![\w.-])',body,re.I),
         'Domain already exists in Caddy. Choose an unused subdomain.')
    need(not re.search(r'(?m)^\s*(auto_https\s+(off|disable_certs)|local_certs\b|acme_ca\s+.*staging)',body),
         'Caddy automatic public HTTPS is disabled or set to staging.')
    if START in original: return original[:a]+block+original[b+len(END):].removeprefix('\n')
    return original+('' if not original else '\n' if original.endswith('\n') else '\n\n')+block

def override(mode, net=None):
    if mode=='docker':
        return {'services':{'dana':{'networks':{'dana':{}, 'proxy_net':{'aliases':[ALIAS]}}}},
                'networks':{'proxy_net':{'external':True,'name':net}}}
    if mode=='bundle':
        return {'services':{'https':{'image':'caddy:2-alpine','container_name':BUNDLE,'restart':'unless-stopped',
                 'networks':['dana'],'ports':['80:80/tcp','443:443/tcp'],
                 'volumes':['./Caddyfile:/etc/caddy/Caddyfile:ro','tls_data:/data','tls_config:/config']}},
                'volumes':{'tls_data':{'name':'dana_island_caddy_data'},'tls_config':{'name':'dana_island_caddy_config'}}}
    return {'services':{'dana':{}}}

def save_caddy(path, old, updated, container=None):
    prefix=['docker','exec',container,'caddy'] if container else ['caddy']
    opts=['--config',str(CONFIG),'--adapter','caddyfile']
    reload_cmd=prefix+['reload']+opts if container else ['systemctl','reload','caddy']
    if old==updated:
        run(*prefix,'validate',*opts)
        run(*reload_cmd)
        return
    archive=BACKUPS
    archive.mkdir(parents=True,mode=0o700,exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=archive,prefix='Caddyfile-',suffix='.bak',delete=False) as f:
        f.write(old.encode())
        print('Caddy backup',f.name,flush=True)
    # A bind-mounted file must keep its inode. Synchronize before asking Caddy to validate.
    with path.open('r+b') as f:
        fcntl.flock(f,fcntl.LOCK_EX)
        need(f.read()==old.encode(),'Caddyfile changed during installation. Please retry.')
        def write(value):
            f.seek(0)
            f.write(value.encode())
            f.truncate()
            f.flush()
            os.fsync(f.fileno())
        try:
            write(updated)
            if container:
                need(run('docker','exec',container,'cat',str(CONFIG),capture=True)==updated.strip(),
                     'The container is using a different Caddyfile.')
            run(*prefix,'validate',*opts)
            run(*reload_cmd)
        except BaseException:
            write(old)
            with contextlib.suppress(Exception): run(*reload_cmd)
            raise

def health(origin):
    try:
        body=run('curl','-fs','--noproxy','*','--max-time','5',origin+'/health',capture=True)
        return json.loads(body)=={'ok':True,'game':'dana-island'}
    except (sp.CalledProcessError, ValueError):
        return False

def apply(domain, prev):
    global PORT
    PORT=prev.get('port',8766)
    need(isinstance(PORT,int) and 1024<=PORT<=65535,'Invalid installer port.')
    containers=inspect_containers()
    running=next((c for c in containers if is_dana(c,'dana')),None)
    if running and not prev:
        need(not any(c['service']=='https' and c['project']=='dana-island' for c in containers),
             'An unmanaged copy of the bundled server is running. Check the original installation.')
        need(len(running['ports'])==1,'Custom game port detected. Use the manual upgrade guide.')
        PORT=next(iter(running['ports']))
    need(not any(PORT in c['ports'] and not is_dana(c,'dana') for c in containers)
         and (running or not listening(PORT)),f'Port {PORT} already in use. No service stopped.')
    system=works('systemctl','is-active','--quiet','caddy')
    mode,c=proxy_mode(containers,system,listening(80) or listening(443),prev.get('mode'))
    need(not prev or mode==prev['mode'], 'The original proxy is unavailable or has changed. Check its status first.')
    net=proxy=path=old=new=None
    if mode=='system':
        need(shutil.which('caddy') and '/etc/caddy/Caddyfile' in run('systemctl','show','-p','ExecStart','--value','caddy',capture=True),
             'Active Caddy must use the standard /etc/caddy/Caddyfile.')
        path=CONFIG
    if mode=='docker':
        proxy=c['name']
        need(works('docker','exec',proxy,'caddy','version'),'Another proxy is in use. No service stopped.')
        path,net=container_config(c)
        need(not any(ALIAS in ((row['nets'].get(net) or {}).get('Aliases') or []) and not is_dana(row,'dana') for row in containers),
             'Proxy alias already in use. No changes made.')
    if path:
        need(path.is_file() and not path.is_symlink(),'Expected a regular file for Caddyfile.')
        need(not prev or prev.get('config')==str(path),'The Caddyfile path changed. Inspect it before upgrading.')
        old=path.read_bytes().decode()
        new=patch(old,domain,ALIAS+':8000' if net else f'127.0.0.1:{PORT}')
    print('HTTPS mode',mode,proxy or '',net or '',flush=True)
    APP.mkdir(mode=0o750,exist_ok=True)
    STATE.write_text(json.dumps(dict(domain=domain,mode=mode,port=PORT,config=str(path or ''),proxy=proxy),indent=2)+'\n')
    if running:
        run('bash',str(SRC/'backup.sh'),cwd=SRC)
    for name in FILES:
        src=SRC/name
        if src.is_dir():
            shutil.copytree(src,APP/name,dirs_exist_ok=True)
        else:
            shutil.copy2(src,APP/name)
    (APP/'.env').write_text(f'DANA_PORT={PORT}\n')
    (APP/'compose.override.yaml').write_text(json.dumps(override(mode,net),indent=2)+'\n')
    if mode=='bundle':
        (APP/'Caddyfile').write_text(site(domain,'dana:8000'))
    os.environ['DANA_PORT']=str(PORT)
    run(*DC,'config','--quiet',cwd=APP)
    run(*DC,'up','-d','--build','--wait','--wait-timeout','160',cwd=APP)
    need(health('http://127.0.0.1:'+str(PORT)),'Game health check failed. See docker compose logs dana.')
    if path: save_caddy(path,old,new,proxy)
    print('Waiting for a trusted TLS certificate and the game health check over HTTPS...',flush=True)
    for i in range(30):
        if health('https://'+domain): break
        time.sleep(4)
    else:
        raise RuntimeError('HTTPS verification timed out. Check DNS, inbound TCP ports 80 and 443, and Caddy logs. The service is running. Fix the issue and run the installer again.')
    print('\nDana Island v4.2 is ready.\nGame URL: https://'+domain,flush=True)
    if sys.stdout.isatty():
        print('Private family registration code (keep it safe)',flush=True)
        run(*DC,'exec','-T','dana','cat','/data/family.key',cwd=APP)
    else:
        print('Read your private family code from a terminal with sudo docker compose -f /opt/dana-island/compose.yaml exec -T dana cat /data/family.key')

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--domain',help='DNS host name, e.g. learn.example.org')
    parser.add_argument('--check',action='store_true',help='Check the domain, DNS and release without changing the proxy or app')
    args=parser.parse_args()
    need(not APP.is_symlink() and (not APP.exists() or STATE.is_file() or not any(APP.iterdir())),
         'Unmanaged directory /opt/dana-island found. Back it up and move it before installing.')
    prev=json.loads(STATE.read_text()) if STATE.is_file() else {}
    value=args.domain
    if not value:
        with open('/dev/tty','r') as tty:
            print('Game domain'+(' ['+prev['domain']+']' if prev else ' (for example, dana.example.com)')+': ',end='',flush=True)
            value=tty.readline().strip() or prev.get('domain','')
    domain=hostname(value)
    need(not prev or prev['domain']==domain,'Existing installation uses '+prev.get('domain','')+'. Domain changes require a manual review.')
    print('DNS',domain,'->',', '.join(addresses(domain)),flush=True)
    need(all((SRC/f).exists() for f in FILES),'Incomplete release. Download the project again.')
    if args.check: return
    need(os.geteuid()==0,'Run with sudo.')
    install_engine()
    apply(domain,prev)

if __name__=='__main__':
    try:
        for variable in ('DOCKER_HOST','DOCKER_CONTEXT','COMPOSE_FILE','COMPOSE_PROJECT_NAME','COMPOSE_PROFILES','COMPOSE_ENV_FILES'):
            os.environ.pop(variable,None)
        with open('/run/lock/dana-island-install.lock','w') as mutex:
            fcntl.flock(mutex,fcntl.LOCK_EX|fcntl.LOCK_NB)
            main()
    except (RuntimeError,ValueError,OSError,sp.SubprocessError) as err:
        print('Installation did not complete.',err,file=sys.stderr)
        sys.exit(1)
