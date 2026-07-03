import os, smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

def send_email_alert(payload: dict, recipients: list[str]) -> tuple[bool,str]:
    if not recipients: return False,'Aucun destinataire'
    user=os.getenv('SMTP_USER'); pwd=os.getenv('SMTP_PASSWORD')
    if not user or not pwd: return False,'SMTP non configuré'
    msg=MIMEMultipart('alternative'); msg['Subject']='[SiteManager] '+payload.get('title','Alerte'); msg['From']=os.getenv('SENDER_EMAIL','alertes@sitemanager.local'); msg['To']=', '.join(recipients)
    msg.attach(MIMEText(f"<h2>{payload.get('title')}</h2><p>{payload.get('description','')}</p>",'html'))
    try:
        with smtplib.SMTP(os.getenv('SMTP_HOST','smtp-relay.brevo.com'), int(os.getenv('SMTP_PORT',587))) as s:
            s.starttls(); s.login(user,pwd); s.send_message(msg)
        return True,'OK'
    except Exception as e: return False,str(e)
