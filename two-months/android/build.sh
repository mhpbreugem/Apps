set -e
cd /home/claude/droid; unset JAVA_TOOL_OPTIONS _JAVA_OPTIONS; O=out; rm -rf $O; mkdir -p $O/cls $O/gen; J=/usr/lib/android-sdk/platforms/android-23/android.jar
aapt package -f -m -J $O/gen -M AndroidManifest.xml -S res -I $J
javac -Xlint:-options -nowarn -source 8 -target 8 -bootclasspath $J -d $O/cls $(find src $O/gen -name "*.java") 2>&1 | grep -v "^Note\|^Picked" || true
dalvik-exchange --dex --min-sdk-version=26 --output=$O/classes.dex $O/cls
aapt package -f -M AndroidManifest.xml -S res -I $J -F $O/raw.apk >/dev/null
(cd $O && aapt add raw.apk classes.dex >/dev/null)
zipalign -f -p 4 $O/raw.apk $O/al.apk
apksigner sign --v4-signing-enabled false --ks key.jks --ks-pass file:key.pass --out $O/TwoMonths_v1.3.apk $O/al.apk
apksigner verify -v $O/TwoMonths_v1.3.apk | head -5
aapt dump badging $O/TwoMonths_v1.3.apk | grep -E "^package|sdkVersion|targetSdk|launchable|uses-permission|application-icon-640|application:"
aapt dump resources $O/TwoMonths_v1.3.apk | grep -i "config \|style/Page" | head -20; unzip -l $O/TwoMonths_v1.3.apk
