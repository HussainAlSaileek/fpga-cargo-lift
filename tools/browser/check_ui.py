from pathlib import Path
import sys,os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME') or None)
    pg=b.new_page(viewport={'width':1100,'height':940})
    errors=[]
    pg.on('pageerror',lambda e:errors.append(e))
    pg.set_default_timeout(6000)
    pg.goto(Path(sys.argv[1]).resolve().as_uri())
    pg.wait_for_function('typeof window.liftSnapshot === "function"')
    click=pg.click
    def check(**wanted):
        s=pg.evaluate('liftSnapshot()')
        assert all(s[k]==v for k,v in wanted.items()),(wanted,s)
    check(floor=1,state=0)
    click('#manual')
    click('#reset')
    click('[data-floor="3"]')
    for _ in range(2):
        click('#tick')
        check(req=0,state=0)
    click('#tick')
    check(req=1,state=0,start=1)
    click('#tick')
    check(req=0,state=1,dest=3,c4=0)
    click('#second')
    check(c4=200000)
    click('#er')
    click('#second')
    check(pause=1,status=5,c4=200000)
    click('#er')
    for _ in range(3):click('#second')
    check(floor=2,state=1,c4=0)
    click('#second')
    check(floor=2,state=1,c4=200000)
    assert pg.evaluate('digits.map(d=>d.visibleCode)')==[193,140,255,255,255,255,255,164]
    if os.getenv('SHOTS'):pg.screenshot(path='lab/ui.png')
    click('#reset')
    click('[data-speed="4"]')
    click('[data-floor="1"]')
    pg.wait_for_function('liftSnapshot().state===4')
    dest=pg.locator('[data-floor="3"]').bounding_box()
    pg.mouse.move(dest['x']+10,dest['y']+10)
    pg.mouse.down()
    pg.wait_for_function('liftSnapshot().state===0')
    pg.wait_for_timeout(150)
    check(floor=1,state=0)
    pg.mouse.up()
    click('[data-floor="3"]')
    pg.wait_for_function('liftSnapshot().state===1')
    check(dest=3,state=1)
    click('#en')
    pg.wait_for_timeout(100)
    check(pause=1)
    for width in [320,375,414,740,768,1024]:
        pg.set_viewport_size({'width':width,'height':875})
        assert pg.evaluate('document.documentElement.scrollWidth')<=width,width
        if width==375 and os.getenv('SHOTS'):pg.screenshot(path='lab/phone.png')
    pg.set_viewport_size({'width':1280,'height':940})
    cases=[
        [dict(state=4),dict(state=4,req=0),dict(state=0,req=0),dict(req=1,start=1),
         dict(state=1,dest=3),dict(state=4,floor=3,done=1),dict(state=0,req=0),dict(req=1,requested=1,start=1)],
        [dict(req=0),dict(start=1,four=1,active=0),dict(start=0,saved=1,active=1),
         dict(c4=799999,done=1,start=1),dict(floor=2,x2=1,next=3)],
        [dict(c4=300000),dict(c4=300000,pause=1,led16=1,status=5),
         dict(c4=300000,led16=0),dict(floor=2),dict(floor=3,state=2)]
    ]
    for i,steps in enumerate(cases):
        pg.locator('.step').nth(i).click()
        for j,expected in enumerate(steps):
            if j:click('#forward')
            check(**expected)
            assert pg.locator('#states .current').get_attribute('id')=='s'+str(pg.evaluate('liftSnapshot().state'))
            click('#reason')
            assert pg.locator('#code .hl').count()>0
            click('#close')
        click('#back')
        check(**steps[-2])
        click('#forward')
        check(**steps[-1])
    click('#s1')
    assert 'STATE1' in pg.locator('#code .hl').first.inner_text()
    pg.keyboard.press('Escape')
    click('nav [href="#engineering"]')
    check(floor=3,state=2)
    for key in ['request','timer','blink','op','display']:
        click('#mod'+key)
        click('#moduleInfo button:first-child')
        assert pg.input_value('#which')==key
        click('#close')
    assert pg.locator('#signals button').count()==21
    click('#signals [data-sig=x2]')
    assert 'assign x2 = next_floor == destination_floor;' in pg.inner_text('#selectedSignal pre')
    click('#selectedSignal button')
    assert pg.input_value('#which')=='op'
    assert pg.inner_text('#code .hl i')=='46'
    assert pg.locator('#which option').count()==9
    for key in ['pins','tb','bt','top']:
        pg.select_option('#which',key)
        assert pg.locator('#code .hl').count()>0
    click('#close')
    print('PASS 18 guided stops, reverse steps, FSM, module map, 21-signal panel and source viewer')
    for view in ['engineering','story']:
        click('nav [href="#'+view+'"]')
        pg.wait_for_function("v=>currentView===v",arg=view)
        for width in [320,375,414,740,768,926,1024,1280]:
            pg.set_viewport_size({'width':width,'height':875})
            assert pg.evaluate('document.documentElement.scrollWidth')<=width,(width,view)
    for photo in pg.locator('#story .photo').all():
        photo.click()
        assert pg.locator('#dialogBody img').evaluate('e=>e.naturalWidth>0')
        click('#dialogBody button')
        assert pg.locator('.zoom.large').count()==1
        click('#close')
    click('[data-demo="2"]')
    check(state=1,c4=300000)
    click('#leave')
    pg.wait_for_function('liftSnapshot().c4>300000')
    print('PASS engineering and story layouts, sketch and 3 static captures, story-to-experiment navigation')
    assert not errors,errors
    print('PASS browser controls, four-edge input, scanned UP 2, pause, hold through idle, release, desktop and mobile layout')
    b.close()
