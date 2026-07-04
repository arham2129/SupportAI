import pdfParse from 'pdf-parse';

/**
 * Extracts plain text from a PDF buffer.
 */
export async function parsePdf(buffer: Buffer): Promise<string> {
  try {
    const data = await pdfParse(buffer);
    return data.text
      .replace(/\r\n/g, '\n')        // normalize line endings
      .replace(/\f/g, '\n\n')         // form feeds → paragraph breaks
      .replace(/\n{3,}/g, '\n\n')     // collapse excess blank lines
      .trim();
  } catch (error) {
    throw new Error(`Failed to parse PDF: ${(error as Error).message}`);
  }
}
