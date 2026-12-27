#!/usr/bin/env bash
# Builds the KDN Fitness Android app on GitHub Actions.
# Output in app/out: KDN-Fitness-<ver>-test.apk (install on a phone) and, when the
# KDN_KEYSTORE_PASSWORD secret exists (it unlocks app/upload-key.jks.enc), KDN-Fitness-<ver>.aab (upload to Google Play).
set -euo pipefail
cd "$(dirname "$0")"
VC="${VERSION_CODE:-1}"
VN="1.0.${VC}"
# APP=fit builds KDN Fitness (com.kdnfitness.app); APP=gym builds KDN Gym Manager (com.kdnfitness.gym).
# Both use the same website code; window.KDN_APP tells the page which app it is.
APP="${APP:-fit}"
if [ "$APP" = gym ]; then OUTNAME="KDN-Gym-Manager"; else OUTNAME="KDN-Fitness"; fi
echo "== $OUTNAME app build: version $VN (code $VC)"
if [ "$APP" = gym ]; then
  echo "== Gym Manager: own app id, name, icons; no step tracker plugin or home widget"
  python3 - <<'PY'
import json
c=json.load(open('capacitor.config.json')); c['appId']='com.kdnfitness.gym'; c['appName']='KDN Gym Manager'
json.dump(c,open('capacitor.config.json','w'),indent=2)
p=json.load(open('package.json')); p['dependencies'].pop('@capgo/capacitor-health',None); p['name']='kdn-gym-manager-app'
json.dump(p,open('package.json','w'),indent=2)
PY
  cp assets-gym/icon-*.png assets-gym/splash*.png assets/
fi

echo "== 1. Copy the website into www (photos stay inside the app)"
rm -rf www out && mkdir -p www out
cp ../index.html ../kdn-live.js www/
cp -r ../assets www/assets && rm -rf www/assets/vid www/assets/dvid www/assets/voice   # demo and dish videos and the coach voice recordings stream from kdnfitness.com
# Play Store size limit: music, the other videos and the full-size (-hd) photos also load from kdnfitness.com (kRem in 00-core.js).
# The normal photos and the music thumbnails stay inside the app.
rm -f www/assets/music/*.mp3
find www/assets -name '*.mp4' -delete
find www/assets/ex www/assets/img -name '*-hd.webp' -delete
# Play Store limit is 200 MB: exercise, yoga, fight, senior and 3D body photos load from kdnfitness.com in the app
sed -i -E "s#'assets/(ex|yoga|fight|avatar|senior|mg|pain/spot)/#'https://kdnfitness.com/assets/\1/#g" www/index.html
rm -rf www/assets/ex www/assets/yoga www/assets/fight www/assets/avatar www/assets/senior www/assets/mg www/assets/pain/spot
echo "== web files left in the app: $(du -sh www | cut -f1)"
sed -i "0,/<meta charset=\"utf-8\">/s//<meta charset=\"utf-8\"><script>window.KDN_APP='${APP}'<\/script>/" www/index.html
grep -o "window.KDN_APP='[a-z]*'" www/index.html

echo "== 2. Install Capacitor"
# speech-recognition 7.x lists Capacitor 7 as its peer; it builds fine with Capacitor 8
npm install --no-audit --no-fund --legacy-peer-deps
npx cap --version

echo "== 3. Android project"
npx cap add android

echo "== 4. Icons and splash"
npx capacitor-assets generate --android \
  --iconBackgroundColor '#060608' --iconBackgroundColorDark '#060608' \
  --splashBackgroundColor '#060608' --splashBackgroundColorDark '#060608'
cp -r res/drawable-* android/app/src/main/res/

echo "== 5. Sync web files and plugins"
npx cap sync android

echo "== 6. Version, SDK levels, permissions"
G=android/app/build.gradle
sed -i -E "s/versionCode [0-9]+/versionCode ${VC}/; s/versionName \"[^\"]+\"/versionName \"${VN}\"/" "$G"
V=android/variables.gradle
sed -i -E 's/compileSdkVersion = [0-9]+/compileSdkVersion = 36/; s/targetSdkVersion = [0-9]+/targetSdkVersion = 36/' "$V"
M=android/app/src/main/AndroidManifest.xml
# notifications for period reminders (no camera: medical reports are website only)
for P in android.permission.POST_NOTIFICATIONS android.permission.VIBRATE; do
  grep -q "$P" "$M" || sed -i "s#</manifest>#    <uses-permission android:name=\"$P\" />\n</manifest>#" "$M"
done
if [ "$APP" = gym ]; then
  sed -i -E 's/minSdkVersion = [0-9]+/minSdkVersion = 26/' "$V"
  echo "== 6b. Tablets: let the page set its own layout width (desktop design fitted to the screen)"
  MA=$(ls android/app/src/main/java/com/kdnfitness/gym/MainActivity.java)
  cat > "$MA" <<'JAVA'
package com.kdnfitness.gym;

import android.os.Bundle;
import android.webkit.WebSettings;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        try {
            WebSettings s = getBridge().getWebView().getSettings();
            s.setUseWideViewPort(true);
            s.setLoadWithOverviewMode(true);
        } catch (Exception e) { }
    }
}
JAVA
  cat "$MA"
else
  echo "== 6b. KDN widget and Health Connect (steps only)"
  python3 patch-android.py
fi
echo "--- variables.gradle"; cat "$V"
echo "--- manifest"; cat "$M"
grep -E "versionCode|versionName" "$G"

echo "== 7. Build"
cd android
chmod +x gradlew
# Give Gradle enough memory to pack the Play Store bundle (the app still carries ~150 MB of photos)
if grep -q '^org.gradle.jvmargs' gradle.properties 2>/dev/null; then sed -i 's/^org.gradle.jvmargs=.*/org.gradle.jvmargs=-Xmx6g -XX:MaxMetaspaceSize=1g -Dfile.encoding=UTF-8/' gradle.properties
else echo 'org.gradle.jvmargs=-Xmx6g -XX:MaxMetaspaceSize=1g -Dfile.encoding=UTF-8' >> gradle.properties; fi
grep '^org.gradle.jvmargs' gradle.properties
./gradlew --no-daemon assembleDebug
cp app/build/outputs/apk/debug/app-debug.apk "../out/${OUTNAME}-${VN}-test.apk"
if [ -n "${KEYSTORE_PASSWORD:-}" ]; then
  echo "== Signing password found: building the Play Store bundle"
  openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -in ../upload-key.jks.enc -out "$RUNNER_TEMP/kdn-upload.jks" -pass env:KEYSTORE_PASSWORD
  SIGN="-Pandroid.injected.signing.store.file=$RUNNER_TEMP/kdn-upload.jks -Pandroid.injected.signing.store.password=$KEYSTORE_PASSWORD -Pandroid.injected.signing.key.alias=kdn-upload -Pandroid.injected.signing.key.password=$KEYSTORE_PASSWORD"
  ./gradlew --no-daemon --stacktrace bundleRelease $SIGN
  cp app/build/outputs/bundle/release/app-release.aab "../out/${OUTNAME}-${VN}.aab"
  # The test APK is signed with the upload key too, so Sign in with Google works on it
  # (Google Cloud has an Android OAuth client for the upload key's SHA-1; a debug key changes every build).
  ./gradlew --no-daemon assembleRelease $SIGN && cp app/build/outputs/apk/release/app-release.apk "../out/${OUTNAME}-${VN}-test.apk"
  rm -f "$RUNNER_TEMP/kdn-upload.jks"
else
  echo "== No signing password yet (GitHub secret KDN_KEYSTORE_PASSWORD): only the test APK was built"
fi
ls -la ../out
echo "== BUILD OK $VN"
