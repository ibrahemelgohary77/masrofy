#!/usr/bin/env node
/**
 * بيركّب إشعار التسجيل السريع في مشروع أندرويد (اللي بيتعمل بـ `npx cap add android`).
 *   node scripts/setup-quickadd.mjs [مسار مجلد android، الافتراضي ./android]
 * آمن لو اتشغّل أكتر من مرة.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const androidDir = path.resolve(process.argv[2] ?? path.join(root, "android"));
const templatesDir = path.join(root, "native", "android");
const FILES = ["QuickAddStore", "QuickAddNotifier", "QuickAddReceiver", "QuickAddBootReceiver", "QuickAddPlugin"];

function fail(message) {
  console.error(`✗ ${message}`);
  process.exit(1);
}

function findFile(dir, name) {
  if (!fs.existsSync(dir)) return null;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const found = findFile(full, name);
      if (found) return found;
    } else if (entry.name === name) return full;
  }
  return null;
}

const javaRoot = path.join(androidDir, "app", "src", "main", "java");
const mainActivity = findFile(javaRoot, "MainActivity.java");
if (!mainActivity) fail(`مش لاقي MainActivity.java جوه ${javaRoot}. شغّل الأول: npx cap add android`);

const mainSource = fs.readFileSync(mainActivity, "utf8");
const pkgMatch = /^\s*package\s+([\w.]+)\s*;/m.exec(mainSource);
if (!pkgMatch) fail("مش قادر أقرا الـ package من MainActivity.java");
const pkg = pkgMatch[1];
const targetDir = path.dirname(mainActivity);

// 1) نسخ ملفات Java مع استبدال الـ package
for (const name of FILES) {
  const template = fs.readFileSync(path.join(templatesDir, `${name}.java`), "utf8");
  fs.writeFileSync(path.join(targetDir, `${name}.java`), template.replaceAll("__PACKAGE__", pkg));
}
console.log(`✓ اتنسخ ${FILES.length} ملفات Java إلى ${path.relative(androidDir, targetDir)} (package ${pkg})`);

// 2) تسجيل الـ plugin في MainActivity
if (mainSource.includes("registerPlugin(QuickAddPlugin.class)")) {
  console.log("• MainActivity متسجّل فيه الـ plugin من قبل");
} else if (/class\s+MainActivity\s+extends\s+BridgeActivity\s*\{\s*\}/.test(mainSource)) {
  fs.writeFileSync(
    mainActivity,
    `package ${pkg};

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(QuickAddPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
`,
  );
  console.log("✓ اتعدّل MainActivity.java وسجّلنا QuickAddPlugin");
} else {
  console.log(
    "! MainActivity.java فيه كود مخصص. ضيف السطر ده بإيدك قبل super.onCreate(...):\n    registerPlugin(QuickAddPlugin.class);",
  );
}

// 3) AndroidManifest: receivers + permissions
const manifestPath = path.join(androidDir, "app", "src", "main", "AndroidManifest.xml");
if (!fs.existsSync(manifestPath)) fail(`مش لاقي ${manifestPath}`);
let manifest = fs.readFileSync(manifestPath, "utf8");

if (manifest.includes(`${pkg}.QuickAddReceiver`)) {
  console.log("• AndroidManifest فيه الـ receivers من قبل");
} else {
  const receivers = `
        <receiver android:name="${pkg}.QuickAddReceiver" android:exported="false" />
        <receiver android:name="${pkg}.QuickAddBootReceiver" android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
                <action android:name="android.intent.action.MY_PACKAGE_REPLACED" />
            </intent-filter>
        </receiver>
`;
  if (!manifest.includes("</application>")) fail("AndroidManifest.xml مفيهوش </application>");
  manifest = manifest.replace("</application>", `${receivers}    </application>`);
  console.log("✓ اتضافوا الـ receivers في AndroidManifest.xml");
}

for (const permission of ["android.permission.POST_NOTIFICATIONS", "android.permission.RECEIVE_BOOT_COMPLETED"]) {
  if (!manifest.includes(permission)) {
    manifest = manifest.replace("<application", `<uses-permission android:name="${permission}" />\n    <application`);
    console.log(`✓ اتضافت صلاحية ${permission}`);
  }
}
fs.writeFileSync(manifestPath, manifest);
console.log("\nخلاص. دلوقتي: npm run build:android ثم جرّب على جهاز حقيقي.");
