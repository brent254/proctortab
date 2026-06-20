Paano gamitin (same Wi‑Fi):

1) I-upload muna ang ESP8266 sketch na tumatanggap ng:
   http://<ESP_IP>/command?val=TAB_SWITCH
   http://<ESP_IP>/command?val=SCREENSHOT
   http://<ESP_IP>/command?val=MOUSE_SENS
   http://<ESP_IP>/command?val=FULLSCREEN_EXIT
   http://<ESP_IP>/command?val=RESET

2) Kunin ang IP ng ESP (makikita sa Serial Monitor). Halimbawa: 192.168.1.50

3) I-host itong pages as HTTP sa LAN (recommended para walang mixed-content issue):
   - Kung may Python ka:
     buksan ang terminal sa folder na ito at i-run:
       python -m http.server 8000
     tapos buksan:
       http://<IP-ng-prof-laptop>:8000/student.html
       http://<IP-ng-prof-laptop>:8000/prof.html

4) Sa student.html at prof.html, palitan ang ESP IP sa textbox (same value).

Notes:
- Sa browser, hindi reliable ma-detect ang screenshot at mouse sensitivity.
  Kaya auto-monitoring dito ay TAB_SWITCH (blur/visibility) at FULLSCREEN_EXIT (fullscreenchange).
  Yung SCREENSHOT at MOUSE_SENS buttons ay pang-test/manual trigger lang.

