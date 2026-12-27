"""The picture on KWin's screen, four bytes a pixel, blue first (for overGame.mjs in a Wayland desktop, where the X server has no picture)."""
import os
import sys

import dbus

inlet, outlet = os.pipe()
kwin = dbus.Interface(dbus.SessionBus().get_object('org.kde.KWin', '/org/kde/KWin/ScreenShot2'), 'org.kde.KWin.ScreenShot2')
shot = kwin.CaptureArea(0, 0, 1280, 800, dbus.Dictionary({}, signature='sv'), dbus.types.UnixFd(outlet))
os.close(outlet)
with open(inlet, 'rb') as pipe:
    data = bytearray(pipe.read())
if int(shot['format']) in (16, 17, 18):  # QImage's RGBX8888, RGBA8888 and its premultiplied one: red first
    data[0::4], data[2::4] = data[2::4], data[0::4]
if int(shot['stride']) != 1280 * 4 or len(data) != 1280 * 800 * 4:
    sys.exit(f"KWin's picture has another shape: {dict(shot)}, {len(data)} bytes")
sys.stdout.buffer.write(data)
