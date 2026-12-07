# Café da Esquina — `just` bez argumentów odpala grę od razu w Brave.

browser := "/usr/bin/brave-origin-stable"
port := "8123"
url := "http://127.0.0.1:" + port + "/index.html"

# Domyślny cel: `just` == `just run`
@default: run

# Odpal serwer statyczny i otwórz grę w przeglądarce (Ctrl+C zatrzymuje serwer).
@run:
    #!/usr/bin/env bash
    set -euo pipefail
    url="{{url}}"
    # serwer już stoi (np. drugie wywołanie `just`)? nie startuj drugiego
    if ! curl -sf -o /dev/null "$url"; then
        python3 -m http.server {{port}} --bind 127.0.0.1 --directory game >/dev/null 2>&1 &
        server_pid=$!
        trap 'kill "$server_pid" 2>/dev/null || true' EXIT
        for _ in $(seq 1 50); do
            curl -sf -o /dev/null "$url" && break
            sleep 0.1
        done
    fi
    echo "☕ Café da Esquina → $url"
    # setsid: przeglądarka przeżyje Ctrl+C / zamknięcie terminala
    setsid {{browser}} "$url" >/dev/null 2>&1 </dev/null &
    if [[ -n "${server_pid:-}" ]]; then wait "$server_pid"; fi

# Zatrzymaj serwer startowany przez `just run` / `just`
@stop:
    fuser -k {{port}}/tcp 2>/dev/null || echo "serwer nie działa"

# Dociągnij brakujące nagrania pt-PT (idempotentne — nie rusza istniejących)
@tts:
    node tools/generate-tts.mjs

# Pełna regeneracja: skasuj wszystkie nagrania i wygeneruj od zera
@tts-rebuild:
    rm -rf game/audio/tts
    node tools/generate-tts.mjs
