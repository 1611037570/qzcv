import jsPDF from "jspdf";
import type { LongImagePdfRequest, LongImagePdfResponse } from "./longImagePdf";

// 后台只处理图片字节与文件封装，不访问编辑器和页面节点。
self.onmessage = (event: MessageEvent<LongImagePdfRequest>) => {
  try {
    const { image, width, height, widthMm } = event.data;
    // 长图按当前纸张宽度换算，A4 与 Letter 的比例保持一致
    const pageHeight = (height / width) * widthMm;
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: [widthMm, pageHeight] });
    pdf.addImage(new Uint8Array(image), "PNG", 0, 0, widthMm, pageHeight, undefined, "FAST");
    const buffer = pdf.output("arraybuffer");
    self.postMessage({ buffer } satisfies LongImagePdfResponse, { transfer: [buffer] });
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : "简历文件生成失败" } satisfies LongImagePdfResponse);
  }
};
