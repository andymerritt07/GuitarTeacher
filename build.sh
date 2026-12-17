#!/bin/zsh
# Builds "Guitar Teacher.app" next to this script. Needs only Apple's command line tools.
set -e
cd "${0:A:h}"
APP="Guitar Teacher.app"; TMP=$(mktemp -d)
rm -rf "$APP"; mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
cp -R web "$APP/Contents/Resources/web"
swiftc -O -target arm64-apple-macos14.0 mac/main.swift -o "$APP/Contents/MacOS/GuitarTeacher"
swiftc mac/icon.swift -o "$TMP/icon" && "$TMP/icon" "$TMP/1024.png"
mkdir "$TMP/AppIcon.iconset"
for s in 16 32 128 256 512; do
  sips -z $s $s "$TMP/1024.png" --out "$TMP/AppIcon.iconset/icon_${s}x${s}.png" >/dev/null
  sips -z $((s*2)) $((s*2)) "$TMP/1024.png" --out "$TMP/AppIcon.iconset/icon_${s}x${s}@2x.png" >/dev/null
done
iconutil -c icns "$TMP/AppIcon.iconset" -o "$APP/Contents/Resources/AppIcon.icns"
cat > "$APP/Contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>Guitar Teacher</string>
<key>CFBundleIdentifier</key><string>local.guitarteacher.app</string>
<key>CFBundleExecutable</key><string>GuitarTeacher</string>
<key>CFBundleIconFile</key><string>AppIcon</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>1.0</string>
<key>CFBundleVersion</key><string>1</string>
<key>LSMinimumSystemVersion</key><string>14.0</string>
<key>LSApplicationCategoryType</key><string>public.app-category.music</string>
<key>NSHighResolutionCapable</key><true/>
<key>NSMicrophoneUsageDescription</key><string>Guitar Teacher listens to your guitar to tune it and to hear which notes you play. Nothing is recorded or sent anywhere.</string>
</dict></plist>
PLIST
codesign --force --sign - "$APP"
rm -rf "$TMP"
echo "Built $PWD/$APP"
