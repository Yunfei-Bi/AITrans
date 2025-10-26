import * as pdfjsLib from 'pdfjs-dist';

// 使用本地worker文件
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

export interface PDFTextContent {
  pageNumber: number;
  text: string;
}

export const extractTextFromPDF = async (file: File): Promise<PDFTextContent[]> => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    
    const textContents: PDFTextContent[] = [];
    
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const text = textContent.items
        .map((item: any) => item.str)
        .join(' ');
      
      textContents.push({
        pageNumber: i,
        text
      });
    }
    
    return textContents;
  } catch (error) {
    console.error('PDF文本提取错误:', error);
    throw new Error('PDF文件解析失败，请确保文件格式正确');
  }
};

export const renderPDFPage = async (
  file: File,
  pageNumber: number,
  canvas: HTMLCanvasElement,
  scale = 1.5
): Promise<void> => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    const page = await pdf.getPage(pageNumber);
    
    const viewport = page.getViewport({ scale });
    const context = canvas.getContext('2d');
    
    if (!context) {
      throw new Error('无法获取canvas上下文');
    }
    
    canvas.height = viewport.height;
    canvas.width = viewport.width;
    
    await page.render({
      canvasContext: context,
      viewport,
      canvas
    }).promise;
  } catch (error) {
    console.error('PDF页面渲染错误:', error);
    throw new Error('PDF页面渲染失败');
  }
};
