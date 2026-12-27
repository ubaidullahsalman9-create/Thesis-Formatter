import { DOMParser as XmlDomParser, XMLSerializer as XmlDomSerializer } from "@xmldom/xmldom";
import { setXmlAdapter } from "./xml";

let initialized = false;

export function initPortableXmlAdapter(): void {
  if (initialized) return;
  setXmlAdapter({
    parseFromString(xml: string): Document {
      const parser = new XmlDomParser({
        onError: (level, msg) => {
          if (level === "fatalError") {
            throw new Error(`Malformed XML: ${msg}`);
          }
        },
      });
      return parser.parseFromString(xml, "application/xml") as unknown as Document;
    },
    serializeToString(doc: Document): string {
      const serializer = new XmlDomSerializer();
      return serializer.serializeToString(
        doc as unknown as Parameters<XmlDomSerializer["serializeToString"]>[0]
      );
    },
  });
  initialized = true;
}
