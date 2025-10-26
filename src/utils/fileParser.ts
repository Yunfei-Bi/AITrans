import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';
import Tesseract from 'tesseract.js';

// 使用本地worker文件
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

export interface FileContent {
  text: string;
  pageCount?: number;
  format: string;
}

export interface ParseProgress {
  current: number;
  total: number;
  message: string;
}

// 支持的文件类型
export const SUPPORTED_FILE_TYPES = {
  pdf: ['application/pdf', '.pdf'],
  doc: ['application/msword', '.doc'],
  docx: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', '.docx'],
  txt: ['text/plain', '.txt'],
  md: ['text/markdown', '.md'],
  image: ['image/jpeg', 'image/png', 'image/jpg', 'image/webp', '.jpg', '.jpeg', '.png', '.webp'],
};

// 检查文件类型
export const getFileType = (file: File): string | null => {
  const fileName = file.name.toLowerCase();
  const fileType = file.type.toLowerCase();

  if (SUPPORTED_FILE_TYPES.pdf.some(type => fileName.endsWith(type) || fileType === type)) {
    return 'pdf';
  }
  if (SUPPORTED_FILE_TYPES.doc.some(type => fileName.endsWith(type) || fileType === type)) {
    return 'doc';
  }
  if (SUPPORTED_FILE_TYPES.docx.some(type => fileName.endsWith(type) || fileType === type)) {
    return 'docx';
  }
  if (SUPPORTED_FILE_TYPES.txt.some(type => fileName.endsWith(type) || fileType === type)) {
    return 'txt';
  }
  if (SUPPORTED_FILE_TYPES.md.some(type => fileName.endsWith(type) || fileType === type)) {
    return 'md';
  }
  if (SUPPORTED_FILE_TYPES.image.some(type => fileName.endsWith(type) || fileType === type)) {
    return 'image';
  }

  return null;
};

// 解析PDF文件
export const parsePDF = async (
  file: File,
  onProgress?: (progress: ParseProgress) => void
): Promise<FileContent> => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;

    const textParts: string[] = [];
    const totalPages = pdf.numPages;

    for (let i = 1; i <= totalPages; i++) {
      if (onProgress) {
        onProgress({
          current: i,
          total: totalPages,
          message: `正在解析第 ${i}/${totalPages} 页...`,
        });
      }

      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ');

      textParts.push(pageText);
    }

    return {
      text: textParts.join('\n\n'),
      pageCount: totalPages,
      format: 'pdf',
    };
  } catch (error) {
    console.error('PDF解析错误:', error);
    throw new Error('PDF文件解析失败，请确保文件格式正确');
  }
};

// 解析Word文档（.doc和.docx）
export const parseWord = async (file: File): Promise<FileContent> => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });

    return {
      text: result.value,
      format: file.name.endsWith('.docx') ? 'docx' : 'doc',
    };
  } catch (error) {
    console.error('Word文档解析错误:', error);
    throw new Error('Word文档解析失败，请确保文件格式正确');
  }
};

// 解析文本文件（.txt和.md）
export const parseText = async (file: File): Promise<FileContent> => {
  try {
    const text = await file.text();
    const format = file.name.toLowerCase().endsWith('.md') ? 'md' : 'txt';

    return {
      text,
      format,
    };
  } catch (error) {
    console.error('文本文件解析错误:', error);
    throw new Error('文本文件解析失败');
  }
};

// 解析图片文件（使用OCR）
export const parseImage = async (
  file: File,
  onProgress?: (progress: ParseProgress) => void
): Promise<FileContent> => {
  try {
    const worker = await Tesseract.createWorker('chi_sim+eng', 1, {
      logger: (m) => {
        if (onProgress && m.status === 'recognizing text') {
          onProgress({
            current: Math.round(m.progress * 100),
            total: 100,
            message: `正在识别图片文字... ${Math.round(m.progress * 100)}%`,
          });
        }
      },
    });

    const { data } = await worker.recognize(file);
    await worker.terminate();

    return {
      text: data.text,
      format: 'image',
    };
  } catch (error) {
    console.error('图片OCR识别错误:', error);
    throw new Error('图片文字识别失败，请确保图片清晰可读');
  }
};

// 通用文件解析函数
export const parseFile = async (
  file: File,
  onProgress?: (progress: ParseProgress) => void
): Promise<FileContent> => {
  const fileType = getFileType(file);

  if (!fileType) {
    throw new Error('不支持的文件格式。支持的格式：PDF、DOC、DOCX、TXT、MD、图片（JPG、PNG、WEBP）');
  }

  // 检查文件大小（限制为100MB）
  const maxSize = 100 * 1024 * 1024;
  if (file.size > maxSize) {
    throw new Error('文件大小不能超过100MB');
  }

  switch (fileType) {
    case 'pdf':
      return parsePDF(file, onProgress);
    case 'doc':
    case 'docx':
      return parseWord(file);
    case 'txt':
    case 'md':
      return parseText(file);
    case 'image':
      return parseImage(file, onProgress);
    default:
      throw new Error('不支持的文件格式');
  }
};

// 获取文件格式的显示名称
export const getFileFormatName = (format: string): string => {
  const formatNames: Record<string, string> = {
    pdf: 'PDF文档',
    doc: 'Word文档',
    docx: 'Word文档',
    txt: '文本文件',
    md: 'Markdown文件',
    image: '图片文件',
  };

  return formatNames[format] || '未知格式';
};
