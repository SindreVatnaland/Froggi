#!/bin/bash
# The real AppImage on a Linux desktop: Froggi asks, "Add" puts it among the apps, and that entry opens it again, with its icon and without a question.
# In a session with a screen: dbus-run-session -- xvfb-run -a scripts/ci/addsToApps.sh dist/Froggi-….AppImage
set -uo pipefail
name=$(basename "$1"); start="$HOME/a folder/$name"; app="$HOME/Applications/Froggi.AppImage"; entry="$HOME/.local/share/applications/froggi.desktop"; settings="$HOME/.config/froggi/config.json"
fail() { echo "FAIL: $1"; tail -40 "$HOME/.config/froggi/main.log" 2>/dev/null; import -window root shot-fail.png 2>/dev/null; exit 1; }
until_() { for _ in $(seq "$1"); do eval "$2" && return 0; sleep 1; done; return 1; }

mkdir -p "$HOME/a folder" "$(dirname "$settings")"; cp "$1" "$start"; chmod +x "$start"
echo '{"settings":{"froggi":{"crashReportsEnabled":false}}}' > "$settings" # that question was answered already
openbox & sleep 1

"$start" --no-sandbox > first.txt 2>&1 & pid=$!
until_ 90 'grep -q "Froggi Settings Changed\|Froggi Version" "$HOME/.config/froggi/main.log" 2>/dev/null' || fail "Froggi didn't open"
windows() { xdotool search --onlyvisible --class "^froggi$" 2>/dev/null | wc -l; }
until_ 60 '[ "$(windows)" -ge 2 ]' || fail "no question came"
sleep 2; import -window root shot-question.png
until_ 30 '{ [ -f "$entry" ] || { xdotool key Return; sleep 2; [ -f "$entry" ]; }; }' || fail "no entry" # "Add" is the standard answer
cat "$entry"; desktop-file-validate "$entry" || fail "the entry isn't valid"
[ -x "$app" ] && [ ! -e "$start" ] || fail "the AppImage didn't move"
file "$(sed -n 's/^Icon=//p' "$entry")" | grep -q "PNG image data, 512 x 512" || fail "no icon"
grep -q '"inApps": true' "$settings" || fail "not kept in the settings"
sleep 3; kill -0 $pid || fail "Froggi ended when its file moved"
pkill -TERM -f "$app|a folder/$name|/tmp/.mount_" ; sleep 5; pkill -KILL -f "/tmp/.mount_"; sleep 1

rm -f "$HOME/.config/froggi/main.log"
gtk-launch froggi || fail "the entry doesn't start"
until_ 90 'grep -q "Froggi Version" "$HOME/.config/froggi/main.log" 2>/dev/null' || fail "the entry didn't open Froggi"
sleep 20; import -window root shot-again.png
[ "$(windows)" -eq 1 ] || fail "$(windows) windows: it asked again, or none came"
window=$(xdotool search --onlyvisible --class "^froggi$" | tail -1); xprop -id "$window" WM_CLASS
xprop -len 4000000 -id "$window" _NET_WM_ICON > icon.txt; grep "Icon (256 x 256)" icon.txt || { ls -la icon.txt; head -c 200 icon.txt; fail "the window has no icon"; } # without -len it reads half an icon and shows nothing
echo "PASS"
pkill -KILL -f "/tmp/.mount_|Froggi.AppImage"; exit 0
