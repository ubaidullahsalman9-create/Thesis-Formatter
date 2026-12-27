import fs from "node:fs";
import path from "node:path";
import { initPortableXmlAdapter } from "../src/engine/xml-node-adapter";
import { loadDocxPackage, exportDocxPackage } from "../src/engine/docx-package";
import { applyFormattingRules } from "../src/engine/formatter";
import { UNIVERSITY_PRESETS } from "../src/engine/presets";
import { generateRealistic10kThesisDocx } from "../src/lib/realistic-thesis-10k";

async function main() {
  initPortableXmlAdapter();
  const outDir = path.resolve(process.cwd(), "qa-samples");
  fs.mkdirSync(outDir, { recursive: true });

  const originalBytes = await generateRealistic10kThesisDocx();
  fs.writeFileSync(path.join(outDir, "sample-thesis-original.docx"), originalBytes);

  for (const preset of UNIVERSITY_PRESETS) {
    const pkg = await loadDocxPackage("sample-thesis-original.docx", originalBytes);
    await applyFormattingRules(pkg, preset.rules);
    const formattedBytes = await exportDocxPackage(pkg);
    fs.writeFileSync(
      path.join(outDir, `sample-thesis-${preset.id}.docx`),
      formattedBytes
    );
  }

  console.log(`Generated 10k+ word original + ${UNIVERSITY_PRESETS.length} preset DOCX samples in ${outDir}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
