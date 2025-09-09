Caffeine Intake Tracker

A tiny static web app to log coffee drinks and track daily caffeine toward a 400mg limit.

Files:
- `index.html` — main app you can open in a browser
- `styles.css` — styles
- `script.js` — logic and localStorage persistence

How to run:
Open `index.html` in your browser. On Windows PowerShell you can run:

```powershell
Start-Process .\index.html
```

Notes:
- Espresso = 60 mg, Americano = 150 mg, Cappuccino = 80 mg.
- The progress bar turns yellow at 300 mg (approaching) and red if you go over 400 mg.
- Use the RESET button (or press R) to clear the day's log.

Next steps (optional): export/import logs, add per-user preferences, or a daily auto-reset feature.
