import os, requests

def send_teams_alert(payload: dict) -> tuple[bool,str]:
    url=os.getenv('TEAMS_WEBHOOK_URL')
    if not url: return False, 'TEAMS_WEBHOOK_URL non configuré'
    msg={"@type":"MessageCard","@context":"http://schema.org/extensions","themeColor":"FF0000","summary":payload.get('title','Alerte'),"sections":[{"activityTitle":payload.get('title','Alerte'),"text":payload.get('description',''),"markdown":True}]}
    try:
        r=requests.post(url,json=msg,timeout=10); r.raise_for_status(); return True,'OK'
    except Exception as e: return False,str(e)
