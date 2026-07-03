import time, logging
from apscheduler.schedulers.background import BackgroundScheduler
from app.notifications.scheduler import check_critical_anomalies_overdue
from app.notifications.worker import process_pending_notifications
logging.basicConfig(level=logging.INFO)
if __name__=='__main__':
    scheduler=BackgroundScheduler(); scheduler.add_job(check_critical_anomalies_overdue,'interval',hours=1); scheduler.start()
    try:
        while True:
            n=process_pending_notifications();
            if n: logging.info('notifications traitées: %s', n)
            time.sleep(30)
    finally:
        scheduler.shutdown()
