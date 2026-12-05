#!/usr/bin/env bash
# Builds the KDN iPhone apps on GitHub Actions (macOS runner). Made by .github/workflows/ios.yml.
# Step 1 (now): an unsigned simulator build, to prove the iOS project compiles.
# Step 2 (after the Apple Developer account exists): a signed App Store build, when the
# signing secrets are present (see app/README-ios.md).
set -euo pipefail
cd "$(dirname "$0")"
VC="${VERSION_CODE:-1}"
VN="1.0.${VC}"
APP="${APP:-fit}"
if [ "$APP" = gym ]; then OUTNAME="KDN-Gym-Manager"; else OUTNAME="KDN-Fitness"; fi
echo "== $OUTNAME iOS build: version $VN (build $VC)"

python3 - "$APP" <<'PY'
import json,sys
app=sys.argv[1]
c=json.load(open('capacitor.config.json'))
if app=='gym': c['appId']='com.kdnfitness.gym'; c['appName']='KDN Gym Manager'
c.setdefault('ios',{})['backgroundColor']='#0B1220'
c['ios']['contentInset']='never'
json.dump(c,open('capacitor.config.json','w'),indent=2)
p=json.load(open('package.json'))
d=p['dependencies']
d.pop('@capacitor/android',None)
d.pop('@capgo/capacitor-health',None)   # steps from Apple Health come later; keeps the first review simple
d['@capacitor/ios']=d.get('@capacitor/core','^8.0.0')
json.dump(p,open('package.json','w'),indent=2)
PY
if [ "$APP" = gym ]; then cp assets-gym/icon-*.png assets-gym/splash*.png assets/; fi

echo "== 1. Copy the website into www"
rm -rf www out && mkdir -p www out
cp ../index.html ../kdn-live.js www/
cp -r ../assets www/assets && rm -rf www/assets/vid www/assets/dvid
sed -i '' "1,/<meta charset=\"utf-8\">/s//<meta charset=\"utf-8\"><script>window.KDN_APP='${APP}';window.KDN_IOS=1<\/script>/" www/index.html
grep -o "window.KDN_APP='[a-z]*'" www/index.html

echo "== 2. Install Capacitor"
npm install --no-audit --no-fund --legacy-peer-deps
npx cap --version

echo "== 3. iOS project"
npx cap add ios

echo "== 4. Icons and splash"
npx capacitor-assets generate --ios \
  --iconBackgroundColor '#060608' --iconBackgroundColorDark '#060608' \
  --splashBackgroundColor '#060608' --splashBackgroundColorDark '#060608'

echo "== 5. Sync"
npx cap sync ios

echo "== 6. Info.plist: version, permission texts, no encryption"
PL=ios/App/App/Info.plist
PB=/usr/libexec/PlistBuddy
set_s(){ $PB -c "Set :$1 $2" "$PL" 2>/dev/null || $PB -c "Add :$1 string $2" "$PL"; }
set_s CFBundleShortVersionString "$VN"
set_s CFBundleVersion "$VC"
set_s NSMicrophoneUsageDescription "KDN uses the microphone only when you tap the mic to log food or talk to KDN AI by voice."
set_s NSSpeechRecognitionUsageDescription "KDN turns what you say into text so you can log food and ask KDN AI by voice."
set_s NSPhotoLibraryAddUsageDescription "KDN saves your progress report or gym report to your photos when you ask it to."
$PB -c "Set :ITSAppUsesNonExemptEncryption false" "$PL" 2>/dev/null || $PB -c "Add :ITSAppUsesNonExemptEncryption bool false" "$PL"
$PB -c "Print" "$PL" | head -60

echo "== 7. Build (simulator, unsigned)"
cd ios/App
if [ -d App.xcworkspace ]; then TGT=(-workspace App.xcworkspace); else TGT=(-project App.xcodeproj); fi
xcodebuild "${TGT[@]}" -scheme App -configuration Release -sdk iphonesimulator \
  -destination 'generic/platform=iOS Simulator' -derivedDataPath "$RUNNER_TEMP/dd-$APP" \
  CODE_SIGNING_ALLOWED=NO build | tail -40
APPDIR=$(find "$RUNNER_TEMP/dd-$APP" -name 'App.app' -path '*iphonesimulator*' | head -1)
echo "built: $APPDIR"
(cd "$(dirname "$APPDIR")" && zip -qry "$OLDPWD/../../out/${OUTNAME}-${VN}-simulator.zip" App.app)
ls -la ../../out
