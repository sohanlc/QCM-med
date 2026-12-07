"""Integration tests on real Chromium. Run with Python + Playwright installed."""
import functools, http.server, json, pathlib, threading, tempfile, os, shutil
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as p, tempfile.TemporaryDirectory() as tmp:
    executable=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium') or shutil.which('chromium-browser')
    browser=p.chromium.launch(**({'executable_path':executable} if executable else {}),args=['--no-sandbox'])
    ctx=browser.new_context(viewport={'width':1024,'height':1366},accept_downloads=True)
    page=ctx.new_page(); errors=[]; page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto(url); page.get_by_text('Votre bibliothèque est vide').wait_for()
    page.wait_for_function('navigator.serviceWorker.controller !== null')
    def click(action,**kwargs): page.locator(f'[data-action="{action}"]',**kwargs).first.click()
    def wait_text(t): page.get_by_text(t,exact=False).first.wait_for()
    def select(name,v): page.locator(f'select[name="{name}"]').select_option(v)
    def choose(letter): page.locator(f'[data-action="pick"][data-id="{letter}"]').click();page.locator(f'[data-action="pick"][data-id="{letter}"][aria-pressed="true"]').wait_for()
    def bank_upload(data): page.locator('#import-file').set_input_files({'name':'banque.json','mimeType':'application/json','buffer':json.dumps(data).encode()})
    data=json.loads((ROOT/'exemple-banque.json').read_text())
    bad=json.loads(json.dumps(data));bad['questions'][0]['reponsesCorrectes']=['Z'];bank_upload(bad);wait_text('Import impossible');click('close')
    bank_upload(data);wait_text('Aperçu de l’import');click('close');wait_text('Votre bibliothèque est vide')
    bank_upload(data);click('commit-import');wait_text('6 QCM')
    bank_upload(data);wait_text('Mettre à jour le cours');click('commit-import');wait_text('6 QCM');assert page.locator('.course').count()==1
    print('PASS import invalide, annulation, import, réimport')
    if __import__('os').environ.get('QCM_SCREENSHOTS'): page.screenshot(path='/mnt/data/qcm-apercu-bibliotheque.png',full_page=True)
    click('setup-course');select('order','course');select('amount','custom');page.locator('input[name="count"]').fill('2');select('barMode','penalty');page.locator('#start').click();wait_text('Question 1 / 2');assert page.locator('.correction').count()==0
    choose('A');click('validate');wait_text('Réponse correcte');click('next');wait_text('Question 2 / 2');choose('A');click('validate');wait_text('Réponse incorrecte');click('prev');wait_text('Réponse correcte');click('next');wait_text('Réponse incorrecte')
    if __import__('os').environ.get('QCM_SCREENSHOTS'): page.screenshot(path='/mnt/data/qcm-apercu-correction.png',full_page=True)
    click('finish');wait_text('Bilan de la séance');assert '0,75 / 2' in page.locator('#view').inner_text();click('nav-stats');wait_text('Questions ratées (1)')
    print('PASS entraînement, barème, navigation, statistiques')
    click('nav-setup');select('order','course');select('mode','exam');select('amount','custom');page.locator('input[name="count"]').fill('1');page.locator('#start').click();wait_text('Mode examen');choose('B');click('validate');wait_text('Réponse enregistrée');assert page.locator('.correction').count()==0
    page.reload();wait_text('Séance en cours');click('resume');wait_text('Réponse enregistrée');assert page.locator('.correction').count()==0;choose('A');click('validate');wait_text('Réponse enregistrée');click('finish');wait_text('Bilan de la séance');assert '1 / 1' in page.locator('#view').inner_text()
    print('PASS examen sans correction avant fin, reprise après rechargement')
    click('nav-settings');
    with page.expect_download() as dl: click('backup')
    path=pathlib.Path(tmp)/'backup.json';dl.value.save_as(path)
    with page.expect_download() as dl: click('export-results')
    csv=pathlib.Path(tmp)/'out.csv';dl.value.save_as(csv);assert len(csv.read_text().splitlines())==4
    click('nav-library');click('detail');click('delete-course');click('commit-delete');wait_text('Votre bibliothèque est vide')
    click('nav-settings');page.locator('#restore-file').set_input_files(str(path));wait_text('Restaurer la sauvegarde');click('commit-restore');wait_text('6 QCM');click('nav-stats');wait_text('Questions ratées (1)')
    print('PASS sauvegarde, CSV, suppression, restauration des résultats')
    ctx.set_offline(True);page.reload();wait_text('Questions ratées (1)') if page.locator('h1').inner_text()=='Mes statistiques' else wait_text('6 QCM')
    click('nav-setup');select('order','course');page.locator('#start').click();wait_text('Question 1 / 6');choose('A');click('validate');wait_text('Réponse correcte');page.reload();wait_text('Séance en cours');click('resume');wait_text('Réponse correcte');page.locator('[data-action="jump"][data-index="5"]').click();wait_text('Question 6 / 6');assert page.locator('.question-image').evaluate('(img)=>img.complete && img.naturalWidth>0')
    print('PASS hors connexion, navigation, écriture IndexedDB et image')
    page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');
    if __import__('os').environ.get('QCM_SCREENSHOTS'): page.screenshot(path='/mnt/data/qcm-apercu-iphone.png',full_page=True)
    assert not errors,errors
    print('PASS largeur iPhone et absence d’erreurs JavaScript')
    browser.close()
server.shutdown()
