"""Offline installer tests. No root privileges, DNS, daemon, downloads or real services."""
from pathlib import Path
import contextlib, io, json, os, sys, tempfile, unittest, subprocess
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import deploy as d

DOMAIN='play.example.org'
SITE='existing.example.org {\n    reverse_proxy 127.0.0.1:3100\n}\n'
class Installer(unittest.TestCase):
    def setUp(self):
        tmp=tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root=Path(tmp.name)
        self.path=self.root/'Caddyfile'
        self.path.write_text(SITE)
        self.app=self.root/'app'
        changes=patch.multiple(d,CONFIG=self.path,APP=self.app,STATE=self.app/'.managed.json',BACKUPS=self.root/'backup',PORT=8766)
        changes.start()
        self.addCleanup(changes.stop)
        self.box=dict(service='caddy',project='elsewhere',name='existing-caddy',mode='default',
            ports={80,443},nets={'web':{}},mounts=[
             dict(Type='bind',Destination=str(self.path),Source=str(self.path)),
             dict(Type='volume',Destination='/data',RW=True)])
    def test_english_terminal(self):
        for name in ['deploy.py','start.sh','install.sh','setup.sh','backup.sh']:
            self.assertTrue((d.SRC/name).read_text().isascii(),name)
        source=(d.SRC/'deploy.py').read_text()
        self.assertIn('Game domain',source)
        self.assertIn('Game URL',source)
        self.assertIn('Private family registration code',source)
    def test_domain_and_dns(self):
        self.assertEqual(d.hostname(' PLAY.Example.ORG. '),DOMAIN)
        for v in ['','https://foo.org','x;ls.org','-d.site','1.2.3.4','*.tld','t.example.org:443','../t.me','x.tld\nbad{}','localhost','x.test']:
            with self.assertRaises(RuntimeError): d.hostname(v)
        with patch.object(d.socket,'getaddrinfo',return_value=[(None,None,None,None,('127.0.0.1',443))]):
            with self.assertRaises(RuntimeError): d.addresses(DOMAIN)
    def test_no_takeover(self):
        for initial in [DOMAIN+' {}', 'https://'+DOMAIN+':443 {}',d.START+'\n', '{\n  auto_https off\n}',d.START+'\nunknown\n'+d.END]:
            with self.assertRaises(RuntimeError): d.patch(initial,DOMAIN,'127.0.0.1:8766')
        for args in [([],False,True,None),([self.box],True,True,None),([dict(self.box,ports={80})],False,True,None)]:
            with self.assertRaises(RuntimeError): d.proxy_mode(*args)
        with self.assertRaises(RuntimeError): d.container_config(dict(self.box,mounts=[]))
    def test_restore_after_failed_reload(self):
        before=self.path.stat().st_ino
        def fail(*args,**kw):
            if 'reload' in args: raise subprocess.CalledProcessError(1,args)
        with patch.object(d,'run',side_effect=fail), self.assertRaises(subprocess.CalledProcessError):
            d.save_caddy(self.path,SITE,d.patch(SITE,DOMAIN,'127.0.0.1:8766'))
        self.assertEqual(self.path.read_text(),SITE)
        self.assertEqual(self.path.stat().st_ino,before)
        self.assertEqual(next(d.BACKUPS.iterdir()).read_text(),SITE)
    def test_compose_port_data(self):
        data=['/one',{'443/tcp':[{'HostPort':'443'}],'80/tcp':[{'HostPort':'80'}],'443/udp':[{'HostPort':'443'}]},[],{'web':{}},'default','site','caddy']
        with patch.object(d,'run',side_effect=['abc',json.dumps(data)]) as runner:
            c=d.inspect_containers()[0]
            self.assertEqual(c['ports'],{443,80})
            self.assertEqual(c['name'],'one')
            self.assertEqual(runner.call_args.args[3].count('}},{{'),6)
    def simulate(self,kind):
        containers=[self.box] if kind=='docker' else []
        calls=[]
        def fake(*args,**kw):
            calls.append(args)
            if args[0]=='systemctl': return ' /etc/caddy/Caddyfile'
            if args[:2]==('docker','exec') and 'cat' in args: return self.path.read_text().strip()
            return ''
        with patch.object(d,'inspect_containers',return_value=containers),patch.object(d,'works',side_effect=lambda *cmd: kind==('system' if cmd[0]=='systemctl' else 'docker')), \
             patch.object(d.shutil,'which',return_value='/usr/bin/caddy'),patch.object(d,'listening',return_value=False), \
             patch.object(d,'run',side_effect=fake),patch.object(d,'health',return_value=True),patch.dict(os.environ,{}),contextlib.redirect_stdout(io.StringIO()):
            d.apply(DOMAIN,{})
            state=json.loads(d.STATE.read_text())
            self.assertEqual(state['mode'],kind)
            config=json.loads((self.app/'compose.override.yaml').read_text())
            if kind=='bundle':
                self.assertIn('tls_data:/data',config['services']['https']['volumes'])
                self.assertIn('reverse_proxy dana:8000',(self.app/'Caddyfile').read_text())
                self.assertEqual(self.path.read_text(),SITE)
                containers.append(dict(self.box,name=d.BUNDLE,project='dana-island',service='https'))
            else:
                self.assertTrue(self.path.read_text().startswith(SITE))
                self.assertIn('reverse_proxy '+('127.0.0.1:8766' if kind=='system' else 'dana-island-web:8000'),self.path.read_text())
                if kind=='docker':
                    self.assertEqual(config['networks']['proxy_net']['name'],'web')
                self.assertTrue(any('validate' in cmd for cmd in calls))
            original=self.path.read_text()
            containers.append(dict(self.box,name='dana-app',service='dana',project='dana-island',ports={8766},nets={}))
            d.apply(DOMAIN,state)
            self.assertEqual(self.path.read_text(),original)
            self.assertTrue(any(cmd[0]=='bash' and cmd[1].endswith('backup.sh') for cmd in calls))
            self.assertFalse(any('down' in cmd or 'stop' in cmd for cmd in calls))
    def test_bundle(self): self.simulate('bundle')
    def test_host(self): self.simulate('system')
    def test_docker(self): self.simulate('docker')
    def test_https_is_verified(self):
        with patch.object(d,'run',return_value='{"ok":true}') as r:
            self.assertFalse(d.health('https://'+DOMAIN))
            self.assertNotIn('-k',r.call_args.args)
        with patch.object(d,'run',return_value='{"ok":true,"game":"dana-island"}'):
            self.assertTrue(d.health('https://'+DOMAIN))

if __name__=='__main__': unittest.main()

