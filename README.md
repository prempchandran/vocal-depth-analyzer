# Vocal Depth Analyzer

A real-time voice spectral analyser and coach that runs entirely in your browser. No build step, no server, and no audio ever leaves your device.

- **Live analysis:** pitch (YIN), resonance proxy, steadiness, and a moment-to-moment voice score
- **Target presets:** subtle, narrator, anchor, Bond-style, brooding, trailer, plus custom and "learn from a voice clip"
- **Reading practice:** scripts per preset scored on pace, pausing, intonation, energy and steadiness, with a pitch contour, phrase-by-phrase pauses and playback
- **Warm-up routine**, **baseline profiles**, **progress tracking** and CSV export
- Room-noise check

## Run it

Open `index.html` in a normal browser tab (microphone access needs a normal tab or HTTPS), or serve it locally:

```
python3 -m http.server 8000
```

then visit http://localhost:8000.

## Notes

Scoring thresholds are heuristic estimates, not clinical measurements. Stop and rest if you feel strain or hoarseness.

## Credit

Created by Prem Chandran.
