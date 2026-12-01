"""Package the Etalon Site as one encrypted, self-contained GitHub Pages document."""
import argparse
import base64
import gzip
import hashlib
import json
import os
import re
import unicodedata
from pathlib import Path
from getpass import getpass

from cryptography.hazmat.primitives.ciphers.aead import AESGCM

HERE = Path(__file__).resolve().parent
CONTEXT = b"etalon/report-package/v1"
ITERATIONS = 600_000

def b64(data):
    return base64.b64encode(data).decode("ascii")

def script_hash(source):
    return "'sha256-" + b64(hashlib.sha256(source.encode()).digest()) + "'"

def change(text, old, new, expected=1):
    if text.count(old) != expected:
        raise ValueError("The input app has changed. Check the Pages adapter for " + old[:75])
    return text.replace(old, new)

def app_adapter(raw):
    raw = change(raw,
        "const dbKey='etalon-demo-next-steps-v1';\nfunction saved(){try{return JSON.parse(localStorage.getItem(dbKey)||'{}')||{};}catch{return {};}}",
        "function saved(){return window.etalonAccess.notes;}")
    raw = change(raw, "<a class=\"railhelp\" href=\"./demo.html\" download=\"Etalon_Management_Demo.html\">", "<button type=\"button\" class=\"railhelp\" data-act=\"demo-download\">")
    raw = change(raw, "<span>Скачать демоверсию</span></a>", "<span>Скачать демоверсию</span></button>")
    logout = '<button type="button" data-act="logout" class="access-exit" aria-label="Выйти из системы"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 4H4v16h6 M10 12h11 M17 8l4 4-4 4"/></svg><span>Выйти</span></button>'
    raw = change(raw, "'role',{},'profile')}</div>", "'role',{},'profile')}" + logout + "</div>")
    raw = change(raw, "case 'nav':navigate(id);break;",
        "case 'nav':navigate(id);break;\n case 'logout':window.etalonAccess.lock();break;\n case 'demo-download':window.etalonAccess.download();break;")
    raw = change(raw, "const h='#'+id;if(location.hash!==h)history.pushState(null,'',h);", "window.etalonAccess.navigate(id);")
    raw = change(raw, "document.addEventListener('submit',ev=>{", "document.addEventListener('submit',async ev=>{")
    raw = change(raw, "let persisted=true;try{localStorage.setItem(dbKey,JSON.stringify(A.edits));}catch{persisted=false;}", "const persisted=await window.etalonAccess.save(id,A.edits[id]);")
    raw = change(raw, "window.addEventListener('popstate',()=>{", "window.addEventListener('etalon-view-change',()=>{")
    raw = change(raw, "allowed().includes(location.hash.slice(1))?location.hash.slice(1):'overview'", "allowed().includes(window.etalonAccess.view)?window.etalonAccess.view:'overview'", expected=2)
    return raw

def assemble(dist):
    markup = (dist / "index.html").read_text()
    logo = "data:image/svg+xml;base64," + b64((dist / "etalon.svg").read_bytes())
    # Keep data, source URLs and the downloadable demo inside the encrypted package.
    scripts = [(HERE / "frame.js").read_text()]
    for path in re.findall(r'<script defer src="\./([^"]+\.js)"></script>', markup):
        source = (dist / path).read_text()
        scripts.append(app_adapter(source) if path == "app.js" else source)
    source = ("\n" + "\n".join(scripts) + "\n").replace("./etalon.svg", logo)
    if "</script" in source.lower():
        raise ValueError("Unexpected inline script boundary")
    style = (dist / "style.css").read_text() + """
.access-exit{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:36px;padding:6px 9px;border:1px solid #d5dfd4;border-radius:7px;color:#496650;font-size:.81rem;font-weight:600;background:white}.access-exit:hover{background:#edf4ec}
@media(max-width:665px){.access-exit{min-width:32px;padding:5px}.access-exit span{display:none}.bar-right{gap:7px}}
"""
    markup = re.sub(r'\s*<script defer src="\./[^"]+"></script>', '', markup)
    markup = change(markup, '<link rel="stylesheet" href="./style.css">', '<style>\n'+style+'\n</style>')
    markup = re.sub(r'<link rel="stylesheet" href="\./([\w-]+\.css)">',
                    lambda m: '<style>\n'+(dist / m[1]).read_text()+'\n</style>', markup)
    markup = change(markup, '</body>', '<template id="access-context">@@ETALON_SESSION_CONFIG@@</template><script>'+source+'</script></body>')
    markup = markup.replace("./etalon.svg",logo)
    return {"page":markup,"demo":(dist / "demo.html").read_text()}, script_hash(source), logo

def build(dist, target, login, password, previous=None):
    bundle, child_hash, logo = assemble(dist)
    data = gzip.compress(json.dumps(bundle,ensure_ascii=False,separators=(',',':')).encode(),mtime=0)
    old = None
    salt = os.urandom(24)
    if previous is not None:
        match = re.search(r'<script type="application/json" id="sealed">([^<]+)</script>', previous.read_text())
        if not match:
            raise ValueError("Previous encrypted release is missing its envelope")
        old = json.loads(match[1])
        if old.get("version") != 1 or old["iterations"] != ITERATIONS:
            raise ValueError("This previous release needs an explicit notes migration")
        salt = base64.b64decode(old["salt"], validate=True)
    secret=(unicodedata.normalize("NFKC", login.strip()).lower()+"\0"+password).encode()
    key=hashlib.pbkdf2_hmac("sha256",secret,salt,ITERATIONS,dklen=32)
    iv = os.urandom(12)
    if old is not None:
        # Keep the existing browser-note key when the credentials still match.
        old_iv = base64.b64decode(old["iv"], validate=True)
        AESGCM(key).decrypt(old_iv, base64.b64decode(old["body"], validate=True), CONTEXT)
        while iv == old_iv:
            iv = os.urandom(12)
    sealed=AESGCM(key).encrypt(iv,data,CONTEXT)
    header={"version":1,"iterations":ITERATIONS,"salt":b64(salt),"iv":b64(iv),"body":b64(sealed)}
    gate = (HERE / "gate.js").read_text()
    public = (HERE / "login.html").read_text().replace("__LOGO__",logo)
    public = change(public,"__GATE_SCRIPT__",gate)
    public = change(public,"__SCRIPT_HASHES__",script_hash(gate)+" "+child_hash)
    public = change(public,"__SEALED_BUNDLE__",json.dumps(header,separators=(',',':')))
    assert password not in public and not any(s in public for s in ("libfile_", "window.archiveRows =", "Сумма договоров"))
    target.write_text(public)
    return len(public.encode())

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("dist",type=Path)
    parser.add_argument("index",type=Path)
    parser.add_argument("--login",required=True)
    parser.add_argument("--previous",type=Path,help="Previous release when keeping the login and existing browser notes")
    args=parser.parse_args()
    secret=getpass("Password for the published prototype: ")
    if len(secret)<20:
        raise SystemExit("Use a generated password of at least 20 characters.")
    print("Encrypted release:",build(args.dist,args.index,args.login,secret,args.previous),"bytes")

