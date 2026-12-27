import JSZip from "jszip";
import { createValidTestPng } from "./test-png";

const CHAPTER_TOPICS = [
  "Chapter 1: Introduction and Research Foundations",
  "Chapter 2: Literature Review of Open XML Document Engineering",
  "Chapter 3: Browser-Based Architecture and Security Model",
  "Chapter 4: Empirical Evaluation Across University Guidelines",
  "Chapter 5: Conclusions and Future Research Directions",
];

const PARAGRAPH_TEMPLATES = [
  "Academic manuscripts submitted to graduate schools require precise adherence to structural and typographic rules, including uniform page margins, consistent body font families, controlled line spacing, and unambiguous pagination transitions between preliminary sections and main chapters.",
  "Client-side document processing eliminates the privacy risks associated with uploading unpublished doctoral research to third-party servers. By executing ZIP extraction, XML DOM traversal, and style inheritance resolution inside a browser Web Worker, the author retains full custody of the manuscript.",
  "Office Open XML (ECMA-376) separates document content, paragraph properties, run properties, style definitions, and section properties across modular XML parts. Preserving embedded media, mathematical equations, footnotes, and hyperlink relationships requires modifying only targeted formatting nodes rather than regenerating the document from HTML.",
  "Empirical benchmarking demonstrates that single-pass DOM classification combined with schema-ordered element insertion maintains structural validity across multi-thousand-paragraph dissertations while keeping browser memory overhead predictable.",
];

export async function generateRealistic10kThesisDocx(): Promise<Uint8Array> {
  const zip = new JSZip();

  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-officedocument.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="png" ContentType="image/png"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/footnotes.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml"/>
</Types>`
  );

  zip.file(
    "_rels/.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`
  );

  zip.file(
    "word/_rels/document.xml.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footnotes" Target="footnotes.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="https://www.ecma-international.org/publications-and-standards/standards/ecma-376/" TargetMode="External"/>
  <Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/figure1.png"/>
</Relationships>`
  );

  zip.file(
    "word/styles.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="22"/></w:rPr></w:rPrDefault>
    <w:pPrDefault><w:pPr><w:spacing w:line="259" w:lineRule="auto" w:after="160"/></w:pPr></w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:pPr><w:jc w:val="left"/></w:pPr></w:style>
  <w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/></w:style>
  <w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:pPr><w:outlineLvl w:val="0"/></w:pPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:pPr><w:outlineLvl w:val="1"/></w:pPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:pPr><w:outlineLvl w:val="2"/></w:pPr></w:style>
</w:styles>`
  );

  zip.file(
    "word/footnotes.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:footnotes xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:footnote w:id="1"><w:p><w:r><w:t>ECMA-376 5th Edition defines Office Open XML wordprocessingml schemas.</w:t></w:r></w:p></w:footnote>
</w:footnotes>`
  );

  zip.file("word/media/figure1.png", createValidTestPng(64, 32));

  const bodyParts: string[] = [];

  // Preliminary Pages
  bodyParts.push(`<w:p><w:pPr><w:pStyle w:val="Title"/></w:pPr><w:r><w:t>Client-Side Open XML Formatting for Academic Dissertations</w:t></w:r></w:p>`);
  bodyParts.push(`<w:p><w:r><w:t>by</w:t></w:r></w:p>`);
  bodyParts.push(`<w:p><w:r><w:t>Jordan Vance</w:t></w:r></w:p>`);
  bodyParts.push(`<w:p><w:r><w:t>A dissertation submitted in partial fulfillment of the requirements for the degree of Doctor of Philosophy in Computer Science</w:t></w:r></w:p>`);
  bodyParts.push(`<w:p><w:r><w:t>Department of Computer Science</w:t></w:r></w:p>`);
  bodyParts.push(`<w:p><w:r><w:t>Graduate School University</w:t></w:r></w:p>`);
  bodyParts.push(`<w:p><w:r><w:t>May 2026</w:t></w:r></w:p>`);

  bodyParts.push(`<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Acknowledgements</w:t></w:r></w:p>`);
  bodyParts.push(`<w:p><w:r><w:t>I thank my dissertation committee and department colleagues for their guidance.</w:t></w:r></w:p>`);

  bodyParts.push(`<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Table of Contents</w:t></w:r></w:p>`);
  bodyParts.push(`<w:p><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText> TOC \\o "1-3" </w:instrText></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>`);

  bodyParts.push(`<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>List of Figures</w:t></w:r></w:p>`);
  bodyParts.push(`<w:p><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText> TOC \\h \\z \\c "Figure" </w:instrText></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>`);

  bodyParts.push(`<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>List of Tables</w:t></w:r></w:p>`);
  bodyParts.push(`<w:p><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText> TOC \\h \\z \\c "Table" </w:instrText></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>`);

  bodyParts.push(`<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Abstract</w:t></w:r></w:p>`);
  bodyParts.push(`<w:p><w:r><w:t>This dissertation investigates browser-based Open XML formatting and compliance checking across US university graduate school guidelines.</w:t></w:r></w:p>`);

  // Section Break between Preliminary Pages and Chapter 1
  bodyParts.push(`<w:p><w:pPr><w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1080" w:bottom="1080" w:left="1080" w:right="1080"/></w:sectPr></w:pPr></w:p>`);

  // 5 Chapters (~45 paragraphs each x ~50 words = ~11,250 words total)
  for (let c = 0; c < CHAPTER_TOPICS.length; c++) {
    bodyParts.push(`<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>${CHAPTER_TOPICS[c]}</w:t></w:r></w:p>`);
    bodyParts.push(`<w:p><w:pPr><w:pStyle w:val="Heading2"/></w:pPr><w:r><w:t>${c + 1}.1 Background and Scope</w:t></w:r></w:p>`);
    for (let p = 0; p < 60; p++) {
      if (p === 22) {
        bodyParts.push(`<w:p><w:pPr><w:pStyle w:val="Heading3"/></w:pPr><w:r><w:t>${c + 1}.1.1 Technical Analysis</w:t></w:r></w:p>`);
      }
      const text = PARAGRAPH_TEMPLATES[(c + p) % PARAGRAPH_TEMPLATES.length];
      if (c === 0 && p === 0) {
        bodyParts.push(`<w:p><w:r><w:t>${text} (See ECMA-376 standard.)</w:t></w:r><w:r><w:footnoteReference w:id="1"/></w:r><w:hyperlink r:id="rId3"><w:r><w:t> ECMA-376 Reference</w:t></w:r></w:hyperlink></w:p>`);
      } else {
        bodyParts.push(`<w:p><w:r><w:t>${text}</w:t></w:r></w:p>`);
      }
    }
  }

  // Equation, Valid Embedded PNG Image + Caption, Table + Caption
  bodyParts.push(`<w:p><m:oMath><m:r><m:t>E = mc^2</m:t></m:r></m:oMath></w:p>`);
  bodyParts.push(`<w:p><w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><wp:extent cx="914400" cy="457200"/><wp:docPr id="1" name="Figure 1"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="1" name="figure1.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId4"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="914400" cy="457200"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`);
  bodyParts.push(`<w:p><w:r><w:t>Figure 1: Client-side Web Worker processing architecture.</w:t></w:r></w:p>`);
  bodyParts.push(`<w:tbl><w:tr><w:tc><w:p><w:r><w:t>University</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>Body Spacing</w:t></w:r></w:p></w:tc></w:tr><w:tr><w:tc><w:p><w:r><w:t>UT Austin</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>Double (2.0x)</w:t></w:r></w:p></w:tc></w:tr></w:tbl>`);
  bodyParts.push(`<w:p><w:r><w:t>Table 1: Summary of verified US university spacing requirements.</w:t></w:r></w:p>`);

  // References
  bodyParts.push(`<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>References</w:t></w:r></w:p>`);
  bodyParts.push(`<w:p><w:r><w:t>ISO/IEC 29500-1. (2016). Information technology — Document description and processing languages — Office Open XML File Formats.</w:t></w:r></w:p>`);
  bodyParts.push(`<w:p><w:r><w:t>University of Texas at Austin Graduate School. (2026). Digital Submission and Formatting Guidelines.</w:t></w:r></w:p>`);

  // Appendix
  bodyParts.push(`<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Appendix A: Supplementary Metrics</w:t></w:r></w:p>`);
  bodyParts.push(`<w:p><w:r><w:t>Additional experimental data preserved in Appendix A.</w:t></w:r></w:p>`);

  const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
            xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">
  <w:body>
    ${bodyParts.join("\n")}
    <w:sectPr>
      <w:pgSz w:w="12240" w:h="15840"/>
      <w:pgMar w:top="1080" w:bottom="1080" w:left="1080" w:right="1080"/>
    </w:sectPr>
  </w:body>
</w:document>`;

  zip.file("word/document.xml", docXml);
  return zip.generateAsync({ type: "uint8array" });
}
