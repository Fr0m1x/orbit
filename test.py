from playwright.sync_api import sync_playwright
import shutil

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    for width in (1440,390,320,768):
        page = browser.new_page(viewport=dict(width=width,height=900), reduced_motion="reduce",has_touch=width<600)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type=="error" else None)
        page.goto("http://127.0.0.1:8000/orbit/")
        page.screenshot(path=f"../{width}.png", full_page=True)
        print(width,page.evaluate("document.body.scrollWidth"),errors)
        page.set_default_timeout(2800)
        def fits():
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('button')].every(b=>b.scrollWidth<=b.clientWidth+1)")
        def positions():
            return page.locator(".station .map g").evaluate_all("gs=>gs.map(g=>g.getAttribute('transform'))")
        def click(selector):
            page.locator(selector).click()
        fits()
        initial=positions()
        click(".actions a:first-child")
        assert page.url.endswith("#system")
        assert initial==positions()
        for i,name in enumerate("Меркурий Венера Земля Марс Юпитер Сатурн Уран Нептун".split()):
            for selector in (".hero g circle:last-of-type",".station .map g circle:last-of-type","#planets button"):
                target=page.locator(selector).nth(i)
                if width<600:
                    target.tap()
                else:
                    target.click()
                assert page.inner_text("h3")==name
                assert page.locator('.map g[aria-pressed=true][aria-label="'+name+'"]').count()==2
                fits()
        page.locator("#planets button").nth(2).press("Enter")
        assert page.inner_text("h3")=="Земля"
        page.locator("input").press("End")
        assert page.inner_text("#rate")=="10×"
        click("#pause")
        page.wait_for_timeout(500)
        click("#pause")
        paused=positions()
        assert all(a!=b for a,b in zip(initial,paused))
        assert float(page.inner_text("#clock").split()[0].replace(",","."))>15
        page.wait_for_timeout(200)
        assert paused==positions()
        page.locator("input").press("Home")
        assert page.inner_text("#rate")=="0,25×"
        click("#reset")
        assert initial==positions() and page.inner_text("#rate")=="1×"
        click("summary")
        for i,value in [(1,"5,97"),(2,"149,6"),(3,"365,256"),(0,"12742")]:
            page.locator("#metrics button").nth(i).click()
            assert "".join(page.locator("strong").nth(2).inner_text().split())==value
            fits()
        click(".logo")
        if width>=620:
            click(".actions a:last-child")
            assert page.url.endswith("#compare")
        for anchor in ["system","planets","compare"]:
            if width<620:
                click("#menu")
            click(f'nav a[href="#{anchor}"]')
            assert page.url.endswith("#"+anchor)
        click("footer a:first-child")
        assert page.url.endswith("#top")
        page.emulate_media(reduced_motion="no-preference")
        page.reload()
        start=positions()
        page.wait_for_timeout(350)
        assert start!=positions()
        assert not errors,errors
        print("PASS",width,flush=True)
        page.close()
    browser.close()
